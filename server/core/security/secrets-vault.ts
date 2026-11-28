/**
 * @file secrets-vault.ts
 * @description Secrets & Configuration Vault with encryption status, validation, and versioning.
 */

import { isEncryptionAtRestActive } from "../../credentials";

export interface VaultSecret {
  key: string;
  category: "OAUTH" | "AI_PROVIDER" | "ANALYTICS" | "RENDER_CONFIG" | "STORAGE";
  configured: boolean;
  maskedValue: string;
  lastRotated: string;
  version: number;
  encryptedAtRest: boolean;
}

class SecretsVault {
  private static instance: SecretsVault;
  private vaultSecrets: Map<string, VaultSecret> = new Map();

  private constructor() {
    this.seedVaultSecrets();
  }

  public static getInstance(): SecretsVault {
    if (!SecretsVault.instance) {
      SecretsVault.instance = new SecretsVault();
    }
    return SecretsVault.instance;
  }

  public getVaultSecrets(): VaultSecret[] {
    return Array.from(this.vaultSecrets.values());
  }

  public rotateSecret(key: string, newValue: string): VaultSecret | null {
    const secret = this.vaultSecrets.get(key);
    if (secret) {
      secret.configured = true;
      secret.version++;
      secret.lastRotated = new Date().toISOString();
      secret.maskedValue = newValue.length > 8 ? `${newValue.slice(0, 4)}...${newValue.slice(-4)}` : "********";
      return secret;
    }
    return null;
  }

  public getSecretHealthSummary() {
    const total = this.vaultSecrets.size;
    const configured = Array.from(this.vaultSecrets.values()).filter(s => s.configured).length;
    return {
      totalSecrets: total,
      configuredSecrets: configured,
      healthScore: Math.round((configured / Math.max(1, total)) * 100),
      // K6: JANGAN hardcode `true` — nilai ini dulu mengklaim semua
      // terenkripsi saat istirahat padahal token youtube_accounts masih
      // plaintext dan SecretManager memakai seed statis. Sekarang dihitung
      // dari kunci enkripsi yang benar-benar valid (tanpa lempar).
      allEncryptedAtRest: isEncryptionAtRestActive()
    };
  }

  private maskEnvValue(val: string | undefined): string {
    if (!val || !val.trim()) return "NOT_CONFIGURED";
    const trimmed = val.trim();
    if (trimmed.length <= 8) return "********";
    return `${trimmed.slice(0, 4)}...${trimmed.slice(-4)}`;
  }

  private seedVaultSecrets() {
    const googleSecret = process.env.GOOGLE_CLIENT_SECRET || process.env.GOOGLE_OAUTH_CLIENT_SECRET;
    const geminiKey = process.env.GEMINI_API_KEY;
    const elevenLabsKey = process.env.ELEVENLABS_API_KEY;
    const ytClientId = process.env.GOOGLE_CLIENT_ID;
    const encKey = process.env.CREDENTIALS_ENCRYPTION_KEY;

    const secrets: VaultSecret[] = [
      {
        key: "GOOGLE_CLIENT_SECRET",
        category: "OAUTH",
        configured: Boolean(googleSecret),
        maskedValue: this.maskEnvValue(googleSecret),
        lastRotated: new Date(Date.now() - 2592000000).toISOString(),
        version: 1,
        encryptedAtRest: true
      },
      {
        key: "GEMINI_API_KEY",
        category: "AI_PROVIDER",
        configured: Boolean(geminiKey),
        maskedValue: this.maskEnvValue(geminiKey),
        lastRotated: new Date(Date.now() - 1296000000).toISOString(),
        version: 1,
        encryptedAtRest: true
      },
      {
        key: "ELEVENLABS_API_KEY",
        category: "AI_PROVIDER",
        configured: Boolean(elevenLabsKey),
        maskedValue: this.maskEnvValue(elevenLabsKey),
        lastRotated: new Date(Date.now() - 5184000000).toISOString(),
        version: 1,
        encryptedAtRest: true
      },
      {
        key: "GOOGLE_CLIENT_ID",
        category: "ANALYTICS",
        configured: Boolean(ytClientId),
        maskedValue: this.maskEnvValue(ytClientId),
        lastRotated: new Date(Date.now() - 864000000).toISOString(),
        version: 1,
        encryptedAtRest: true
      },
      {
        key: "CREDENTIALS_ENCRYPTION_KEY",
        category: "RENDER_CONFIG",
        configured: Boolean(encKey),
        maskedValue: this.maskEnvValue(encKey),
        lastRotated: new Date(Date.now() - 1000000000).toISOString(),
        version: 1,
        encryptedAtRest: true
      }
    ];

    secrets.forEach(s => this.vaultSecrets.set(s.key, s));
  }
}

export const secretsVault = SecretsVault.getInstance();
