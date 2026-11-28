/**
 * SPRINT C9.8 — Enterprise Identity Federation & Access Governance Platform
 * Identity Database & In-Memory State Registry
 */

import { getDB, saveDB } from '../../db';

export interface IdentityUser {
  id: string;
  tenantId: string;
  email: string;
  fullName: string;
  role: string;
  type: 'human' | 'ai_agent' | 'api_client';
  status: 'active' | 'suspended' | 'deprovisioned';
  mfaEnabled: boolean;
  mfaType?: 'hardware_key' | 'totp' | 'push' | 'biometric';
  lastLoginAt: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  groups: string[];
}

export interface IdentityGroup {
  id: string;
  tenantId: string;
  displayName: string;
  members: string[]; // array of userIds
}

export interface IdentityProviderConfig {
  id: string;
  tenantId: string;
  name: string;
  type: 'google' | 'entra_id' | 'okta' | 'ping' | 'onelogin' | 'auth0' | 'keycloak' | 'ldap' | 'saml' | 'oidc';
  status: 'active' | 'inactive';
  protocol: 'SAML 2.0' | 'OIDC' | 'SCIM 2.0' | 'LDAPS';
  issuerUrl: string;
  clientOrEntityId: string;
  ssoUrl: string;
  usersSyncedCount: number;
  lastSyncedAt: string;
}

export interface SessionRecord {
  sessionId: string;
  userId: string;
  tenantId: string;
  ipAddress: string;
  userAgent: string;
  deviceTrustStatus: 'trusted' | 'untrusted' | 'managed';
  createdAt: string;
  expiresAt: string;
  active: boolean;
  riskScore: number;
}

export interface IdentityAuditLog {
  id: string;
  tenantId: string;
  userId: string;
  action: string;
  decision: 'ALLOW' | 'DENY' | 'CHALLENGE';
  riskScore: number;
  details: string;
  timestamp: string;
}

export class IdentityDatabase {
  constructor() {
    this.seedDefaults();
  }

  public seedDefaults() {
    const db = getDB();

    if (!db.identityUsers || db.identityUsers.length === 0) {
      const u1: IdentityUser = {
        id: 'usr-admin-ceo-01',
        tenantId: 'tenant-enterprise-001',
        email: 'ceo@globaldynamics.com',
        fullName: 'Alexander Vance (Chief Executive Officer)',
        role: 'CEO',
        type: 'human',
        status: 'active',
        // SECURITY (W5, butir 9): this user previously shipped seeded as
        // hardware_key MFA with no WebAuthn credential behind it
        // (webauthnCredentials is empty) — a false claim that the account
        // is protected by a verified FIDO2 key. Until a real attestation-
        // verified credential is enrolled, the user has no hardware-key MFA.
        mfaEnabled: false,
        mfaType: undefined,
        lastLoginAt: new Date().toISOString(),
        riskLevel: 'low',
        groups: ['Executive Suite', 'Global Administrators', 'Security Policy Board']
      };

      const u2: IdentityUser = {
        id: 'usr-ai-agent-ceo',
        tenantId: 'tenant-enterprise-001',
        email: 'ceo-agent@ai.globaldynamics.com',
        fullName: 'Autonomous CEO Agent',
        role: 'CEO_AGENT',
        type: 'ai_agent',
        status: 'active',
        mfaEnabled: true,
        mfaType: 'totp',
        lastLoginAt: new Date().toISOString(),
        riskLevel: 'low',
        groups: ['AI Executive Engine', 'System Autopilot']
      };

      db.identityUsers = [u1, u2];

      const idp1: IdentityProviderConfig = {
        id: 'idp-entra-global',
        tenantId: 'tenant-enterprise-001',
        name: 'Microsoft Entra ID Corporate Directory',
        type: 'entra_id',
        status: 'active',
        protocol: 'OIDC',
        issuerUrl: 'https://login.microsoftonline.com/globaldynamics.com/v2.0',
        clientOrEntityId: '98765432-1111-2222-3333-444455556666',
        ssoUrl: 'https://login.microsoftonline.com/globaldynamics.com/oauth2/v2.0/authorize',
        usersSyncedCount: 1420,
        lastSyncedAt: new Date().toISOString()
      };

      db.identityProviders = [idp1];

      const s1: SessionRecord = {
        sessionId: 'sess-ceo-98a7b6c5',
        userId: 'usr-admin-ceo-01',
        tenantId: 'tenant-enterprise-001',
        ipAddress: '13.228.14.88',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Enterprise Browser',
        deviceTrustStatus: 'trusted',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 86400000).toISOString(),
        active: true,
        riskScore: 5
      };

      db.identitySessions = [s1];

      const a1: IdentityAuditLog = {
        id: 'audit-id-001',
        tenantId: 'tenant-enterprise-001',
        userId: 'usr-admin-ceo-01',
        action: 'ZERO_TRUST_AUTHENTICATION',
        decision: 'ALLOW',
        riskScore: 5,
        details: 'MFA Hardware Key verified. Device posture compliant (Score: 100).',
        timestamp: new Date().toISOString()
      };

      db.identityAuditLogs = [a1];

      const g1: IdentityGroup = {
        id: 'grp-executive-suite',
        tenantId: 'tenant-enterprise-001',
        displayName: 'Executive Suite',
        members: ['usr-admin-ceo-01']
      };

      const g2: IdentityGroup = {
        id: 'grp-global-admins',
        tenantId: 'tenant-enterprise-001',
        displayName: 'Global Administrators',
        members: ['usr-admin-ceo-01']
      };

      db.identityGroups = [g1, g2];

      saveDB(db);
    }
  }

  public getUsers(tenantId?: string): IdentityUser[] {
    const db = getDB();
    const list = db.identityUsers || [];
    if (tenantId) return list.filter((u) => u.tenantId === tenantId);
    return list;
  }

  public getUser(id: string): IdentityUser | undefined {
    const db = getDB();
    return (db.identityUsers || []).find((u) => u.id === id);
  }

  public saveUser(user: IdentityUser): IdentityUser {
    const db = getDB();
    if (!db.identityUsers) db.identityUsers = [];
    const idx = db.identityUsers.findIndex((u) => u.id === user.id);
    if (idx !== -1) {
      db.identityUsers[idx] = { ...db.identityUsers[idx], ...user };
    } else {
      db.identityUsers.push(user);
    }
    saveDB(db);
    return user;
  }

  public getProviders(tenantId?: string): IdentityProviderConfig[] {
    const db = getDB();
    const list = db.identityProviders || [];
    if (tenantId) return list.filter((p) => p.tenantId === tenantId);
    return list;
  }

  public saveProvider(provider: IdentityProviderConfig): IdentityProviderConfig {
    const db = getDB();
    if (!db.identityProviders) db.identityProviders = [];
    const idx = db.identityProviders.findIndex((p) => p.id === provider.id);
    if (idx !== -1) {
      db.identityProviders[idx] = { ...db.identityProviders[idx], ...provider };
    } else {
      db.identityProviders.push(provider);
    }
    saveDB(db);
    return provider;
  }

  public getSessions(tenantId?: string): SessionRecord[] {
    const db = getDB();
    const list = db.identitySessions || [];
    if (tenantId) return list.filter((s) => s.tenantId === tenantId);
    return list;
  }

  public saveSession(session: SessionRecord): SessionRecord {
    const db = getDB();
    if (!db.identitySessions) db.identitySessions = [];
    const idx = db.identitySessions.findIndex((s) => s.sessionId === session.sessionId);
    if (idx !== -1) {
      db.identitySessions[idx] = { ...db.identitySessions[idx], ...session };
    } else {
      db.identitySessions.push(session);
    }
    saveDB(db);
    return session;
  }

  public revokeSession(sessionId: string): boolean {
    const db = getDB();
    if (!db.identitySessions) return false;
    const s = db.identitySessions.find((x) => x.sessionId === sessionId);
    if (s) {
      s.active = false;
      saveDB(db);
      return true;
    }
    return false;
  }

  public logAudit(tenantId: string, userId: string, action: string, decision: 'ALLOW' | 'DENY' | 'CHALLENGE', riskScore: number, details: string): IdentityAuditLog {
    const db = getDB();
    if (!db.identityAuditLogs) db.identityAuditLogs = [];
    const log: IdentityAuditLog = {
      id: `audit-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      tenantId,
      userId,
      action,
      decision,
      riskScore,
      details,
      timestamp: new Date().toISOString()
    };
    db.identityAuditLogs.unshift(log);
    saveDB(db);
    return log;
  }

  public getAuditLogs(tenantId?: string): IdentityAuditLog[] {
    const db = getDB();
    const list = db.identityAuditLogs || [];
    if (tenantId) return list.filter((a) => a.tenantId === tenantId);
    return list;
  }

  // Groups
  public getGroups(tenantId?: string): IdentityGroup[] {
    const db = getDB();
    const list = db.identityGroups || [];
    if (tenantId) return list.filter((g) => g.tenantId === tenantId);
    return list;
  }

  public getGroup(id: string): IdentityGroup | undefined {
    const db = getDB();
    return (db.identityGroups || []).find((g) => g.id === id);
  }

  public saveGroup(group: IdentityGroup): IdentityGroup {
    const db = getDB();
    if (!db.identityGroups) db.identityGroups = [];
    const idx = db.identityGroups.findIndex((g) => g.id === group.id);
    if (idx !== -1) {
      db.identityGroups[idx] = { ...db.identityGroups[idx], ...group };
    } else {
      db.identityGroups.push(group);
    }
    saveDB(db);
    return group;
  }

  public deleteGroup(id: string): boolean {
    const db = getDB();
    if (!db.identityGroups) return false;
    const len = db.identityGroups.length;
    db.identityGroups = db.identityGroups.filter((g) => g.id !== id);
    if (db.identityGroups.length !== len) {
      saveDB(db);
      return true;
    }
    return false;
  }
}

export const identityDb = new IdentityDatabase();
