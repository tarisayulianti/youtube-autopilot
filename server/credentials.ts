/**
 * @file server/credentials.ts
 * @description K6 — Validasi & derivasi CREDENTIALS_ENCRYPTION_KEY.
 *
 * Kunci ini mengenkripsi token OAuth saat disimpan (at rest) lewat
 * SecretManager (AES-256-GCM). Sebelum K6, bila env tidak di-set,
 * SecretManager diam-diam memakai seed statis yang tertulis di source
 * code ("enterprise_secret_manager_static_fallback_seed_sprint_r") —
 * artinya siapa pun yang membaca source bisa membuka semua token
 * "terenkripsi". Itu sudah dihapus: tidak ada lagi fallback statis.
 *
 * Kebijakan yang dipilih (K6):
 * - Kunci yang di-set secara eksplisit WAJIB kuat — di production MAUPUN
 *   dev. Kunci placeholder/lemah ditolak saat boot dengan pesan jelas.
 *   Ini juga melindungi fallback K5: SESSION_SECRET yang kosong memakai
 *   CREDENTIALS_ENCRYPTION_KEY, sehingga kunci lemah tidak lagi bisa
 *   menjadi secret session.
 * - Production tanpa kunci: server MENOLAK start.
 * - Dev lokal tanpa kunci: dibuatkan kunci dev acak PERSISTEN di
 *   data/.encryption-key (mode 0600), pola yang sama seperti K5
 *   (data/.session-secret), dengan peringatan keras di log. File ini
 *   WAJIB di-gitignore dan JANGAN PERNAH dipakai di production.
 * - KDF TIDAK diubah (scrypt, salt & parameter yang sama seperti
 *   sebelumnya) supaya token yang sudah terenkripsi dengan kunci yang
 *   sama tetap bisa dibuka. Yang berubah hanya dari mana kuncinya
 *   berasal — bukan cara menurunkannya.
 * - GANTI KUNCI = TOKEN LAMA TIDAK BISA DIBUKA. Token yang terenkripsi
 *   dengan kunci lama dianggap tidak valid; pemakai harus login ulang
 *   lewat alur OAuth yang sudah ada. Kode tidak pernah jatuh ke
 *   penyimpanan plaintext sebagai jalan pintas (lihat token-crypto.ts
 *   dan google-routes.ts).
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const MIN_ENCRYPTION_KEY_LENGTH = 32;
const DEV_KEY_FILE = path.join(process.cwd(), "data", ".encryption-key");
// Salt KDF dipertahankan dari implementasi sebelumnya (SecretManager)
// supaya envelope terenkripsi lama tetap bisa didekripsi dengan kunci sama.
const KDF_SALT = "salt-for-key-derivation";

const PLACEHOLDER_SUBSTRINGS = [
  "change-me",
  "changeme",
  "placeholder",
  "your-",
  "your_",
  "key-here",
  "fill-me",
];

// Kata tunggal yang hanya dihitung bila muncul sebagai token utuh
// (dipisah karakter non-alfanumerik). Substring mentah terlalu agresif:
// "latest" mengandung "test", dan kunci acak bisa mengandung "xxx".
const PLACEHOLDER_WORDS = [
  "test",
  "demo",
  "default",
  "secret",
  "password",
  "example",
  "sample",
  "todo",
  "my",
  "insert",
  "replace",
];

export interface KeyValidation {
  ok: boolean;
  reason?: string;
}

/**
 * Nilai kunci mentah (string env) dianggap kuat bila:
 * - minimal 32 karakter,
 * - bukan placeholder (mengandung fragmen seperti "your-", "change-me",
 *   "MY_...", "placeholder", dst.),
 * - minimal 8 karakter unik (menolak "aaaa...a" atau pola berulang),
 * - dan variasinya memadai: minimal 2 jenis karakter (huruf kecil /
 *   besar / angka / simbol) bila panjang < 48; kunci >= 48 karakter
 *   cukup 1 jenis (mis. hex 64 karakter dari `openssl rand -hex 32`).
 */
export function validateEncryptionKeyValue(key: string): KeyValidation {
  const value = (key || "").trim();
  if (value === "") {
    return { ok: false, reason: "kosong / tidak di-set" };
  }
  const lower = value.toLowerCase();
  for (const frag of PLACEHOLDER_SUBSTRINGS) {
    if (lower.includes(frag)) {
      return { ok: false, reason: `mengandung placeholder "${frag}"` };
    }
  }
  const tokens = lower.split(/[^a-z0-9]+/).filter((t) => t !== "");
  for (const word of PLACEHOLDER_WORDS) {
    if (tokens.includes(word)) {
      return { ok: false, reason: `mengandung placeholder "${word}"` };
    }
  }
  if (value.length < MIN_ENCRYPTION_KEY_LENGTH) {
    return {
      ok: false,
      reason: `terlalu pendek (${value.length} karakter, minimal ${MIN_ENCRYPTION_KEY_LENGTH})`,
    };
  }
  const uniqueChars = new Set(value).size;
  if (uniqueChars < 8) {
    return {
      ok: false,
      reason: `variasi karakter terlalu sedikit (hanya ${uniqueChars} karakter unik)`,
    };
  }
  const classes = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((re) =>
    re.test(value)
  ).length;
  if (value.length < 48 && classes < 2) {
    return {
      ok: false,
      reason:
        "variasi karakter tidak memadai (butuh minimal 2 jenis karakter untuk kunci < 48 karakter)",
    };
  }
  return { ok: true };
}

let cachedKey: Buffer | null = null;
let cachedSource: "env" | "dev-file" | null = null;

export function getEncryptionKeySource(): "env" | "dev-file" | "none" {
  if (cachedSource) return cachedSource;
  if ((process.env.CREDENTIALS_ENCRYPTION_KEY || "").trim() !== "") return "env";
  return fs.existsSync(DEV_KEY_FILE) ? "dev-file" : "none";
}

/**
 * Ambil kunci enkripsi 32-byte (hasil scrypt) sesuai kebijakan K6.
 * Melempar Error dengan pesan jelas bila kunci tidak memenuhi syarat —
 * server.ts menangkapnya saat boot dan MENOLAK start (production maupun
 * dev bila kunci eksplisit yang di-set lemah/placeholder).
 */
export function getEncryptionKey(): Buffer {
  if (cachedKey) return cachedKey;

  const fromEnv = (process.env.CREDENTIALS_ENCRYPTION_KEY || "").trim();
  if (fromEnv !== "") {
    const check = validateEncryptionKeyValue(fromEnv);
    if (!check.ok) {
      throw new Error(
        `[K6] CREDENTIALS_ENCRYPTION_KEY tidak valid: ${check.reason}. ` +
          `Kunci enkripsi wajib minimal ${MIN_ENCRYPTION_KEY_LENGTH} karakter, bukan placeholder, dan cukup bervariasi. ` +
          `Buat dengan 'openssl rand -hex 32' lalu isi di environment (AI Studio Secrets / .env), kemudian start ulang. ` +
          `Kunci yang lemah membuat token OAuth tersimpan bisa dibuka siapa saja — server menolak start.`
      );
    }
    cachedKey = crypto.scryptSync(fromEnv, KDF_SALT, 32);
    cachedSource = "env";
    return cachedKey;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "[K6] CREDENTIALS_ENCRYPTION_KEY wajib di-set di production. " +
        "Tanpa kunci ini token OAuth tidak bisa dienkripsi dengan aman — server menolak start. " +
        "Isi CREDENTIALS_ENCRYPTION_KEY di environment (minimal 32 karakter acak, mis. hasil 'openssl rand -hex 32') lalu start ulang."
    );
  }

  // Dev lokal: kunci dev acak persisten (pola sama seperti K5 .session-secret).
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (fs.existsSync(DEV_KEY_FILE)) {
    const stored = fs.readFileSync(DEV_KEY_FILE, "utf8").trim();
    if (/^[0-9a-f]{64}$/.test(stored)) {
      cachedKey = crypto.scryptSync(stored, KDF_SALT, 32);
      cachedSource = "dev-file";
      console.warn(
        "[K6] PERINGATAN: memakai kunci enkripsi dev dari data/.encryption-key. " +
          "HANYA untuk dev lokal — JANGAN pakai file ini di production."
      );
      return cachedKey;
    }
    console.warn(
      "[K6] PERINGATAN: data/.encryption-key rusak — kunci dev baru dibuat. " +
        "Token yang terenkripsi dengan kunci dev lama tidak bisa dibuka lagi; hubungkan ulang akun Google bila perlu."
    );
  }
  const generated = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(DEV_KEY_FILE, generated, { mode: 0o600, encoding: "utf8" });
  console.warn(
    "[K6] PERINGATAN KERAS: CREDENTIALS_ENCRYPTION_KEY tidak di-set — kunci enkripsi dev dibuat dan disimpan di " +
      "data/.encryption-key (persisten antar restart, mode 0600). Ini HANYA untuk dev lokal. " +
      "JANGAN commit file ini dan JANGAN pakai di production — set CREDENTIALS_ENCRYPTION_KEY di environment."
  );
  cachedKey = crypto.scryptSync(generated, KDF_SALT, 32);
  cachedSource = "dev-file";
  return cachedKey;
}

/**
 * Pemeriksaan tanpa lempar (untuk status/health dashboard): apakah
 * enkripsi saat istirahat (at-rest) benar-benar aktif dengan kunci yang
 * valid — bukan sekadar klaim. Dipakai secrets-vault agar
 * allEncryptedAtRest tidak lagi hardcode `true`.
 */
export function isEncryptionAtRestActive(): boolean {
  try {
    const fromEnv = (process.env.CREDENTIALS_ENCRYPTION_KEY || "").trim();
    if (fromEnv !== "") return validateEncryptionKeyValue(fromEnv).ok;
    if (process.env.NODE_ENV === "production") return false;
    if (!fs.existsSync(DEV_KEY_FILE)) return false;
    return /^[0-9a-f]{64}$/.test(fs.readFileSync(DEV_KEY_FILE, "utf8").trim());
  } catch {
    return false;
  }
}
