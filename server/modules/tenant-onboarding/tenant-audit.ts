/**
 * SPRINT C9.7 — Enterprise Tenant Onboarding Platform
 * Tenant Audit Logging Engine
 */

import { onboardingDb, OnboardingAuditRecord } from './onboarding-db';

export class TenantAudit {
  public getAuditTrail(tenantId?: string): OnboardingAuditRecord[] {
    return onboardingDb.getAuditLogs(tenantId);
  }

  public logCustomAudit(tenantId: string, action: string, details: string, actor: string = 'Admin'): OnboardingAuditRecord {
    return onboardingDb.logAudit(tenantId, action, details, actor);
  }
}

export const tenantAudit = new TenantAudit();
