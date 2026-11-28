/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Identity Federation Validator
 *
 * HONESTY (Kelompok 1): dulu validator ini mengembalikan score 98 + PASS
 * dengan narasi karangan ("SAML 2.0 and OIDC federated identities
 * validated", "SCIM 2.0 automated provisioning ... verified") tanpa
 * memeriksa apa pun. Faktanya TIDAK ADA federasi SAML/OIDC/SCIM yang
 * nyata di app ini:
 *  - server/modules/identity/identity-federation.ts hanya MENCETAK token
 *    JWT unsigned (akhiran ".sig" literal, tanpa penandatanganan) dengan
 *    issuer fiktif https://auth.autonomousceo.ai.
 *  - server/core/eaos/tenant/tenant-security-manager.ts menyebut SAML/OIDC
 *    sebagai "Placeholder/Hooks ready".
 *  Jadi federasi SAML/OIDC/SCIM = BELUM TERUKUR (bukan PASS, bukan FAIL),
 *  dan tidak ada skor yang diklaim untuknya.
 *
 * Yang DIUKUR secara nyata di sini adalah mekanisme identitas yang
 * benar-benar ada: Google OAuth 2.0 (3 cek, hanya keberadaan konfigurasi
 * dan status sesi — NILAI secret/token tidak pernah dibaca):
 *  1. GOOGLE_CLIENT_ID ter-set di env proses ini.
 *  2. GOOGLE_CLIENT_SECRET ter-set di env proses ini.
 *  3. Sesi Google terhubung: data/google_session.json berisi
 *     isConnected=true DAN token akses berupa envelope terenkripsi
 *     "enc:v1" (token plaintext / rusak tidak dihitung terhubung).
 *
 * Skor = proporsi cek OAuth yang lolos. Di environment tanpa Secrets
 * (mis. VM dev lokal ini) skornya 0 + FAIL — itu jujur: tidak ada
 * konfigurasi identitas di environment tersebut. Di deployment yang
 * Secrets-nya terisi dan sesi terhubung, skor mengikutinya.
 */

import fs from "node:fs";
import path from "node:path";

import { ValidationScore } from "./certification-db";

export interface IdentityCheck {
  label: string;
  passed: boolean;
  note: string;
}

export interface IdentityMeasurement {
  clientIdConfigured: boolean;
  clientSecretConfigured: boolean;
  sessionConnected: boolean;
  sessionFilePresent: boolean;
  checks: IdentityCheck[];
  checksPassed: number;
  checksTotal: number;
  failedChecks: string[];
}

function envSet(name: string): boolean {
  return (process.env[name] || "").trim() !== "";
}

export function measureIdentity(): IdentityMeasurement {
  const checks: IdentityCheck[] = [];

  const clientIdConfigured = envSet("GOOGLE_CLIENT_ID");
  checks.push({
    label: "GOOGLE_CLIENT_ID ter-set (env)",
    passed: clientIdConfigured,
    note: clientIdConfigured
      ? "ter-set di env proses ini"
      : "TIDAK ter-set di env proses ini",
  });

  const clientSecretConfigured = envSet("GOOGLE_CLIENT_SECRET");
  checks.push({
    label: "GOOGLE_CLIENT_SECRET ter-set (env)",
    passed: clientSecretConfigured,
    note: clientSecretConfigured
      ? "ter-set di env proses ini"
      : "TIDAK ter-set di env proses ini",
  });

  // Sesi Google tersimpan: hanya isConnected + bentuk envelope token.
  const sessionPath = path.join(process.cwd(), "data", "google_session.json");
  let sessionFilePresent = false;
  let sessionConnected = false;
  let sessionNote = "data/google_session.json tidak ada";
  try {
    const raw = fs.readFileSync(sessionPath, "utf8");
    sessionFilePresent = true;
    const parsed = JSON.parse(raw) as {
      isConnected?: unknown;
      encryptedTokens?: { accessToken?: unknown };
    };
    const token = parsed?.encryptedTokens?.accessToken;
    if (parsed?.isConnected !== true) {
      sessionNote = "isConnected=false (tidak ada sesi Google yang terhubung)";
    } else if (typeof token !== "string" || !token.startsWith("enc:v1")) {
      sessionNote =
        "isConnected=true tapi token tersimpan bukan envelope terenkripsi enc:v1";
    } else {
      sessionConnected = true;
      sessionNote = "sesi terhubung, token tersimpan sebagai envelope enc:v1";
    }
  } catch {
    sessionNote = "data/google_session.json tidak bisa dibaca / rusak";
  }
  checks.push({
    label: "Sesi Google terhubung (token enc:v1 tersimpan)",
    passed: sessionConnected,
    note: sessionNote,
  });

  const checksPassed = checks.filter((c) => c.passed).length;
  return {
    clientIdConfigured,
    clientSecretConfigured,
    sessionConnected,
    sessionFilePresent,
    checks,
    checksPassed,
    checksTotal: checks.length,
    failedChecks: checks.filter((c) => !c.passed).map((c) => c.label),
  };
}

export const identityValidator = {
  validate(): ValidationScore {
    const m = measureIdentity();
    const score = Math.round((m.checksPassed / m.checksTotal) * 100);
    const status = m.failedChecks.length === 0 ? "PASS" : "FAIL";
    const lines = m.checks.map(
      (c) => `  ${c.passed ? "OK  " : "GAGAL"} ${c.label} — ${c.note}`
    );
    return {
      score,
      status,
      details:
        `Identitas Google OAuth terukur ${m.checksPassed}/${m.checksTotal} cek lolos:\n` +
        lines.join("\n") +
        `\nFederasi SAML 2.0 / OIDC / SCIM 2.0: BELUM TERUKUR — tidak ada subsistem federasi nyata ` +
        `di app ini (server/modules/identity/identity-federation.ts hanya mencetak token JWT unsigned ` +
        `dengan issuer fiktif; SAML/OIDC di tenant-security-manager.ts berstatus placeholder). ` +
        `Membangun federasi nyata butuh IdP + subsistem baru; sampai ada, tidak ada skor federasi yang diklaim.`,
      timestamp: new Date().toISOString(),
    };
  },
};
