/**
 * @file key-management-service.ts
 * @description Enterprise Key Management Service (KMS) for EAOS v2.
 * Manages asymmetric and symmetric encryption keys, signing keys, key rotations, and cryptographic lifecycles.
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on KMS key creation, rotation scheduling, cryptographic key metadata, and lifecycle management.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type KeyPurpose = 'ENCRYPTION' | 'SIGNING' | 'HMAC';

export interface KMSKey {
  id: string;
  algorithm: string; // e.g. 'AES-256-GCM', 'RSA-4096'
  purpose: KeyPurpose;
  version: number;
  active: boolean;
  createdAt: Date;
}

export class KeyManagementService {
  private static instance: KeyManagementService;
  private eventDispatcher = EventDispatcher.getInstance();
  private keys: Map<string, KMSKey> = new Map();

  private constructor() {
    this.seedDefaultKeys();
  }

  public static getInstance(): KeyManagementService {
    if (!KeyManagementService.instance) {
      KeyManagementService.instance = new KeyManagementService();
    }
    return KeyManagementService.instance;
  }

  private seedDefaultKeys(): void {
    const key: KMSKey = {
      id: 'kms-key-master-01',
      algorithm: 'AES-256-GCM',
      purpose: 'ENCRYPTION',
      version: 1,
      active: true,
      createdAt: new Date()
    };
    this.keys.set(key.id, key);
  }

  /**
   * Rotates a KMS key to a new version.
   */
  public async rotateKey(keyId: string): Promise<KMSKey | null> {
    const key = this.keys.get(keyId);
    if (!key) return null;

    key.version += 1;
    this.keys.set(keyId, key);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'security.key.rotated',
        source: 'key-management-service',
        payload: { keyId: key.id, newVersion: key.version, purpose: key.purpose }
      })
    );

    return key;
  }

  public listKeys(): KMSKey[] {
    return Array.from(this.keys.values());
  }
}
