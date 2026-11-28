/**
 * @file secret-manager.ts
 * @description Secures and manages enterprise secrets, API keys, and OAuth secrets.
 * Implements AES-256-GCM encryption for persistent credential storage.
 */

import crypto from "crypto";
import { getEncryptionKey } from "../../credentials";

export interface EncryptedSecret {
  ciphertext: string;
  iv: string;
  tag: string;
  algorithm: "aes-256-gcm";
  version: number;
}

export interface SecretMetadata {
  secretId: string;
  name: string;
  description?: string;
  createdAt: string; // ISO 8601
  lastRotatedAt: string; // ISO 8601
  rotationIntervalDays: number;
}

export class SecretManager {
  private keyVersion = 1;

  /**
   * K6: kunci TIDAK lagi diturunkan di constructor dan TIDAK ada lagi
   * seed statis ("enterprise_secret_manager_static_fallback_seed_sprint_r"
   * yang dulu tertulis di source — siapa pun yang membaca source bisa
   * membuka semua token "terenkripsi"). Kunci diambil malas (lazy) dari
   * server/credentials.ts pada pemakaian pertama: di production kunci
   * wajib valid (server.ts sudah memvalidasi saat boot), di dev kunci
   * dev persisten dibuat bila belum ada. Derivasi yang sama dipakai
   * (scrypt + salt yang sama) supaya envelope lama tetap bisa dibuka
   * dengan kunci yang sama.
   */
  private getEncryptionKey(): Buffer {
    return getEncryptionKey();
  }

  /**
   * Encrypts sensitive secrets using high-integrity authenticated AES-256-GCM.
   */
  public encrypt(plainText: string): EncryptedSecret {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", this.getEncryptionKey(), iv);
    
    let ciphertext = cipher.update(plainText, "utf8", "hex");
    ciphertext += cipher.final("hex");
    
    const tag = cipher.getAuthTag().toString("hex");

    return {
      ciphertext,
      iv: iv.toString("hex"),
      tag,
      algorithm: "aes-256-gcm",
      version: this.keyVersion,
    };
  }

  /**
   * Decrypts ciphertext payloads with integrity-tag verification checks.
   */
  public decrypt(secret: EncryptedSecret): string {
    if (secret.algorithm !== "aes-256-gcm") {
      throw new Error(`Unsupported encryption algorithm: ${secret.algorithm}`);
    }

    const iv = Buffer.from(secret.iv, "hex");
    const tag = Buffer.from(secret.tag, "hex");
    const decipher = crypto.createDecipheriv("aes-256-gcm", this.getEncryptionKey(), iv);
    decipher.setAuthTag(tag);

    let decrypted = decipher.update(secret.ciphertext, "hex", "utf8");
    decrypted += decipher.final("utf8");
    
    return decrypted;
  }

  /**
   * Direct, safe resolution of local API Keys or Configs with warning triggers for missing vars.
   */
  public resolveEnvironmentVariable(keyName: string): string {
    const val = process.env[keyName];
    if (!val) {
      console.warn(`[SECRET_WARNING] Environment variable "${keyName}" is currently unassigned.`);
      return "";
    }
    return val;
  }

  /**
   * Generates a rotation assessment report to detect stale secrets.
   */
  public evaluateRotationStatus(meta: SecretMetadata): { needsRotation: boolean; daysRemaining: number } {
    const createdTime = new Date(meta.lastRotatedAt).getTime();
    const intervalMs = meta.rotationIntervalDays * 24 * 60 * 60 * 1000;
    const expirationTime = createdTime + intervalMs;
    const diffMs = expirationTime - Date.now();
    
    const daysRemaining = Math.max(0, Math.floor(diffMs / (24 * 60 * 60 * 1000)));
    const needsRotation = diffMs <= 0;

    return { needsRotation, daysRemaining };
  }
}
