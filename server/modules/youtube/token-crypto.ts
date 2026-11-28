/**
 * @file server/modules/youtube/token-crypto.ts
 * @description K6 — Enkripsi token OAuth saat disimpan di app_db.json
 * (tabel youtube_accounts).
 *
 * MASALAH YANG DIPERBAIKI: upsertAccount() menyimpan accessToken dan
 * refreshToken sebagai string PLAINTEXT di data/app_db.json (dan
 * salinan .bak-nya). Satu akun nyata dengan token Google asli sudah
 * terbukti tersimpan plaintext di file seed bawaan repo — bila project
 * ini di-push ke GitHub, token itu bocor.
 *
 * CARA KERJA (tanpa mengubah bentuk kolom — tetap string):
 * - Token nyata dienkripsi sebelum disimpan sebagai envelope
 *   `enc:v1:<base64url(JSON EncryptedSecret AES-256-GCM)>`.
 * - Saat dibaca (getAccounts), envelope dibuka kembali menjadi
 *   plaintext untuk pemakaian runtime (panggilan YouTube API).
 * - Token mock (`mock_access_token_...`, `mock_refresh_token_...`)
 *   TIDAK dienkripsi — alur mock K2 mengandalkan string persis itu.
 * - Nilai yang sudah ber-envelope dilewatkan apa adanya (idempotent).
 * - Dekripsi GAGAL (kunci enkripsi diganti / data rusak) → null, BUKAN
 *   throw dan BUKAN plaintext. Pemanggil (db.ts) menganggap akun itu
 *   tidak terhubung — user login ulang lewat OAuth. Tidak pernah ada
 *   jalan pintas simpan-plaintext.
 */

import { SecretManager, type EncryptedSecret } from "../../connectors/core/secret-manager.js";

export const STORED_TOKEN_PREFIX = "enc:v1:";

let secretManager: SecretManager | null = null;

function getSecretManager(): SecretManager {
  if (!secretManager) secretManager = new SecretManager();
  return secretManager;
}

export function isMockStoredToken(value: string | undefined): boolean {
  return typeof value === "string" && value.startsWith("mock_");
}

export function isEncryptedStoredToken(value: string | undefined): boolean {
  return typeof value === "string" && value.startsWith(STORED_TOKEN_PREFIX);
}

/**
 * Enkripsi satu token untuk disimpan. Nilai kosong/undefined dilewatkan,
 * token mock dilewatkan, nilai yang sudah terenkripsi dilewatkan.
 * Melempar bila enkripsi gagal — pemanggil tidak boleh menyimpan
 * plaintext sebagai gantinya.
 */
export function encryptStoredToken(plain: string | undefined): string | undefined {
  if (plain === undefined || plain === "") return plain;
  if (isMockStoredToken(plain) || isEncryptedStoredToken(plain)) return plain;
  const envelope = getSecretManager().encrypt(plain);
  const encoded = Buffer.from(JSON.stringify(envelope), "utf8").toString("base64url");
  return `${STORED_TOKEN_PREFIX}${encoded}`;
}

/**
 * Buka envelope token tersimpan. Mengembalikan null bila nilai bukan
 * envelope, rusak, atau kunci enkripsi sudah berbeda (token lama tidak
 * bisa dibuka lagi). TIDAK PERNAH melempar — pemanggil yang memutuskan
 * (db.ts: akun dianggap tidak terhubung, user login ulang).
 */
export function decryptStoredToken(stored: string | undefined): string | null {
  if (stored === undefined || stored === "") return stored ?? null;
  if (isMockStoredToken(stored)) return stored;
  if (!isEncryptedStoredToken(stored)) return null;
  try {
    const envelope = JSON.parse(
      Buffer.from(stored.slice(STORED_TOKEN_PREFIX.length), "base64url").toString("utf8")
    ) as EncryptedSecret;
    if (!envelope || envelope.algorithm !== "aes-256-gcm") return null;
    return getSecretManager().decrypt(envelope);
  } catch {
    return null;
  }
}
