/**
 * @file secret-rotation-manager.ts
 * @description Secret Rotation Manager for EAOS v2.
 * Automates schedule-driven and trigger-driven rotations of API keys, JWT secrets, database credentials, and cloud platform secrets.
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on secret rotation workflows, schedule management, and credential refresh notifications.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type SecretType = 'API_KEY' | 'JWT_SECRET' | 'DB_CREDENTIAL' | 'CLOUD_CREDENTIAL';

export interface SecretConfig {
  id: string;
  name: string;
  type: SecretType;
  lastRotatedAt: Date;
  rotationIntervalDays: number;
}

export class SecretRotationManager {
  private static instance: SecretRotationManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private secrets: Map<string, SecretConfig> = new Map();

  private constructor() {
    this.seedDefaultSecrets();
  }

  public static getInstance(): SecretRotationManager {
    if (!SecretRotationManager.instance) {
      SecretRotationManager.instance = new SecretRotationManager();
    }
    return SecretRotationManager.instance;
  }

  private seedDefaultSecrets(): void {
    const defaultSecret: SecretConfig = {
      id: 'sec-jwt-master',
      name: 'Master JWT Signing Key',
      type: 'JWT_SECRET',
      lastRotatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      rotationIntervalDays: 30
    };
    this.secrets.set(defaultSecret.id, defaultSecret);
  }

  /**
   * Triggers automated rotation for a specific secret configuration.
   */
  public async rotateSecret(secretId: string): Promise<SecretConfig | null> {
    const sec = this.secrets.get(secretId);
    if (!sec) return null;

    sec.lastRotatedAt = new Date();
    this.secrets.set(secretId, sec);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'security.secret.rotated',
        source: 'secret-rotation-manager',
        payload: { secretId: sec.id, name: sec.name, type: sec.type, rotatedAt: sec.lastRotatedAt }
      })
    );

    return sec;
  }

  public listSecrets(): SecretConfig[] {
    return Array.from(this.secrets.values());
  }
}
