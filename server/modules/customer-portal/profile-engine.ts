/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Profile Engine - Customer User Profile & API Token Management
 */

import { portalDb, CustomerProfile, ApiToken } from "./portal-db";

export class ProfileEngine {
  public static getProfile(id: string = 'prof-ceo-01'): CustomerProfile {
    const prof = portalDb.getProfile(id);
    if (!prof) throw new Error(`Profile ${id} not found`);
    return prof;
  }

  public static updateProfile(id: string, updates: Partial<CustomerProfile>): CustomerProfile {
    const prof = this.getProfile(id);
    if (updates.fullName !== undefined) prof.fullName = updates.fullName;
    if (updates.email !== undefined) prof.email = updates.email;
    if (updates.phone !== undefined) prof.phone = updates.phone;
    if (updates.timezone !== undefined) prof.timezone = updates.timezone;
    if (updates.language !== undefined) prof.language = updates.language;
    if (updates.twoFactorEnabled !== undefined) prof.twoFactorEnabled = updates.twoFactorEnabled;

    portalDb.saveProfile(prof);
    portalDb.addActivity(prof.email, 'PROFILE_UPDATED', { id: prof.id });
    return prof;
  }

  public static createApiToken(id: string, name: string, scopes: string[]): ApiToken {
    const prof = this.getProfile(id);
    const newToken: ApiToken = {
      id: `tok-${Date.now()}`,
      name,
      tokenKey: `ptok_live_${Math.random().toString(36).substring(2, 12)}${Math.random().toString(36).substring(2, 12)}`,
      scopes: scopes || ['all_read'],
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 365 * 86400000).toISOString()
    };

    prof.apiTokens.push(newToken);
    portalDb.saveProfile(prof);
    portalDb.addActivity(prof.email, 'API_TOKEN_CREATED', { tokenName: name });
    return newToken;
  }

  public static revokeApiToken(id: string, tokenId: string): CustomerProfile {
    const prof = this.getProfile(id);
    prof.apiTokens = prof.apiTokens.filter(t => t.id !== tokenId);
    portalDb.saveProfile(prof);
    portalDb.addActivity(prof.email, 'API_TOKEN_REVOKED', { tokenId });
    return prof;
  }
}
