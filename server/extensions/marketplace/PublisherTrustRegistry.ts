import { getDB, saveDB } from '../../db';

export interface PublisherRecord {
  publisherId: string;
  name: string;
  publicKey: string; // PEM-formatted public key used for cryptographic verification
  trustStatus: 'trusted' | 'untrusted' | 'revoked';
  verificationStatus: 'verified' | 'unverified';
  createdAt: string;
  updatedAt: string;
  revocationReason?: string;
  revokedAt?: string;
}

export interface TrustAuditLog {
  timestamp: string;
  action: 'publisher.registered' | 'publisher.trust.updated' | 'publisher.revoked';
  publisherId: string;
  details: string;
  performedBy: string;
}

export class PublisherTrustRegistry {
  private static instance: PublisherTrustRegistry | null = null;
  private useDbPersistence = true;
  private inMemoryPublishers: Map<string, PublisherRecord> = new Map();
  private inMemoryAuditLogs: TrustAuditLog[] = [];

  private constructor() {
    // Singleton
  }

  public static getInstance(): PublisherTrustRegistry {
    if (!PublisherTrustRegistry.instance) {
      PublisherTrustRegistry.instance = new PublisherTrustRegistry();
    }
    return PublisherTrustRegistry.instance;
  }

  /**
   * Initializes the registry, loading state from db.ts/app_db.json if enabled.
   */
  public initialize(useDbPersistence: boolean = true): void {
    this.useDbPersistence = useDbPersistence;
    this.inMemoryPublishers.clear();
    this.inMemoryAuditLogs.length = 0;

    if (this.useDbPersistence) {
      try {
        const db = getDB();
        if (db.publisherTrustRecords && Array.isArray(db.publisherTrustRecords)) {
          for (const record of db.publisherTrustRecords) {
            this.inMemoryPublishers.set(record.publisherId, record);
          }
        }
        if (db.marketplaceSigningAuditLogs && Array.isArray(db.marketplaceSigningAuditLogs)) {
          this.inMemoryAuditLogs = [...db.marketplaceSigningAuditLogs];
        }
      } catch (err: any) {
        console.error('[PublisherTrustRegistry] Failed to load from database, falling back to clean memory state:', err.message);
      }
    }

    // Always seed standard publishers if empty
    if (this.inMemoryPublishers.size === 0) {
      this.seedDefaultPublishers();
    }
  }

  /**
   * Registers a publisher with public key cryptographic material.
   */
  public registerPublisher(
    publisherId: string,
    name: string,
    publicKey: string,
    trustStatus: 'trusted' | 'untrusted' | 'revoked' = 'trusted',
    verificationStatus: 'verified' | 'unverified' = 'verified'
  ): PublisherRecord {
    if (!publisherId || !publisherId.trim()) {
      throw new Error('Publisher Registration Failure: publisherId is required');
    }
    if (!name || !name.trim()) {
      throw new Error('Publisher Registration Failure: name is required');
    }
    if (!publicKey || !publicKey.trim()) {
      throw new Error('Publisher Registration Failure: publicKey PEM is required');
    }

    // Verify key looks like a PEM format
    if (!publicKey.includes('-----BEGIN PUBLIC KEY-----') && !publicKey.includes('-----BEGIN RSA PUBLIC KEY-----')) {
      throw new Error('Publisher Registration Failure: Public key must be in standard PEM format');
    }

    const existing = this.getPublisher(publisherId);
    if (existing && existing.publicKey !== publicKey) {
      throw new Error(`Publisher Registration Failure: Publisher ID "${publisherId}" is already registered with a different public key`);
    }

    const now = new Date().toISOString();
    const record: PublisherRecord = {
      publisherId,
      name,
      publicKey,
      trustStatus,
      verificationStatus,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now
    };

    this.inMemoryPublishers.set(publisherId, record);

    this.logAudit({
      timestamp: now,
      action: 'publisher.registered',
      publisherId,
      details: `Registered publisher "${name}" (${publisherId}). Status: ${trustStatus}. Verification: ${verificationStatus}`,
      performedBy: 'system_admin'
    });

    this.persist();
    return record;
  }

  /**
   * Retrieves a publisher trust record.
   */
  public getPublisher(publisherId: string): PublisherRecord | undefined {
    return this.inMemoryPublishers.get(publisherId);
  }

  /**
   * Retrieves all publishers.
   */
  public getPublishers(): PublisherRecord[] {
    return Array.from(this.inMemoryPublishers.values());
  }

  /**
   * Updates trust and status parameters of a publisher.
   */
  public updateTrustStatus(publisherId: string, status: 'trusted' | 'untrusted' | 'revoked', reason?: string): void {
    const record = this.getPublisher(publisherId);
    if (!record) {
      throw new Error(`Publisher Update Failure: Publisher with ID "${publisherId}" does not exist`);
    }

    const now = new Date().toISOString();
    record.trustStatus = status;
    record.updatedAt = now;

    if (status === 'revoked') {
      record.revokedAt = now;
      record.revocationReason = reason || 'Revoked by system administrator';
    } else {
      delete record.revokedAt;
      delete record.revocationReason;
    }

    this.logAudit({
      timestamp: now,
      action: status === 'revoked' ? 'publisher.revoked' : 'publisher.trust.updated',
      publisherId,
      details: `Updated trust status to "${status}". Reason: ${reason || 'N/A'}`,
      performedBy: 'system_admin'
    });

    this.persist();
  }

  /**
   * Clears the current registry (mainly for isolated testing environments).
   */
  public clear(): void {
    this.inMemoryPublishers.clear();
    this.inMemoryAuditLogs.length = 0;
    this.persist();
  }

  /**
   * Retrieves audit log entries for publisher trust operations.
   */
  public getAuditLogs(): TrustAuditLog[] {
    return [...this.inMemoryAuditLogs];
  }

  /**
   * Logs a publisher trust audit event.
   */
  private logAudit(log: TrustAuditLog): void {
    this.inMemoryAuditLogs.push(log);
  }

  /**
   * Persists the registry to database.
   */
  private persist(): void {
    if (!this.useDbPersistence) return;

    try {
      const db = getDB();
      db.publisherTrustRecords = this.getPublishers();
      db.marketplaceSigningAuditLogs = this.getAuditLogs();
      saveDB(db);
    } catch (err: any) {
      console.error('[PublisherTrustRegistry] Persistence failure:', err.message);
    }
  }

  /**
   * Seeds standard system-vended publisher trust records.
   */
  private seedDefaultPublishers(): void {
    // Standard system vendor public key placeholder (must be standard PEM format)
    const systemPublicKey = 
`-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAzF/Y+397t2eTclnO8N6r
g3mQG6u5tO87j1/0YFfEwVp+R8W7W0yv9V6fK3t1eY+397t2eTclnO8N6rg3mQG6
u5tO87j1/0YFfEwVp+R8W7W0yv9V6fK3t1eY+397t2eTclnO8N6rg3mQG6u5tO87
j1/0YFfEwVp+R8W7W0yv9V6fK3t1eY+397t2eTclnO8N6rg3mQG6u5tO87j1/0YF
fEwVp+R8W7W0yv9V6fK3t1eY+397t2eTclnO8N6rg3mQG6u5tO87j1/0YFfEwVp+
R8W7W0yv9V6fK3t1eY+397t2eTclnO8N6rg3mQG6u5tO87j1/0YFfEwVp+R8W7W0
yv9V6fK3t1eYgQIDAQAB
-----END PUBLIC KEY-----`;

    const now = new Date().toISOString();
    const defaultRecord: PublisherRecord = {
      publisherId: 'com.eaos.corp',
      name: 'EAOS Corporation',
      publicKey: systemPublicKey,
      trustStatus: 'trusted',
      verificationStatus: 'verified',
      createdAt: now,
      updatedAt: now
    };

    this.inMemoryPublishers.set(defaultRecord.publisherId, defaultRecord);

    this.logAudit({
      timestamp: now,
      action: 'publisher.registered',
      publisherId: defaultRecord.publisherId,
      details: 'Seeded default trusted EAOS system publisher',
      performedBy: 'system_admin'
    });

    this.persist();
  }
}
