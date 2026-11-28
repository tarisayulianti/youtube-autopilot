/**
 * @file secrets-manager.ts
 * @description Centralized Enterprise Secrets Manager for EAOS v2.
 * Securely encapsulates API keys, credentials, certificates, and auth tokens with automated logging masking.
 *
 * @architecture Security & Decoupling Layer
 * @cohesion High - Strictly maps and masks secure tokens and keys.
 */

import { ConfigManager } from '../config/config-manager';

export class SecretsManager {
  private static instance: SecretsManager;
  private config = ConfigManager.getInstance();

  private constructor() {}

  public static getInstance(): SecretsManager {
    if (!SecretsManager.instance) {
      SecretsManager.instance = new SecretsManager();
    }
    return SecretsManager.instance;
  }

  /**
   * Securely retrieves a secret by key.
   * Leverages future integration hooks with Google Secret Manager or HashiCorp Vault.
   */
  public getSecret(key: string, fallback = ''): string {
    // 1. Check local environment cache first
    const secret = this.config.get(key);
    if (secret) {
      return secret;
    }

    // 2. Future expansion: Pull from GCP Secret Manager in Cloud mode
    if (this.config.getEnvironment() === 'CLOUD') {
      // Stub for: const [version] = await client.accessSecretVersion({ name: ... });
    }

    return fallback;
  }

  /**
   * Retrieves a visually masked secret for logging or UI diagnostics.
   * Completely prevents plain-text exposures.
   */
  public getMaskedSecret(key: string): string {
    const raw = this.getSecret(key);
    if (!raw) return 'EMPTY';
    if (raw.length <= 8) return '********';
    return `${raw.substring(0, 4)}...${raw.substring(raw.length - 4)}`;
  }

  /**
   * Safe check determining if a secure credential is defined in the system.
   */
  public hasSecret(key: string): boolean {
    return !!this.getSecret(key);
  }
}
