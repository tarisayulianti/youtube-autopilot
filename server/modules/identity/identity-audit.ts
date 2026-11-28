/**
 * SPRINT C9.8 — Enterprise Identity Federation & Access Governance Platform
 * Immutable Identity Audit Logging Subsystem
 */

import { identityDb, IdentityAuditLog } from './identity-db';

export class IdentityAuditEngine {
  public getAuditTrail(tenantId?: string): IdentityAuditLog[] {
    return identityDb.getAuditLogs(tenantId);
  }

  public recordAudit(
    tenantId: string,
    userId: string,
    action: string,
    decision: 'ALLOW' | 'DENY' | 'CHALLENGE',
    riskScore: number,
    details: string
  ): IdentityAuditLog {
    return identityDb.logAudit(tenantId, userId, action, decision, riskScore, details);
  }
}

export const identityAuditEngine = new IdentityAuditEngine();
