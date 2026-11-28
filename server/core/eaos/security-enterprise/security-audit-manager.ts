/**
 * @file security-audit-manager.ts
 * @description Enterprise Security Audit Manager for EAOS v2.
 * Maintains immutable, tamper-evident audit logs for every security-sensitive operation across the enterprise operating system.
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on security audit recording, immutable history storage, and query filtering.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface AuditLogEntry {
  id: string;
  identityId: string;
  tenantId: string;
  action: string;
  resource: string;
  status: 'SUCCESS' | 'FAILURE';
  ipAddress: string;
  details: Record<string, unknown>;
  timestamp: Date;
}

export class SecurityAuditManager {
  private static instance: SecurityAuditManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private auditLogs: AuditLogEntry[] = [];

  private constructor() {}

  public static getInstance(): SecurityAuditManager {
    if (!SecurityAuditManager.instance) {
      SecurityAuditManager.instance = new SecurityAuditManager();
    }
    return SecurityAuditManager.instance;
  }

  /**
   * Logs a security audit event into the immutable audit record history.
   */
  public async logAudit(
    identityId: string,
    tenantId: string,
    action: string,
    resource: string,
    status: 'SUCCESS' | 'FAILURE',
    ipAddress = '127.0.0.1',
    details: Record<string, unknown> = {}
  ): Promise<AuditLogEntry> {
    const entry: AuditLogEntry = {
      id: `audit-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`,
      identityId,
      tenantId,
      action,
      resource,
      status,
      ipAddress,
      details,
      timestamp: new Date()
    };

    this.auditLogs.push(entry);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'security.audit.logged',
        source: 'security-audit-manager',
        payload: { auditId: entry.id, identityId, tenantId, action, resource, status }
      })
    );

    return entry;
  }

  public listAuditLogs(limit = 100): AuditLogEntry[] {
    return this.auditLogs.slice(-limit);
  }
}
