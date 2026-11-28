/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * Audit Administration Engine
 */

import { adminDb, AdminAuditEntry } from "./admin-db";

export class AuditAdminEngine {
  public static getAuditTrail(limit: number = 100): AdminAuditEntry[] {
    return adminDb.getAuditLogs(limit);
  }

  public static logOperatorAction(
    operatorId: string,
    operatorEmail: string,
    action: string,
    targetType: AdminAuditEntry['targetType'],
    targetId: string,
    changes: Record<string, any>
  ): AdminAuditEntry {
    return adminDb.addAuditLog(operatorId, operatorEmail, action, targetType, targetId, changes);
  }
}
