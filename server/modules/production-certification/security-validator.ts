/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Security & Zero Trust Validator
 *
 * HONESTY (Kelompok 1): dulu validator ini mengembalikan score 100 + PASS
 * dengan narasi karangan ("All private routes secured via RBAC and PBAC",
 * "Key storage ... configured inside the SRE context only") tanpa memeriksa
 * apa pun. Tidak ada RBAC/PBAC di app ini (single-user, lihat
 * server/auth.ts: "Multi-user / RBAC per workspace TIDAK masuk scope K5").
 *
 * Sekarang validator ini mengukur 7 hal NYATA:
 *  1. Enkripsi token saat istirahat aktif atau tidak — via
 *     isEncryptionAtRestActive() (server/credentials.ts). Hanya keberadaan
 *     dan validitas kunci yang diperiksa; NILAI kunci tidak pernah dibaca.
 *  2. Secret penanda tangan cookie sesi terkonfigurasi atau tidak — hanya
 *     keberadaan env SESSION_SECRET / CREDENTIALS_ENCRYPTION_KEY (fallback
 *     K5) atau file dev data/.session-secret; nilainya tidak dibaca.
 *  3-7. Wiring middleware keamanan di server.ts (pemeriksaan statis terhadap
 *     source yang di-deploy): requireAuth di /api, securityHeaders,
 *     sanitizeInputs, rateLimiter global, configureTrustProxy.
 *
 * Skor = proporsi cek yang lolos (bukan angka karangan): lolos semua = 100
 * PASS; ada yang gagal = FAIL dengan skor proporsional. Yang TIDAK diukur
 * (dan dinyatakan begitu di details): RBAC/PBAC/zero-trust (tidak ada
 * subsistemnya), SAML (lihat identity-validator), uji penetrasi / probe
 * HTTP live (validator ini memeriksa konfigurasi + wiring, bukan serangan).
 */

import fs from "node:fs";
import path from "node:path";

import { ValidationScore } from "./certification-db";
import {
  getEncryptionKeySource,
  isEncryptionAtRestActive,
} from "../../credentials";

export interface SecurityCheck {
  label: string;
  passed: boolean;
  note: string;
}

export interface SecurityMeasurement {
  encryptionAtRest: boolean;
  /** "env" = kunci dari env (production-grade); "dev-file" = kunci dev lokal. */
  encryptionKeySource: "env" | "dev-file" | "none";
  sessionSecretConfigured: boolean;
  sessionSecretSource: "env" | "dev-file" | "none";
  checks: SecurityCheck[];
  checksPassed: number;
  checksTotal: number;
  failedChecks: string[];
}

function envSet(name: string): boolean {
  return (process.env[name] || "").trim() !== "";
}

function readTextFile(relPath: string): string | null {
  try {
    return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
  } catch {
    return null;
  }
}

export function measureSecurityChecks(): SecurityMeasurement {
  const serverTs = readTextFile("server.ts");
  const checks: SecurityCheck[] = [];

  // 1. Enkripsi saat istirahat (AES-256-GCM via server/credentials.ts).
  const encryptionAtRest = isEncryptionAtRestActive();
  const encryptionKeySource = getEncryptionKeySource();
  checks.push({
    label: "Enkripsi token saat istirahat (AES-256-GCM)",
    passed: encryptionAtRest,
    note: !encryptionAtRest
      ? "TIDAK aktif: tidak ada kunci enkripsi valid (env kosong & tidak ada kunci dev)"
      : encryptionKeySource === "env"
        ? "aktif, kunci dari env CREDENTIALS_ENCRYPTION_KEY"
        : "aktif via kunci dev lokal (data/.encryption-key) — BUKAN kunci env production",
  });

  // 2. Secret penanda tangan cookie sesi (hanya keberadaan, bukan nilai).
  let sessionSecretSource: SecurityMeasurement["sessionSecretSource"] = "none";
  if (envSet("SESSION_SECRET")) sessionSecretSource = "env";
  else if (envSet("CREDENTIALS_ENCRYPTION_KEY")) sessionSecretSource = "env";
  else if (
    fs.existsSync(path.join(process.cwd(), "data", ".session-secret"))
  )
    sessionSecretSource = "dev-file";
  const sessionSecretConfigured = sessionSecretSource !== "none";
  checks.push({
    label: "Secret penanda tangan cookie sesi (HMAC-SHA256)",
    passed: sessionSecretConfigured,
    note:
      sessionSecretSource === "env"
        ? "terkonfigurasi dari env (SESSION_SECRET atau fallback CREDENTIALS_ENCRYPTION_KEY)"
        : sessionSecretSource === "dev-file"
          ? "terkonfigurasi via file dev lokal (data/.session-secret) — BUKAN secret env production"
          : "TIDAK terkonfigurasi: env SESSION_SECRET/CREDENTIALS_ENCRYPTION_KEY kosong & tidak ada file dev",
  });

  // 3-7. Wiring middleware di server.ts (pemeriksaan statis source).
  const has = (snippet: string): boolean =>
    serverTs !== null && serverTs.includes(snippet);
  const unreadableNote = "server.ts tidak bisa dibaca — wiring tidak terverifikasi";
  checks.push({
    label: "requireAuth dipasang di /api",
    passed: has('app.use("/api", requireAuth)'),
    note: serverTs === null
      ? unreadableNote
      : has('app.use("/api", requireAuth)')
        ? "terpasang di server.ts (semua /api/* kecuali PUBLIC_API_PATHS)"
        : "TIDAK ditemukan di server.ts",
  });
  checks.push({
    label: "Security headers (CSP/HSTS/nosniff) dipasang",
    passed: has("app.use(securityHeaders)"),
    note: serverTs === null
      ? unreadableNote
      : has("app.use(securityHeaders)")
        ? "terpasang di server.ts"
        : "TIDAK ditemukan di server.ts",
  });
  checks.push({
    label: "Sanitasi input + anti prototype-pollution dipasang",
    passed: has("app.use(sanitizeInputs)"),
    note: serverTs === null
      ? unreadableNote
      : has("app.use(sanitizeInputs)")
        ? "terpasang di server.ts"
        : "TIDAK ditemukan di server.ts",
  });
  checks.push({
    label: "Rate limiter global /api dipasang",
    passed: has('app.use("/api", rateLimiter'),
    note: serverTs === null
      ? unreadableNote
      : has('app.use("/api", rateLimiter')
        ? "terpasang di server.ts (global 200/menit + limiter khusus google-auth/render)"
        : "TIDAK ditemukan di server.ts",
  });
  checks.push({
    label: "Trust proxy dikonfigurasi eksplisit",
    passed: has("configureTrustProxy(app)"),
    note: serverTs === null
      ? unreadableNote
      : has("configureTrustProxy(app)")
        ? "terpasang di server.ts (default OFF bila TRUST_PROXY tidak di-set)"
        : "TIDAK ditemukan di server.ts",
  });

  const checksPassed = checks.filter((c) => c.passed).length;
  return {
    encryptionAtRest,
    encryptionKeySource,
    sessionSecretConfigured,
    sessionSecretSource,
    checks,
    checksPassed,
    checksTotal: checks.length,
    failedChecks: checks.filter((c) => !c.passed).map((c) => c.label),
  };
}

export const securityValidator = {
  validate(): ValidationScore {
    const m = measureSecurityChecks();
    const score = Math.round((m.checksPassed / m.checksTotal) * 100);
    const status = m.failedChecks.length === 0 ? "PASS" : "FAIL";
    const lines = m.checks.map(
      (c) => `  ${c.passed ? "OK  " : "GAGAL"} ${c.label} — ${c.note}`
    );
    return {
      score,
      status,
      details:
        `Keamanan terukur ${m.checksPassed}/${m.checksTotal} cek lolos:\n` +
        lines.join("\n") +
        `\nTIDAK diperiksa (tidak ada subsistemnya / di luar jangkauan validator ini): ` +
        `RBAC, PBAC, ABAC, zero-trust (app ini dashboard single-user; server/auth.ts menyatakan ` +
        `RBAC multi-workspace di luar scope); SAML/OIDC/SCIM (lihat identity-validator); ` +
        `uji penetrasi dan probe HTTP live (validator ini memeriksa konfigurasi + wiring statis ` +
        `server.ts, bukan serangan nyata).`,
      timestamp: new Date().toISOString(),
    };
  },
};
