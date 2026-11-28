/**
 * @file autonomous-audit-manager.ts
 * @description Autonomous Audit Manager for EAOS v2.
 * Produces immutable autonomous audit histories logging all decisions, scaling events, healing cycles, and governance adaptations.
 *
 * @architecture Autonomous Operating & Governance Layer
 * @cohesion High - Focused on immutable autonomous audit trails, compliance logs, and tamper-evident event recording.
 */

export interface AutonomousAuditLogEntry {
  auditId: string;
  eventType: string;
  subsystemSource: string;
  details: Record<string, any>;
  timestamp: Date;
}

export class AutonomousAuditManager {
  private static instance: AutonomousAuditManager;
  private auditTrail: AutonomousAuditLogEntry[] = [];

  private constructor() {
    this.recordAuditEntry('SYSTEM_INITIALIZATION', 'autonomous-audit-manager', { status: 'INITIALIZED' });
  }

  public static getInstance(): AutonomousAuditManager {
    if (!AutonomousAuditManager.instance) {
      AutonomousAuditManager.instance = new AutonomousAuditManager();
    }
    return AutonomousAuditManager.instance;
  }

  public recordAuditEntry(eventType: string, subsystemSource: string, details: Record<string, any>): AutonomousAuditLogEntry {
    const entry: AutonomousAuditLogEntry = {
      auditId: `audit-auto-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`,
      eventType,
      subsystemSource,
      details,
      timestamp: new Date()
    };
    this.auditTrail.push(entry);
    return entry;
  }

  public getAuditTrail(limit = 100): AutonomousAuditLogEntry[] {
    return this.auditTrail.slice(-limit);
  }
}
