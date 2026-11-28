/**
 * SPRINT C9.7 — Enterprise Tenant Onboarding Platform
 * AI Role Assignment & Governance Engine
 */

import { onboardingDb } from './onboarding-db';

export class RoleAssignmentEngine {
  public assignRoles(tenantId: string, roles: string[]): { tenantId: string; assignedRoles: string[] } {
    const tenant = onboardingDb.getTenant(tenantId);
    if (tenant) {
      tenant.assignedRoles = Array.from(new Set([...tenant.assignedRoles, ...roles]));
      tenant.updatedAt = new Date().toISOString();
      onboardingDb.saveTenant(tenant);
      onboardingDb.logAudit(tenantId, 'ROLES_ASSIGNED', `Assigned AI roles: ${roles.join(', ')}`);
    }

    return {
      tenantId,
      assignedRoles: tenant?.assignedRoles || roles
    };
  }
}

export const roleAssignmentEngine = new RoleAssignmentEngine();
