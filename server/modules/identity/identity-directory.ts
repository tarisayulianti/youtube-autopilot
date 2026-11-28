/**
 * SPRINT C9.8 — Enterprise Identity Federation & Access Governance Platform
 * Enterprise Directory Engine (Users, Groups, AI Agents, Service Accounts)
 */

import { identityDb, IdentityUser } from './identity-db';

export class IdentityDirectoryEngine {
  public createUser(
    tenantId: string,
    email: string,
    fullName: string,
    role: string,
    type: 'human' | 'ai_agent' | 'api_client',
    groups: string[] = []
  ): IdentityUser {
    const user: IdentityUser = {
      id: `usr-${type}-${Date.now().toString(36)}`,
      tenantId,
      email,
      fullName,
      role,
      type,
      status: 'active',
      mfaEnabled: true,
      mfaType: 'totp',
      lastLoginAt: new Date().toISOString(),
      riskLevel: 'low',
      groups
    };

    identityDb.saveUser(user);
    identityDb.logAudit(tenantId, user.id, 'CREATE_USER_DIRECTORY', 'ALLOW', 0, `Created directory user ${email} (${type})`);

    return user;
  }

  public getUsers(tenantId?: string): IdentityUser[] {
    return identityDb.getUsers(tenantId);
  }

  public getUser(id: string): IdentityUser | undefined {
    return identityDb.getUser(id);
  }
}

export const identityDirectoryEngine = new IdentityDirectoryEngine();
