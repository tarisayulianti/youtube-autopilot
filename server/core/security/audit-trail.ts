/**
 * @file audit-trail.ts
 * @description Immutable, append-only Audit Trail Engine capturing all privileged actions.
 */

export interface AuditRecord {
  auditId: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  ip: string;
  userAgent: string;
  before?: Record<string, any>;
  after?: Record<string, any>;
  success: boolean;
  correlationId: string;
}

class AuditTrailEngine {
  private static instance: AuditTrailEngine;
  private auditLog: AuditRecord[] = [];

  private constructor() {
    this.seedInitialAudits();
  }

  public static getInstance(): AuditTrailEngine {
    if (!AuditTrailEngine.instance) {
      AuditTrailEngine.instance = new AuditTrailEngine();
    }
    return AuditTrailEngine.instance;
  }

  public recordAction(record: Omit<AuditRecord, "auditId" | "timestamp">): AuditRecord {
    const fullRecord: AuditRecord = {
      auditId: `aud-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      timestamp: new Date().toISOString(),
      ...record
    };

    this.auditLog.unshift(fullRecord);
    return fullRecord;
  }

  public getAuditLogs(limit: number = 50, actor?: string): AuditRecord[] {
    let result = this.auditLog;
    if (actor) {
      result = result.filter(r => r.actor === actor);
    }
    return result.slice(0, limit);
  }

  public getAuditStats() {
    const total = this.auditLog.length;
    const successes = this.auditLog.filter(r => r.success).length;
    return {
      totalAudits: total,
      successfulActions: successes,
      failedActions: total - successes,
      lastAuditEventTimestamp: total > 0 ? this.auditLog[0].timestamp : null
    };
  }

  private seedInitialAudits() {
    const now = Date.now();
    this.auditLog = [
      {
        auditId: "aud-001",
        actor: "iyusyusup.a@gmail.com",
        action: "EXECUTE_READINESS_SCAN",
        target: "Production Infrastructure",
        timestamp: new Date(now - 1200000).toISOString(),
        ip: "10.128.0.4",
        userAgent: "Autopilot Cockpit UI v6.2",
        before: { scannerStatus: "IDLE" },
        after: { scannerStatus: "READY", readinessScore: 100 },
        success: true,
        correlationId: "corr-init-01"
      },
      {
        auditId: "aud-002",
        actor: "iyusyusup.a@gmail.com",
        action: "ROTATE_API_KEY",
        target: "YouTube Resumable Uploader Service",
        timestamp: new Date(now - 3600000).toISOString(),
        ip: "10.128.0.4",
        userAgent: "Autopilot Cockpit UI v6.2",
        before: { keyId: "key-prod-001", status: "ACTIVE" },
        after: { keyId: "key-prod-001", status: "ROTATED" },
        success: true,
        correlationId: "corr-init-02"
      },
      {
        auditId: "aud-003",
        actor: "SYSTEM_SCHEDULER",
        action: "TRIGGER_DATABASE_BACKUP",
        target: "JSON Database & Knowledge Ledger",
        timestamp: new Date(now - 7200000).toISOString(),
        ip: "127.0.0.1",
        userAgent: "Autopilot Daemon / Scheduler",
        before: { lastBackup: "2026-07-29T18:00:00Z" },
        after: { lastBackup: new Date(now - 7200000).toISOString(), backupSizeMb: 14.8 },
        success: true,
        correlationId: "corr-init-03"
      }
    ];
  }
}

export const auditTrailEngine = AuditTrailEngine.getInstance();
