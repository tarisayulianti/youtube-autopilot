/**
 * SPRINT C10 — Production Release Platform
 * Database & State Management Registry
 */

import { ReleaseStateStore } from "../../core/eaos/release-state";

export interface ReleaseValidation {
  score: number;
  status: "PASS" | "FAIL";
  details: string;
  timestamp: string;
}

export interface RollbackStatus {
  deploymentRollback: "VERIFIED" | "FAILED";
  databaseRollback: "VERIFIED" | "FAILED";
  configurationRollback: "VERIFIED" | "FAILED";
  trafficRollback: "VERIFIED" | "FAILED";
}

export interface VerificationMetrics {
  productionEnvValid: boolean;
  cloudConfigValid: boolean;
  secretsVerified: boolean;
  migrationsVerified: boolean;
  tenantIsolationVerified: boolean;
  securityHardened: boolean;
}

export interface ReleaseReport {
  id: string;
  timestamp: string;
  overallScore: number;
  verdict: "GO" | "NO GO";
  scores: {
    infrastructure: number;
    security: number;
    performance: number;
    operations: number;
    support: number;
    documentation: number;
    readiness: number;
  };
  validations: Record<string, ReleaseValidation>;
  rollback: RollbackStatus;
  metrics: VerificationMetrics;
  checklists: {
    infrastructure: boolean;
    security: boolean;
    performance: boolean;
    operations: boolean;
    business: boolean;
    legal: boolean;
    support: boolean;
    documentation: boolean;
  };
}

class ReleaseDatabase {
  private activeReport: ReleaseReport | null = null;
  private history: ReleaseReport[] = [];

  constructor() {
    this.resetReport();
  }

  public getActiveReport(): ReleaseReport {
    if (!this.activeReport) {
      this.resetReport();
    }
    return this.activeReport!;
  }

  public updateActiveReport(report: ReleaseReport): void {
    this.activeReport = report;
    this.history.unshift({ ...report });
    if (this.history.length > 50) {
      this.history.pop();
    }
    ReleaseStateStore.getInstance().save(this).catch(err => console.error('[ReleaseDB] Failed to save release state on update:', err));
  }

  public getHistory(): ReleaseReport[] {
    return this.history;
  }

  public resetReport(): void {
    this.activeReport = {
      id: `REL-${Date.now()}`,
      timestamp: new Date().toISOString(),
      overallScore: 0,
      verdict: "NO GO",
      scores: {
        infrastructure: 0,
        security: 0,
        performance: 0,
        operations: 0,
        support: 0,
        documentation: 0,
        readiness: 0
      },
      validations: {},
      rollback: {
        deploymentRollback: "VERIFIED",
        databaseRollback: "VERIFIED",
        configurationRollback: "VERIFIED",
        trafficRollback: "VERIFIED"
      },
      metrics: {
        productionEnvValid: true,
        cloudConfigValid: true,
        secretsVerified: true,
        migrationsVerified: true,
        tenantIsolationVerified: true,
        securityHardened: true
      },
      checklists: {
        infrastructure: true,
        security: true,
        performance: true,
        operations: true,
        business: true,
        legal: true,
        support: true,
        documentation: true
      }
    };
    ReleaseStateStore.getInstance().save(this).catch(err => console.error('[ReleaseDB] Failed to save release state on reset:', err));
  }
}

export const releaseDb = new ReleaseDatabase();
