/**
 * @file audit-aggregator.ts
 * @description Enterprise Audit Aggregator for EAOS v2.
 * Collects, hashes, and archives immutable audit trail records representing agents, security, and flows.
 *
 * @architecture Immutable System Auditing
 * @cohesion High - Exclusively aggregates security and operational events.
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface AuditEvent {
  id: string;
  timestamp: string;
  category: 'RUNTIME' | 'AGENT_DECISION' | 'WORKFLOW' | 'SECURITY' | 'POLICY' | 'TENANT_ACTIVITY';
  action: string;
  actor: string;
  status: 'SUCCESS' | 'FAILURE' | 'DENIED' | 'REVOKED';
  payload: Record<string, any>;
  integrityHash: string;
}

export class AuditAggregator {
  private static instance: AuditAggregator;
  private auditFile = path.join(process.cwd(), 'data', 'audit_trail.json');
  private memoryCache: AuditEvent[] = [];

  private constructor() {
    const parentDir = path.dirname(this.auditFile);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    this.hydrateCache();
  }

  public static getInstance(): AuditAggregator {
    if (!AuditAggregator.instance) {
      AuditAggregator.instance = new AuditAggregator();
    }
    return AuditAggregator.instance;
  }

  /**
   * Hydrates the memory query cache from persistent records if they exist.
   */
  private hydrateCache(): void {
    if (!fs.existsSync(this.auditFile)) {
      return;
    }
    try {
      const content = fs.readFileSync(this.auditFile, 'utf-8');
      const lines = content.trim().split('\n').filter(Boolean);
      this.memoryCache = lines.map((line) => JSON.parse(line));
    } catch (err) {
      console.warn('[AuditAggregator] Failed to hydrate cache:', err);
    }
  }

  /**
   * Generates a cryptographic SHA-256 hash ensuring block-level integrity.
   */
  private calculateIntegrityHash(event: Omit<AuditEvent, 'integrityHash'>, previousHash: string): string {
    const hasher = crypto.createHash('sha256');
    hasher.update(event.id);
    hasher.update(event.timestamp);
    hasher.update(event.category);
    hasher.update(event.action);
    hasher.update(JSON.stringify(event.payload));
    hasher.update(previousHash);
    return hasher.digest('hex');
  }

  /**
   * Appends an immutable event to the audit trail.
   */
  public async logEvent(
    category: AuditEvent['category'],
    action: string,
    actor: string,
    status: AuditEvent['status'],
    payload: Record<string, any>
  ): Promise<AuditEvent> {
    const id = `aud_${crypto.randomBytes(8).toString('hex')}`;
    const timestamp = new Date().toISOString();

    const partialEvent: Omit<AuditEvent, 'integrityHash'> = {
      id,
      timestamp,
      category,
      action,
      actor,
      status,
      payload
    };

    const lastEvent = this.memoryCache[this.memoryCache.length - 1];
    const previousHash = lastEvent ? lastEvent.integrityHash : 'GENESIS_ANCHOR';

    const finalEvent: AuditEvent = {
      ...partialEvent,
      integrityHash: this.calculateIntegrityHash(partialEvent, previousHash)
    };

    // Object.freeze ensures run-time immutability inside the process space
    Object.freeze(finalEvent);

    // 1. Commit to persistent append-only storage
    try {
      fs.appendFileSync(this.auditFile, JSON.stringify(finalEvent) + '\n', 'utf-8');
    } catch (err) {
      console.error('[AuditAggregator] Write failed to audit trail file:', err);
    }

    // 2. Commit to high-speed query Cache
    this.memoryCache.push(finalEvent);

    return finalEvent;
  }

  /**
   * Runs flexible queries across archived events.
   */
  public async query(filters: {
    category?: AuditEvent['category'];
    status?: AuditEvent['status'];
    actor?: string;
    startTime?: Date;
    endTime?: Date;
  }): Promise<AuditEvent[]> {
    let results = [...this.memoryCache];

    if (filters.category) {
      results = results.filter((ev) => ev.category === filters.category);
    }
    if (filters.status) {
      results = results.filter((ev) => ev.status === filters.status);
    }
    if (filters.actor) {
      results = results.filter((ev) => ev.actor.toLowerCase().includes(filters.actor!.toLowerCase()));
    }
    if (filters.startTime) {
      const startMs = filters.startTime.getTime();
      results = results.filter((ev) => new Date(ev.timestamp).getTime() >= startMs);
    }
    if (filters.endTime) {
      const endMs = filters.endTime.getTime();
      results = results.filter((ev) => new Date(ev.timestamp).getTime() <= endMs);
    }

    return results;
  }

  /**
   * Verifies the full audit trail integrity chain.
   */
  public async verifyIntegrity(): Promise<boolean> {
    let previousHash = 'GENESIS_ANCHOR';
    for (const event of this.memoryCache) {
      const expectedHash = this.calculateIntegrityHash(event, previousHash);
      if (event.integrityHash !== expectedHash) {
        return false;
      }
      previousHash = event.integrityHash;
    }
    return true;
  }
}
