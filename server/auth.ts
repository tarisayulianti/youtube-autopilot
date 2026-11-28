/**
 * @file server/auth.ts
 * @description K5 — Autentikasi pengguna untuk semua route /api/*.
 *
 * App ini dashboard single-user. Model auth yang dipakai:
 * - Session cookie bertanda tangan (HMAC-SHA256, stateless) yang diterbitkan
 *   SETELAH login Google OAuth berhasil (lihat
 *   server/connectors/google/google-routes.ts, handler /callback).
 *   Cookie: httpOnly, SameSite=Lax, Secure bila APP_URL https, masa berlaku
 *   30 hari. Secret dari env SESSION_SECRET (disarankan) atau
 *   CREDENTIALS_ENCRYPTION_KEY (fallback, sudah ada).
 * - Escape hatch non-browser: header `Authorization: Bearer APP_API_KEY`,
 *   HANYA berlaku bila env APP_API_KEY secara eksplisit di-set pemilik
 *   server. Bila tidak di-set, bearer tidak berlaku.
 * - Semua route /api/* dilindungi requireAuth, KECUALI yang tercantum di
 *   PUBLIC_API_PATHS (health liveness + route login/callback OAuth).
 * - Token session terikat pada "epoch" sesi Google (authEpoch): disconnect
 *   Google menaikkan epoch sehingga cookie lama langsung tidak berlaku.
 *
 * Multi-user / RBAC per workspace TIDAK masuk scope K5 (single-user).
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { NextFunction, Request, Response } from "express";
import { GoogleSession } from "./connectors/google/google-session";

export const SESSION_COOKIE_NAME = "yt_session";
const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 hari
const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
const DEV_SECRET_FILE = path.join(process.cwd(), "data", ".session-secret");

/**
 * Route /api/* yang tetap terbuka TANPA auth. Hanya dua kategori:
 * - liveness check minimal (/api/health — tanpa data apa pun), dan
 * - route login/callback OAuth (tanpanya tidak ada yang bisa login).
 * Semua route lain di bawah /api/* wajib lolos requireAuth.
 * JANGAN menambahkan route data ke daftar ini.
 */
export const PUBLIC_API_PATHS: ReadonlySet<string> = new Set([
  "/api/health",
  "/api/connectors/google/connect",
  "/api/connectors/google/callback",
  "/api/youtube/auth/url",
  "/api/youtube/mock-oauth-login",
]);

export interface AuthedRequest extends Request {
  authSubject?: string;
  authMethod?: "session" | "api-key";
}

interface SessionPayload {
  sub: string;
  iat: number;
  exp: number;
  epo: number;
}

let cachedSecret: Buffer | null = null;

/**
 * Ambil secret penanda tangan cookie session.
 *
 * Kebijakan yang dipilih (K5):
 * - Diutamakan env SESSION_SECRET; bila kosong, fallback ke
 *   CREDENTIALS_ENCRYPTION_KEY yang sudah ada.
 * - PRODUCTION tanpa secret apa pun: lempar error — server.ts menangkapnya
 *   saat boot dan MENOLAK start dengan pesan jelas. Server tidak boleh
 *   jalan mode produksi diam-diam tanpa auth.
 * - Dev lokal tanpa secret: buat secret acak PERSISTEN di
 *   data/.session-secret (mode 0600) supaya cookie tetap valid antar
 *   restart, dengan peringatan keras di log. File ini WAJIB di-gitignore
 *   (lihat .gitignore) dan JANGAN PERNAH dipakai di production.
 */
export function getSessionSecret(): Buffer {
  if (cachedSecret) return cachedSecret;

  const fromEnv = (process.env.SESSION_SECRET || process.env.CREDENTIALS_ENCRYPTION_KEY || "").trim();
  if (fromEnv !== "") {
    cachedSecret = crypto.createHash("sha256").update(fromEnv, "utf8").digest();
    return cachedSecret;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "[AUTH] SESSION_SECRET (atau CREDENTIALS_ENCRYPTION_KEY) wajib di-set di production. " +
        "Server menolak start tanpa secret session — tanpa secret, cookie session tidak bisa ditandatangani dengan aman. " +
        "Isi SESSION_SECRET di environment (AI Studio Secrets / .env) lalu start ulang."
    );
  }

  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (fs.existsSync(DEV_SECRET_FILE)) {
    const stored = fs.readFileSync(DEV_SECRET_FILE, "utf8").trim();
    if (stored !== "") {
      cachedSecret = crypto.createHash("sha256").update(stored, "utf8").digest();
      console.warn(
        "[AUTH] PERINGATAN: memakai secret session dev dari data/.session-secret. " +
          "JANGAN pakai file ini di production — set SESSION_SECRET di environment."
      );
      return cachedSecret;
    }
  }
  const generated = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(DEV_SECRET_FILE, generated, { mode: 0o600, encoding: "utf8" });
  console.warn(
    "[AUTH] PERINGATAN KERAS: SESSION_SECRET tidak di-set — secret session dev dibuat dan disimpan di " +
      "data/.session-secret (persisten antar restart, mode 0600). Ini HANYA untuk dev lokal. " +
      "JANGAN commit file ini dan JANGAN pakai di production — set SESSION_SECRET di environment."
  );
  cachedSecret = crypto.createHash("sha256").update(generated, "utf8").digest();
  return cachedSecret;
}

/** Epoch sesi Google saat ini; naik tiap disconnect agar cookie lama mati. */
export function getCurrentAuthEpoch(): number {
  try {
    return GoogleSession.getInstance().getSession().authEpoch ?? 0;
  } catch {
    return 0;
  }
}

function base64urlEncode(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function base64urlDecode(input: string): Buffer {
  return Buffer.from(input, "base64url");
}

function signPayload(payloadB64: string): string {
  return crypto.createHmac("sha256", getSessionSecret()).update(payloadB64).digest("base64url");
}

/** Buat token session untuk satu subjek (Google user id / email). */
export function createSessionToken(subject: string): string {
  const now = Date.now();
  const payload: SessionPayload = {
    sub: subject,
    iat: now,
    exp: now + SESSION_MAX_AGE_MS,
    epo: getCurrentAuthEpoch(),
  };
  const payloadB64 = base64urlEncode(JSON.stringify(payload));
  return `v1.${payloadB64}.${signPayload(payloadB64)}`;
}

/** Verifikasi token session. Mengembalikan subjek bila valid, null bila tidak. */
export function verifySessionToken(token: string): { sub: string } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3 || parts[0] !== "v1") return null;
    const [, payloadB64, signature] = parts;
    const expectedSig = signPayload(payloadB64);
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    const payload = JSON.parse(base64urlDecode(payloadB64).toString("utf8")) as SessionPayload;
    if (!payload || typeof payload.sub !== "string" || payload.sub === "") return null;
    if (typeof payload.exp !== "number" || Date.now() > payload.exp) return null;
    if (typeof payload.epo !== "number" || payload.epo !== getCurrentAuthEpoch()) return null;
    return { sub: payload.sub };
  } catch {
    return null;
  }
}

function isSecureCookie(): boolean {
  return (process.env.APP_URL || "").startsWith("https://");
}

/** Terbitkan cookie session (dipanggil setelah callback OAuth berhasil). */
export function issueSessionCookie(res: Response, subject: string): void {
  const token = createSessionToken(subject);
  const flags = [
    `${SESSION_COOKIE_NAME}=${token}`,
    "HttpOnly",
    "Path=/",
    `Max-Age=${SESSION_MAX_AGE_SECONDS}`,
    "SameSite=Lax",
  ];
  if (isSecureCookie()) flags.push("Secure");
  res.setHeader("Set-Cookie", flags.join("; "));
}

/** Hapus cookie session (dipanggil saat disconnect/logout). */
export function clearSessionCookie(res: Response): void {
  const flags = [
    `${SESSION_COOKIE_NAME}=`,
    "HttpOnly",
    "Path=/",
    "Max-Age=0",
    "SameSite=Lax",
  ];
  if (isSecureCookie()) flags.push("Secure");
  res.setHeader("Set-Cookie", flags.join("; "));
}

/** Baca cookie session dari header Cookie (tanpa dependensi cookie-parser). */
export function parseSessionCookie(req: Request): string | null {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${SESSION_COOKIE_NAME}=`)) {
      const raw = trimmed.slice(SESSION_COOKIE_NAME.length + 1);
      try {
        return decodeURIComponent(raw);
      } catch {
        return raw;
      }
    }
  }
  return null;
}

/**
 * Escape hatch klien non-browser: `Authorization: Bearer APP_API_KEY`.
 * HANYA berlaku bila env APP_API_KEY secara eksplisit di-set. Bila tidak
 * di-set, bearer TIDAK PERNAH berlaku (tidak ada kunci default).
 */
export function isValidApiKey(req: Request): boolean {
  const configured = (process.env.APP_API_KEY || "").trim();
  if (configured === "") return false;
  const header = req.headers.authorization || "";
  const match = /^Bearer\s+(.+)$/.exec(header);
  if (!match) return false;
  const presented = Buffer.from(match[1].trim());
  const expected = Buffer.from(configured);
  return presented.length === expected.length && crypto.timingSafeEqual(presented, expected);
}

/**
 * Middleware auth untuk SEMUA route /api/*.
 * Urutan pengecekan: route publik (tanpa auth) -> Bearer APP_API_KEY ->
 * cookie session -> 401. Pasang middleware ini SEBELUM semua router /api/*
 * di server.ts supaya tidak ada router yang lolos tanpa sengaja.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const fullPath = (req.originalUrl || req.url || "").split("?")[0];
  if (PUBLIC_API_PATHS.has(fullPath)) {
    next();
    return;
  }

  if (isValidApiKey(req)) {
    (req as AuthedRequest).authMethod = "api-key";
    next();
    return;
  }

  const token = parseSessionCookie(req);
  const session = token ? verifySessionToken(token) : null;
  if (session) {
    (req as AuthedRequest).authSubject = session.sub;
    (req as AuthedRequest).authMethod = "session";
    next();
    return;
  }

  res.status(401).json({
    error: "Login Google dulu untuk mengakses API ini.",
    code: "AUTH_REQUIRED",
    loginUrl: "/api/connectors/google/connect",
  });
}
