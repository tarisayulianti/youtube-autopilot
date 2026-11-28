/**
 * SPRINT C9.8 — Enterprise Identity Federation & Access Governance Platform
 * Phase 25 Zero-Trust Directory & SCIM Enterprise Federation Test Suite
 */

import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { identityDb } from './identity-db';
import { identityScimEngine } from './identity-scim';
import { identityPasswordlessEngine } from './identity-passwordless';
import { getDB, saveDB } from '../../db';

// T2: isolasi — beforeEach test ini menulis SELURUH app_db.json. Tanpa
// override, test menulis data/app_db.json ASLI dan balapan dengan test lain
// yang berjalan paralel di worker berbeda. Arahkan ke DB temp per proses
// (resolusi path di server/db.ts lazy, jadi assignment di sini — sebelum
// getDB() pertama dipanggil — sudah cukup; tidak ada pemanggilan getDB()
// di top-level modul yang di-import).
const __t2TestDir = fs.mkdtempSync(path.join(os.tmpdir(), `yt-phase25-${process.pid}-`));
process.env.YT_APP_DB_PATH = path.join(__t2TestDir, 'app_db.json');
afterAll(() => {
  try {
    fs.rmSync(__t2TestDir, { recursive: true, force: true });
  } catch {}
});

describe('Phase 25: Zero-Trust Directory & SCIM Enterprise Federation', () => {
  const tenantA = 'tenant-enterprise-aaa';
  const tenantB = 'tenant-enterprise-bbb';

  beforeEach(() => {
    // Reset database to a clean starting state with only seed defaults
    const db = getDB();
    db.identityUsers = [];
    db.identityGroups = [];
    db.identityProviders = [];
    db.identitySessions = [];
    db.identityAuditLogs = [];
    db.webauthnCredentials = [];
    db.webauthnChallenges = [];
    saveDB(db);

    // Re-initialize seed defaults
    identityDb.seedDefaults();
  });

  describe('SCIM 2.0 User Provisioning', () => {
    it('should provision a new user in the directory via SCIM and generate audit logs', () => {
      const payload = {
        schemas: ['urn:ietf:params:scim:schemas:core:2.0:User'],
        userName: 'vance@globaldynamics.com',
        name: { givenName: 'Alexander', familyName: 'Vance' },
        emails: [{ value: 'vance@globaldynamics.com', primary: true }],
        title: 'VP of Architecture',
        active: true
      };

      const scimUser = identityScimEngine.provisionScimUser(tenantA, payload);

      expect(scimUser).toBeDefined();
      expect(scimUser.id).toBeDefined();
      expect(scimUser.userName).toBe('vance@globaldynamics.com');
      expect(scimUser.name.formatted).toBe('Alexander Vance');
      expect(scimUser.active).toBe(true);
      expect(scimUser.title).toBe('VP of Architecture');

      // Verify stored state in DB
      const dbUser = identityDb.getUser(scimUser.id);
      expect(dbUser).toBeDefined();
      expect(dbUser?.email).toBe('vance@globaldynamics.com');
      expect(dbUser?.tenantId).toBe(tenantA);

      // Verify audit trail
      const logs = identityDb.getAuditLogs(tenantA);
      expect(logs.length).toBeGreaterThan(0);
      expect(logs[0].action).toBe('SCIM_PROVISION_USER_CREATE');
      expect(logs[0].userId).toBe(scimUser.id);
    });

    it('should be idempotent: provisioning an existing user returns 200 OK details without duplication', () => {
      const payload = {
        userName: 'vance@globaldynamics.com',
        name: { givenName: 'Alexander', familyName: 'Vance' },
        emails: [{ value: 'vance@globaldynamics.com', primary: true }],
        active: true
      };

      const user1 = identityScimEngine.provisionScimUser(tenantA, payload);
      const user2 = identityScimEngine.provisionScimUser(tenantA, payload);

      expect(user1.id).toBe(user2.id);

      // Total users for tenantA should be exactly 1
      const users = identityDb.getUsers(tenantA);
      expect(users.length).toBe(1);

      const logs = identityDb.getAuditLogs(tenantA);
      expect(logs.some((l) => l.action === 'SCIM_PROVISION_USER_EXISTING')).toBe(true);
    });

    it('should support SCIM filtering (eq) and pagination on Users list', () => {
      // Seed two users for tenantA and one for tenantB
      identityScimEngine.provisionScimUser(tenantA, {
        userName: 'alpha@globaldynamics.com',
        name: { givenName: 'Alpha', familyName: 'One' },
        emails: [{ value: 'alpha@globaldynamics.com' }]
      });

      identityScimEngine.provisionScimUser(tenantA, {
        userName: 'beta@globaldynamics.com',
        name: { givenName: 'Beta', familyName: 'Two' },
        emails: [{ value: 'beta@globaldynamics.com' }]
      });

      // Filter check
      const queryResult = identityScimEngine.getUsers(tenantA, {
        filter: 'userName eq "alpha@globaldynamics.com"'
      });

      expect(queryResult.totalResults).toBe(1);
      expect(queryResult.Resources[0].userName).toBe('alpha@globaldynamics.com');

      // Pagination check (startIndex & count)
      const paginatedResult = identityScimEngine.getUsers(tenantA, {
        startIndex: '1',
        count: '1'
      });

      expect(paginatedResult.Resources.length).toBe(1);
      expect(paginatedResult.totalResults).toBe(2);
    });

    it('should update a user via PUT replaced properties', () => {
      const created = identityScimEngine.provisionScimUser(tenantA, {
        userName: 'alpha@globaldynamics.com',
        name: { givenName: 'Alpha', familyName: 'One' },
        emails: [{ value: 'alpha@globaldynamics.com' }],
        title: 'Junior Dev'
      });

      const updated = identityScimEngine.updateUser(tenantA, created.id, {
        userName: 'alpha@globaldynamics.com',
        name: { givenName: 'Alpha', familyName: 'Supreme' },
        emails: [{ value: 'alpha@globaldynamics.com' }],
        title: 'Senior Principal Architect',
        active: false
      });

      expect(updated.name.formatted).toBe('Alpha Supreme');
      expect(updated.title).toBe('Senior Principal Architect');
      expect(updated.active).toBe(false);

      const dbUser = identityDb.getUser(created.id);
      expect(dbUser?.status).toBe('suspended');
    });

    it('should update user status via SCIM PATCH Operations', () => {
      const created = identityScimEngine.provisionScimUser(tenantA, {
        userName: 'alpha@globaldynamics.com',
        name: { givenName: 'Alpha', familyName: 'One' },
        emails: [{ value: 'alpha@globaldynamics.com' }]
      });

      // Deactivate via PATCH
      identityScimEngine.patchUser(tenantA, created.id, {
        Operations: [
          {
            op: 'replace',
            path: 'active',
            value: false
          }
        ]
      });

      let dbUser = identityDb.getUser(created.id);
      expect(dbUser?.status).toBe('suspended');

      // Reactivate via PATCH
      identityScimEngine.patchUser(tenantA, created.id, {
        Operations: [
          {
            op: 'replace',
            value: { active: true }
          }
        ]
      });

      dbUser = identityDb.getUser(created.id);
      expect(dbUser?.status).toBe('active');
    });

    it('should soft-deprovision a user via DELETE to maintain zero-trust integrity', () => {
      const created = identityScimEngine.provisionScimUser(tenantA, {
        userName: 'alpha@globaldynamics.com',
        name: { givenName: 'Alpha', familyName: 'One' },
        emails: [{ value: 'alpha@globaldynamics.com' }]
      });

      const success = identityScimEngine.deleteUser(tenantA, created.id);
      expect(success).toBe(true);

      const dbUser = identityDb.getUser(created.id);
      expect(dbUser?.status).toBe('deprovisioned');
    });
  });

  describe('SCIM 2.0 Group Synchronization', () => {
    it('should provision groups and synchronize member associations cleanly', () => {
      const u1 = identityScimEngine.provisionScimUser(tenantA, {
        userName: 'user1@globaldynamics.com',
        emails: [{ value: 'user1@globaldynamics.com' }]
      });

      const groupPayload = {
        displayName: 'Platform Security Engineers',
        members: [{ value: u1.id }]
      };

      const group = identityScimEngine.createGroup(tenantA, groupPayload);
      expect(group.id).toBeDefined();
      expect(group.displayName).toBe('Platform Security Engineers');
      expect(group.members[0].value).toBe(u1.id);

      // Verify reverse synchronization (user's group list updated)
      const dbUser = identityDb.getUser(u1.id);
      expect(dbUser?.groups).toContain('Platform Security Engineers');
    });

    it('should update group memberships via delta PATCH operations', () => {
      const u1 = identityScimEngine.provisionScimUser(tenantA, {
        userName: 'u1@test.com',
        emails: [{ value: 'u1@test.com' }]
      });
      const u2 = identityScimEngine.provisionScimUser(tenantA, {
        userName: 'u2@test.com',
        emails: [{ value: 'u2@test.com' }]
      });

      const grp = identityScimEngine.createGroup(tenantA, {
        displayName: 'Ops',
        members: [{ value: u1.id }]
      });

      // Add u2 via PATCH
      identityScimEngine.patchGroup(tenantA, grp.id, {
        Operations: [
          {
            op: 'add',
            value: [{ value: u2.id }]
          }
        ]
      });

      let updated = identityScimEngine.getGroup(tenantA, grp.id);
      expect(updated?.members.map((m: any) => m.value)).toContain(u1.id);
      expect(updated?.members.map((m: any) => m.value)).toContain(u2.id);

      // Remove u1 via PATCH
      identityScimEngine.patchGroup(tenantA, grp.id, {
        Operations: [
          {
            op: 'remove',
            value: [{ value: u1.id }]
          }
        ]
      });

      updated = identityScimEngine.getGroup(tenantA, grp.id);
      expect(updated?.members.map((m: any) => m.value)).not.toContain(u1.id);
      expect(updated?.members.map((m: any) => m.value)).toContain(u2.id);
    });
  });

  describe('WebAuthn / FIDO2 Passwordless authentication ceremonies', () => {
    // SECURITY (W5, butir 9): this server has no real WebAuthn attestation /
    // signature verification, so mock/unverified credentials must be REFUSED,
    // not stored as real credentials. These tests assert the honest
    // rejection: registration stores nothing, assertion verifies nothing,
    // and no MFA state or counter is flipped by unverified material.
    it('should REFUSE registration of unverifiable (mock) credentials instead of storing them as real', () => {
      const userId = 'usr-admin-ceo-01';

      // 1. Generate challenge
      const { challenge, rpId, user } = identityPasswordlessEngine.generatePasskeyChallenge(userId, tenantA);
      expect(challenge).toBeDefined();
      expect(rpId).toBe('autonomousceo.ai');
      expect(user.id).toBe(userId);

      // 2. Registration with mock public-key material must be refused
      const credId = 'cred-fido2-hardwarekey-xyz-123';
      const pubKey = 'mock-public-key-material-hex';

      const regRes = identityPasswordlessEngine.verifyRegistration(
        tenantA,
        userId,
        challenge,
        credId,
        pubKey,
        'https://autonomousceo.ai'
      );

      expect(regRes.success).toBe(false);
      expect(regRes.error).toMatch(/cannot be verified|attestation/i);
      expect(regRes.credential).toBeUndefined();

      // Nothing must be stored as a real credential
      const stored = identityPasswordlessEngine.getCredentials(tenantA, userId);
      expect(stored.length).toBe(0);

      // 3. Replay Protection: challenge must be single-use only
      const replayRes = identityPasswordlessEngine.verifyRegistration(
        tenantA,
        userId,
        challenge,
        'another-cred-id',
        pubKey,
        'https://autonomousceo.ai'
      );
      expect(replayRes.success).toBe(false);
      expect(replayRes.error).toContain('challenge');
    });

    it('should REFUSE assertion verification when no real signature verification exists', () => {
      const userId = 'usr-admin-ceo-01';
      const credId = 'cred-assertion-key-999';

      // Setup attempt: registration of mock material is refused, so no
      // credential exists to assert against
      const firstChal = identityPasswordlessEngine.generatePasskeyChallenge(userId, tenantA);
      const setupRes = identityPasswordlessEngine.verifyRegistration(
        tenantA,
        userId,
        firstChal.challenge,
        credId,
        'assert-public-key-material',
        'https://autonomousceo.ai'
      );
      expect(setupRes.success).toBe(false);
      expect(identityPasswordlessEngine.getCredentials(tenantA, userId).length).toBe(0);

      // 1. Generate challenge for Assertion (login)
      const loginChal = identityPasswordlessEngine.generatePasskeyChallenge(userId, tenantA);

      // 2. Assertion must be refused (unknown credential, and no signature
      // verification exists even for known ones)
      const verifyRes = identityPasswordlessEngine.verifyAssertion(
        tenantA,
        userId,
        loginChal.challenge,
        credId,
        'signature-payload-string-xyz',
        '{}',
        'https://autonomousceo.ai'
      );

      expect(verifyRes.success).toBe(false);

      // No counter increment / login side effect: still no credentials
      const credentials = identityPasswordlessEngine.getCredentials(tenantA, userId);
      expect(credentials.length).toBe(0);
    });

    it('should store nothing on refused registration, so there is nothing to revoke', () => {
      const userId = 'usr-admin-ceo-01';
      const credId = 'cred-cleanup-77';

      const chal = identityPasswordlessEngine.generatePasskeyChallenge(userId, tenantA);
      const regRes = identityPasswordlessEngine.verifyRegistration(
        tenantA,
        userId,
        chal.challenge,
        credId,
        'key-payload',
        'https://autonomousceo.ai'
      );
      expect(regRes.success).toBe(false);

      let credentials = identityPasswordlessEngine.getCredentials(tenantA, userId);
      expect(credentials.length).toBe(0);

      // Revoking a credential that was never stored returns false
      const success = identityPasswordlessEngine.revokeCredential(tenantA, userId, credId);
      expect(success).toBe(false);

      credentials = identityPasswordlessEngine.getCredentials(tenantA, userId);
      expect(credentials.length).toBe(0);
    });
  });

  describe('Multi-Tenant Workspace & Identity Isolation', () => {
    it('should enforce complete workspace isolation of directory users, groups, and credentials', () => {
      // Provision a user under Tenant A
      identityScimEngine.provisionScimUser(tenantA, {
        userName: 'admin@tenantA.com',
        emails: [{ value: 'admin@tenantA.com' }]
      });

      // Provision a user under Tenant B
      identityScimEngine.provisionScimUser(tenantB, {
        userName: 'admin@tenantB.com',
        emails: [{ value: 'admin@tenantB.com' }]
      });

      // Tenant A should never list Tenant B's users
      const usersA = identityDb.getUsers(tenantA);
      expect(usersA.length).toBe(1);
      expect(usersA[0].email).toBe('admin@tenantA.com');

      const usersB = identityDb.getUsers(tenantB);
      expect(usersB.length).toBe(1);
      expect(usersB[0].email).toBe('admin@tenantB.com');

      // Tenant B trying to access User from Tenant A via SCIM should return null/404
      const foreignUser = identityScimEngine.getUser(tenantB, usersA[0].id);
      expect(foreignUser).toBeNull();
    });
  });
});
