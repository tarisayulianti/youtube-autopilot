import { Request, Response, NextFunction, Express } from "express";
import crypto from "crypto";

// ---------------------------------------------------------------------------
// T8: IP klien & trust proxy — JANGAN baca header X-Forwarded-For mentah.
// ---------------------------------------------------------------------------
// Masalah lama: security.ts memakai `req.headers["x-forwarded-for"]` langsung
// (audit log) dan `req.ip || x-forwarded-for` (rate limiter), sementara
// `app.set("trust proxy")` tidak pernah diatur di server.ts. Header XFF bisa
// ditulis siapa pun — attacker bisa mengaku IP orang lain (hindari limit,
// blokir IP korban, racuni log audit).
//
// Aturan baru (satu-satunya sumber IP klien): `req.ip`. Express menghitungnya
// dari socket (remoteAddress) bila trust proxy MATI, atau dari rantai
// X-Forwarded-For yang tepercaya bila trust proxy dihidupkan eksplisit
// lewat env TRUST_PROXY (lihat configureTrustProxy). Tidak ada lagi kode
// yang membaca header XFF secara langsung di file ini.
export function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || "unknown";
}

/**
 * T8: konfigurasi trust proxy eksplisit lewat env TRUST_PROXY.
 *
 * Default "0" (MATI): IP klien = alamat socket langsung; header
 * X-Forwarded-For diabaikan total. Ini aman untuk deployment tanpa proxy
 * maupun di belakang proxy yang TIDAK dikonfigurasi — yang hilang hanya
 * "IP asli di balik proxy", bukan keamanan.
 *
 * Bila app BENAR-BENAR berjalan di belakang reverse proxy tepercaya
 * (mis. Cloud Run / nginx / AI Studio), set TRUST_PROXY ke salah satu:
 * - "loopback"     : percaya proxy di 127.0.0.1 / ::1 saja
 * - "uniquelocal"  : percaya proxy di alamat privat/link-local saja
 * - angka 1..10    : percaya N hop proxy terdekat (jumlah hop ke proxy)
 *
 * Nilai lain -> warning + fallback ke OFF. Dipanggil di server.ts SEBELUM
 * middleware apa pun yang membaca req.ip (requestCorrelation).
 */
export function configureTrustProxy(app: Express): void {
  const raw = (process.env.TRUST_PROXY || "0").trim().toLowerCase();
  if (raw === "0" || raw === "" || raw === "false" || raw === "off") {
    app.set("trust proxy", false);
    console.log("[SECURITY] trust proxy: OFF — IP klien = alamat socket; X-Forwarded-For diabaikan.");
    return;
  }
  if (raw === "loopback" || raw === "uniquelocal") {
    app.set("trust proxy", raw);
    console.log(`[SECURITY] trust proxy: ${raw} — X-Forwarded-For hanya dipercaya dari proxy ${raw}.`);
    return;
  }
  const hops = Number(raw);
  if (Number.isInteger(hops) && hops >= 1 && hops <= 10) {
    app.set("trust proxy", hops);
    console.log(`[SECURITY] trust proxy: ${hops} hop — X-Forwarded-For dipercaya sejauh ${hops} hop.`);
    return;
  }
  console.warn(`[SECURITY] TRUST_PROXY="${raw}" tidak dikenali — fallback ke OFF (X-Forwarded-For diabaikan).`);
  app.set("trust proxy", false);
}

// Rate limiting store (in-memory)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// T8: penomoran instance limiter tanpa nama (lihat rateLimiter).
let rateLimiterInstanceCounter = 0;

// T8: batas keras jumlah kunci di store. Tanpa batas, Map tumbuh tanpa
// henti seiring IP berbeda (serangan mudah: kirim request dari IP spoof
// berbeda-beda -> memori membengkak). Di atas batas, entri kedaluwarsa
// disapu dulu; bila masih penuh, entri tertua dibuang (Map = urutan insert).
const MAX_RATE_LIMIT_KEYS = 10_000;

function sweepExpiredRateLimitEntries(now: number): void {
  for (const [key, record] of rateLimitStore) {
    if (now > record.resetTime) rateLimitStore.delete(key);
  }
}

function evictRateLimitEntriesIfNeeded(now: number): void {
  if (rateLimitStore.size <= MAX_RATE_LIMIT_KEYS) return;
  sweepExpiredRateLimitEntries(now);
  if (rateLimitStore.size <= MAX_RATE_LIMIT_KEYS) return;
  for (const key of rateLimitStore.keys()) {
    rateLimitStore.delete(key);
    if (rateLimitStore.size <= MAX_RATE_LIMIT_KEYS) break;
  }
}

/** T8: helper test — mengosongkan store rate limit. */
export function resetRateLimitStore(): void {
  rateLimitStore.clear();
}

export interface HttpAuditEntry {
  timestamp: string;
  requestId: string;
  ip: string;
  method: string;
  url: string;
  statusCode?: number;
}

const recentHttpAuditBuffer: HttpAuditEntry[] = [];
const MAX_HTTP_AUDIT_BUFFER = 200;
const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function getRecentHttpAudits(): HttpAuditEntry[] {
  return [...recentHttpAuditBuffer];
}

/**
 * Generates a request correlation ID for tracing and audits,
 * and outputs a structured security log for mutating or failing API endpoints
 * (avoiding console flood from high-frequency read polling).
 */
export function requestCorrelation(req: Request, res: Response, next: NextFunction) {
  const reqId = (req.headers["x-request-id"] as string) || crypto.randomUUID();
  req.headers["x-request-id"] = reqId;
  res.setHeader("X-Request-ID", reqId);

  if (req.path.startsWith("/api")) {
    const timestamp = new Date().toISOString();
    // T8: IP audit = getClientIp (req.ip, trust-proxy-aware) — BUKAN header
    // X-Forwarded-For mentah yang bisa ditulis siapa pun.
    const ip = getClientIp(req);
    const method = req.method.toUpperCase();
    const url = req.originalUrl;
    const isMutating = MUTATING_METHODS.has(method);
    const verboseAll = process.env.VERBOSE_AUDIT_LOGS === "true";

    const entry: HttpAuditEntry = { timestamp, requestId: reqId, ip, method, url };
    recentHttpAuditBuffer.unshift(entry);
    if (recentHttpAuditBuffer.length > MAX_HTTP_AUDIT_BUFFER) {
      recentHttpAuditBuffer.length = MAX_HTTP_AUDIT_BUFFER;
    }

    if (isMutating || verboseAll) {
      console.log(`[AUDIT] [${timestamp}] RequestID: ${reqId} | IP: ${ip} | Method: ${method} | URL: ${url}`);
    } else {
      res.on("finish", () => {
        entry.statusCode = res.statusCode;
        if (res.statusCode >= 400) {
          console.warn(`[AUDIT] [${timestamp}] RequestID: ${reqId} | IP: ${ip} | Method: ${method} | URL: ${url} | Status: ${res.statusCode}`);
        }
      });
    }
  }

  next();
}

/**
 * Implements robust, secure HTTP headers, including dynamic CSP suitable for 
 * AI Studio's iframe development environment, HSTS, and referrer control.
 */
export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  
  // CSP: Configured to support both secure external CDNs and AI Studio previews in iframes
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://accounts.google.com; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "img-src 'self' data: blob: https:; " +
    "media-src 'self' data: blob: https://www.soundhelix.com; " +
    "font-src 'self' https://fonts.gstatic.com; " +
    "frame-src 'self' https://accounts.google.com; " +
    "frame-ancestors 'self' https://ai.studio https://*.google.com https://*.run.app http://localhost:*; " +
    "connect-src 'self' wss: ws: https://*.google.com https://*.googleapis.com; " +
    // T6: hardening tanpa plugin/embed dan tanpa base/form injection.
    // object-src 'none' = tidak ada plugin (Flash/Java) yang bisa dimuat;
    // base-uri 'self' = tag <base> tidak bisa dialihkan ke domain penyerang;
    // form-action 'self' = form hanya boleh submit ke origin sendiri
    // (OAuth memakai redirect GET, bukan form POST, jadi aman).
    "object-src 'none'; " +
    "base-uri 'self'; " +
    "form-action 'self';"
  );

  // T8: req.secure sudah memperhitungkan trust proxy (bila TRUST_PROXY
  // dihidupkan, Express membaca X-Forwarded-Proto dari proxy tepercaya).
  // Membaca header x-forwarded-proto langsung di sini = percaya klaim
  // siapa pun; tanpa trust proxy, HSTS memang tidak dikirim (fail-safe:
  // header hilang, bukan header salah).
  if (req.secure) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  }

  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");

  next();
}

/**
 * Prevents Prototype Pollution on JSON request bodies by recursively 
 * sanitizing sensitive property keys (e.g. __proto__, constructor, prototype).
 */
export function preventPrototypePollution(obj: any): void {
  if (!obj || typeof obj !== "object") return;
  
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      if (key === "__proto__" || key === "constructor" || key === "prototype") {
        delete obj[key];
      } else if (typeof obj[key] === "object") {
        preventPrototypePollution(obj[key]);
      }
    }
  }
}

/**
 * Cleans request input bodies to strip dangerous script tags and escape html boundaries,
 * preventing cross-site scripting (XSS) and command-injection vectors.
 */
function sanitizeValue(val: any): any {
  if (typeof val === "string") {
    return val
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/[<>]/g, (char) => (char === "<" ? "&lt;" : "&gt;"))
      .trim();
  }
  if (val && typeof val === "object") {
    for (const k in val) {
      if (Object.prototype.hasOwnProperty.call(val, k)) {
        val[k] = sanitizeValue(val[k]);
      }
    }
  }
  return val;
}

/**
 * Express middleware for global input sanitization and prototype pollution defense.
 */
export function sanitizeInputs(req: Request, res: Response, next: NextFunction) {
  if (req.body && typeof req.body === "object") {
    preventPrototypePollution(req.body);
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === "object") {
    preventPrototypePollution(req.query);
    req.query = sanitizeValue(req.query);
  }
  if (req.params && typeof req.params === "object") {
    preventPrototypePollution(req.params);
    req.params = sanitizeValue(req.params);
  }
  next();
}

/**
 * T8: rate limiter per-IP dengan store in-memory BERBATAS.
 *
 * Yang diperbaiki dari versi lama:
 * 1. IP = getClientIp(req) — TIDAK PERNAH baca X-Forwarded-For langsung.
 *    Tanpa trust proxy, IP = alamat socket; attacker tidak bisa menghindari
 *    limit dengan mengganti-ganti header XFF, dan tidak bisa memblokir
 *    IP orang lain dengan memalsukan XFF.
 * 2. Bypass loopback DIHAPUS dari default. Versi lama melewatkan semua
 *    request dari 127.0.0.1/::1 — di production di belakang reverse proxy
 *    lokal, SEMUA request datang dari loopback sehingga limit TIDAK PERNAH
 *    jalan. Bypass kini hanya opt-in lewat RATE_LIMIT_SKIP_LOOPBACK=true
 *    (untuk dev lokal), dengan warning keras di log. Jangan aktifkan di
 *    production.
 * 3. Store dibatasi (MAX_RATE_LIMIT_KEYS = 10.000) + eviction entri
 *    kedaluwarsa/tertua — memori tidak lagi tumbuh tanpa batas.
 * 4. Respons 429 kini jujur: header Retry-After (detik) + X-RateLimit-*
 *    di semua respons yang di-limit, dan field retryAfterSeconds di body.
 *    Batas JSON 1 MB + limit global tetap seperti sebelumnya.
 *
 * KETERBATASAN JUJUR (sengaja, bukan bug tersembunyi): store in-memory
 * per-proses — counter RESET saat server restart, dan tidak berlaku lintas
 * instance (dua proses = dua kuota). Deployment multi-instance butuh store
 * bersama (mis. Redis) — tidak ditambahkan di sini karena project ini
 * tidak punya infrastruktur Redis; menambahkannya = dependensi deployment
 * baru. Untuk deployment single-process (cara app ini dijalankan sekarang),
 * limiter ini sudah benar.
 */
export function rateLimiter(limit: number, windowMs: number, name?: string) {
  // T8: SETIAP instance limiter punya namespace kunci sendiri. Tanpa ini,
  // dua limiter (mis. ketat auth + global) yang berbagi store dengan kunci
  // "IP saja" akan saling menambah counter yang sama — request ke
  // /api/connectors/google dihitung 2x (sekali per limiter) sehingga limit
  // 30/menit tercapai setelah ~15 request. Bug ini ketahuan dari test T8
  // grup 2 (14 lolos, 429 mulai #15) dan diperbaiki di sini.
  const namespace = name || `limiter-${++rateLimiterInstanceCounter}`;
  const skipLoopback = process.env.RATE_LIMIT_SKIP_LOOPBACK === "true";
  if (skipLoopback) {
    console.warn("[SECURITY] RATE_LIMIT_SKIP_LOOPBACK=true — request dari loopback TIDAK di-limit. Jangan aktifkan di production.");
  }

  return (req: Request, res: Response, next: NextFunction) => {
    // T8: hanya req.ip (trust-proxy-aware). XFF tidak dibaca di sini.
    const ip = getClientIp(req);

    // T8: bypass loopback hanya bila opt-in eksplisit (default: limit berlaku
    // untuk semua orang, termasuk localhost — penting di belakang proxy lokal).
    if (skipLoopback && (ip === "127.0.0.1" || ip === "::1" || ip === "::ffff:127.0.0.1")) {
      return next();
    }

    const now = Date.now();
    evictRateLimitEntriesIfNeeded(now);
    const key = `${namespace}:${ip}`;

    let record = rateLimitStore.get(key);
    if (!record || now > record.resetTime) {
      record = { count: 1, resetTime: now + windowMs };
      rateLimitStore.set(key, record);
    } else {
      record.count++;
    }

    const remaining = Math.max(0, limit - record.count);
    const resetSeconds = Math.max(1, Math.ceil((record.resetTime - now) / 1000));
    res.setHeader("X-RateLimit-Limit", String(limit));
    res.setHeader("X-RateLimit-Remaining", String(remaining));
    res.setHeader("X-RateLimit-Reset", String(Math.floor(record.resetTime / 1000)));

    if (record.count > limit) {
      console.warn(`[RATE LIMIT TRIGGERED] IP: ${ip} exceeded limit of ${limit} requests in window.`);
      res.setHeader("Retry-After", String(resetSeconds));
      res.status(429).json({
        error: "Too Many Requests",
        message: "API rate limit exceeded. Please try again later.",
        requestId: req.headers["x-request-id"] || "unknown",
        retryAfterSeconds: resetSeconds,
      });
      return;
    }

    next();
  };
}

/**
 * Dynamic error sanitizer to capture stack traces internally, output securely to server logs, 
 * and render a standardized, safe JSON payload to users (neutralizing system resource leaking).
 */
export function apiErrorSanitizer(err: any, req: Request, res: Response, next: NextFunction) {
  const reqId = req.headers["x-request-id"] || "unknown";
  const timestamp = new Date().toISOString();

  console.error(`[SECURITY ERROR] [${timestamp}] RequestID: ${reqId} | Path: ${req.path} | Error:`, err);

  res.status(500).json({
    error: "Internal Server Error",
    message: "An unexpected security or processing error occurred.",
    requestId: reqId,
    timestamp
  });
}
