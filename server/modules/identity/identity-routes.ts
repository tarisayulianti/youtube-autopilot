/**
 * SPRINT C9.8 — Enterprise Identity Federation & Access Governance Platform
 * REST API Routes mounted under /api/identity/*
 */

import { Router, Request, Response } from 'express';
import { identityDb } from './identity-db';
import { identityProviderEngine } from './identity-provider';
import { identityDirectoryEngine } from './identity-directory';
import { identityFederationEngine } from './identity-federation';
import { identitySessionEngine } from './identity-session';
import { identityPolicyEngine } from './identity-policy';
import { identityAuditEngine } from './identity-audit';
import { identityRiskEngine } from './identity-risk';
import { identityAccessEngine } from './identity-access';
import { identityDirectorySyncEngine } from './identity-directory-sync';
import { identityScimEngine } from './identity-scim';
import { identitySamlEngine } from './identity-saml';
import { identityOidcEngine } from './identity-oidc';
import { identityMfaEngine } from './identity-mfa';
import { identityPasswordlessEngine } from './identity-passwordless';
import { identityDeviceEngine } from './identity-device';
import { identityConditionalAccessEngine } from './identity-conditional-access';
import { identityZeroTrustEngine } from './identity-zero-trust';
import { identityCertificationEngine } from './identity-certification';
import { IdentityHealthEngine } from './identity-health';

const identityRouter = Router();

// GET /api/identity/overview — Dashboard Aggregator
identityRouter.get('/overview', (req: Request, res: Response) => {
  try {
    const health = IdentityHealthEngine.getReport();
    const providers = identityProviderEngine.getProviders();
    const users = identityDirectoryEngine.getUsers();
    const sessions = identitySessionEngine.getSessions();
    const policies = identityPolicyEngine.getPolicies();
    const auditLogs = identityAuditEngine.getAuditTrail();
    const jitGrants = identityAccessEngine.getJitGrants();

    res.json({
      success: true,
      data: {
        health,
        providers,
        users,
        sessions,
        policies,
        auditLogs,
        jitGrants
      },
      error: null
    });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// GET /api/identity/health
identityRouter.get('/health', (req: Request, res: Response) => {
  try {
    res.json({ success: true, data: IdentityHealthEngine.getReport(), error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// GET /api/identity/certify
identityRouter.get('/certify', (req: Request, res: Response) => {
  try {
    const cert = identityCertificationEngine.certifyIdentityPlatform();
    res.json({ success: true, data: cert, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/identity/certify
identityRouter.post('/certify', (req: Request, res: Response) => {
  try {
    const { tenantId } = req.body;
    const cert = identityCertificationEngine.certifyIdentityPlatform(tenantId || 'tenant-enterprise-001');
    res.json({ success: true, data: cert, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// PROVIDERS
identityRouter.get('/providers', (req: Request, res: Response) => {
  try {
    res.json({ success: true, data: identityProviderEngine.getProviders(), error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

identityRouter.post('/providers/register', (req: Request, res: Response) => {
  try {
    const { tenantId, name, type, protocol, issuerUrl, clientOrEntityId, ssoUrl } = req.body;
    const idp = identityProviderEngine.registerProvider(
      tenantId || 'tenant-enterprise-001',
      name || 'New Identity Provider',
      type || 'okta',
      protocol || 'SAML 2.0',
      issuerUrl || 'https://dev-1234.okta.com',
      clientOrEntityId || 'client-id-001',
      ssoUrl || 'https://dev-1234.okta.com/app/sso/saml'
    );
    res.json({ success: true, data: idp, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// DIRECTORY
identityRouter.get('/directory/users', (req: Request, res: Response) => {
  try {
    res.json({ success: true, data: identityDirectoryEngine.getUsers(), error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

identityRouter.post('/directory/users/create', (req: Request, res: Response) => {
  try {
    const { tenantId, email, fullName, role, type, groups } = req.body;
    const u = identityDirectoryEngine.createUser(
      tenantId || 'tenant-enterprise-001',
      email || 'new.user@globaldynamics.com',
      fullName || 'New Directory User',
      role || 'Employee',
      type || 'human',
      groups || ['General']
    );
    res.json({ success: true, data: u, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

identityRouter.post('/directory/sync', (req: Request, res: Response) => {
  try {
    const { tenantId, idpId } = req.body;
    const syncRes = identityDirectorySyncEngine.triggerSync(tenantId || 'tenant-enterprise-001', idpId || 'idp-entra-global');
    res.json({ success: true, data: syncRes, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// SESSIONS
identityRouter.get('/sessions', (req: Request, res: Response) => {
  try {
    res.json({ success: true, data: identitySessionEngine.getSessions(), error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

identityRouter.post('/sessions/revoke', (req: Request, res: Response) => {
  try {
    const { sessionId, tenantId } = req.body;
    const revoked = identitySessionEngine.revokeSession(sessionId, tenantId || 'tenant-enterprise-001');
    res.json({ success: true, data: { sessionId, revoked }, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// RISK & CONDITIONAL ACCESS
identityRouter.post('/risk/evaluate', (req: Request, res: Response) => {
  try {
    const { userId, tenantId, ipAddress, userAgent, isImpossibleTravel } = req.body;
    const result = identityRiskEngine.evaluateRisk(
      userId || 'usr-admin-ceo-01',
      tenantId || 'tenant-enterprise-001',
      ipAddress || '13.228.14.88',
      userAgent || 'Mozilla/5.0',
      isImpossibleTravel || false
    );
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

identityRouter.post('/zerotrust/enforce', (req: Request, res: Response) => {
  try {
    const { userId, tenantId, ipAddress, userAgent, action } = req.body;
    const zt = identityZeroTrustEngine.enforceZeroTrust(
      userId || 'usr-admin-ceo-01',
      tenantId || 'tenant-enterprise-001',
      ipAddress || '13.228.14.88',
      userAgent || 'Mozilla/5.0',
      action || 'EXECUTE_DECISION'
    );
    res.json({ success: true, data: zt, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POLICIES & JIT ACCESS
identityRouter.get('/policies', (req: Request, res: Response) => {
  try {
    res.json({ success: true, data: identityPolicyEngine.getPolicies(), error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

identityRouter.post('/access/jit', (req: Request, res: Response) => {
  try {
    const { userId, tenantId, elevatedRole, reason, durationMinutes } = req.body;
    const grant = identityAccessEngine.requestJitAccess(
      userId || 'usr-admin-ceo-01',
      tenantId || 'tenant-enterprise-001',
      elevatedRole || 'SYSTEM_ADMIN',
      reason || 'Emergency Infrastructure Remediation',
      durationMinutes || 60
    );
    res.json({ success: true, data: grant, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// MFA & PASSWORDLESS
identityRouter.post('/mfa/verify', (req: Request, res: Response) => {
  try {
    const { tenantId, userId, type, codeOrSignature } = req.body;
    // SECURITY (W5, butir 9): no mock fallback. The previous default silently
    // supplied a fake FIDO2 signature, so a request with no code at all was
    // "verified". A missing code/signature is a 400, not a verification.
    if (!codeOrSignature) {
      return res.status(400).json({ success: false, data: null, error: { message: 'Missing MFA code or signature' } });
    }
    const mfaRes = identityMfaEngine.verifyMfaChallenge(
      tenantId || 'tenant-enterprise-001',
      userId || 'usr-admin-ceo-01',
      type || 'hardware_key',
      codeOrSignature
    );
    res.json({ success: true, data: mfaRes, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

identityRouter.post('/passwordless/challenge', (req: Request, res: Response) => {
  try {
    const { userId, tenantId } = req.body;
    const chal = identityPasswordlessEngine.generatePasskeyChallenge(
      userId || 'usr-admin-ceo-01',
      tenantId || 'tenant-enterprise-001'
    );
    res.json({ success: true, data: chal, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

identityRouter.post('/passwordless/register', (req: Request, res: Response) => {
  try {
    const { tenantId, userId, challenge, credentialId, publicKey, origin } = req.body;
    // SECURITY (W5, butir 9): no mock fallback. The previous default silently
    // supplied a fake public key, so a request with no key at all enrolled a
    // mock credential as real. Missing fields are a 400; the engine itself
    // now also refuses unverifiable attestation (see identity-passwordless).
    if (!challenge || !credentialId || !publicKey) {
      return res.status(400).json({ success: false, data: null, error: { message: 'Missing challenge, credentialId, or publicKey' } });
    }
    const result = identityPasswordlessEngine.verifyRegistration(
      tenantId || 'tenant-enterprise-001',
      userId || 'usr-admin-ceo-01',
      challenge,
      credentialId,
      publicKey,
      origin
    );
    if (!result.success) {
      return res.status(400).json({ success: false, data: null, error: { message: result.error } });
    }
    res.json({ success: true, data: result.credential, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

identityRouter.post('/passwordless/verify', (req: Request, res: Response) => {
  try {
    const { tenantId, userId, challenge, credentialId, signature, clientDataJson, origin } = req.body;
    // SECURITY (W5, butir 9): no mock fallback. The previous default silently
    // supplied a fake "ok" signature, so a request with no signature at all
    // passed verification. Missing fields are a 400; the engine itself now
    // also refuses unverifiable assertions (see identity-passwordless).
    if (!challenge || !credentialId || !signature) {
      return res.status(400).json({ success: false, data: null, error: { message: 'Missing challenge, credentialId, or signature' } });
    }
    const result = identityPasswordlessEngine.verifyAssertion(
      tenantId || 'tenant-enterprise-001',
      userId || 'usr-admin-ceo-01',
      challenge,
      credentialId,
      signature,
      clientDataJson || '{}',
      origin
    );
    if (!result.success) {
      return res.status(400).json({ success: false, data: null, error: { message: result.error } });
    }
    res.json({ success: true, data: { verified: true }, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

identityRouter.get('/passwordless/credentials', (req: Request, res: Response) => {
  try {
    const tenantId = (req.query.tenantId as string) || 'tenant-enterprise-001';
    const userId = req.query.userId as string;
    const list = identityPasswordlessEngine.getCredentials(tenantId, userId);
    res.json({ success: true, data: list, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

identityRouter.delete('/passwordless/credentials/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = (req.body.tenantId as string) || 'tenant-enterprise-001';
    const userId = (req.body.userId as string) || 'usr-admin-ceo-01';
    const deleted = identityPasswordlessEngine.revokeCredential(tenantId, userId, id);
    res.json({ success: true, data: { credentialId: id, deleted }, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// SCIM 2.0 PROTOCOL ENDPOINTS

// GET Users
identityRouter.get('/scim/v2/Users', (req: Request, res: Response) => {
  try {
    const tenantId = (req.query.tenantId as string) || 'tenant-enterprise-001';
    const result = identityScimEngine.getUsers(tenantId, {
      filter: req.query.filter as string,
      startIndex: req.query.startIndex as string,
      count: req.query.count as string
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: err.message, status: '500' });
  }
});

// GET User by ID
identityRouter.get('/scim/v2/Users/:id', (req: Request, res: Response) => {
  try {
    const tenantId = (req.query.tenantId as string) || 'tenant-enterprise-001';
    const result = identityScimEngine.getUser(tenantId, req.params.id);
    if (!result) {
      return res.status(404).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: 'User not found', status: '404' });
    }
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: err.message, status: '500' });
  }
});

// POST User (Provision)
identityRouter.post('/scim/v2/Users', (req: Request, res: Response) => {
  try {
    const tenantId = (req.query.tenantId as string) || 'tenant-enterprise-001';
    const scimRes = identityScimEngine.provisionScimUser(tenantId, req.body);
    res.status(201).json(scimRes);
  } catch (err: any) {
    res.status(400).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: err.message, status: '400' });
  }
});

// PUT User (Replace)
identityRouter.put('/scim/v2/Users/:id', (req: Request, res: Response) => {
  try {
    const tenantId = (req.query.tenantId as string) || 'tenant-enterprise-001';
    const result = identityScimEngine.updateUser(tenantId, req.params.id, req.body);
    if (!result) {
      return res.status(404).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: 'User not found', status: '404' });
    }
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: err.message, status: '400' });
  }
});

// PATCH User (Delta)
identityRouter.patch('/scim/v2/Users/:id', (req: Request, res: Response) => {
  try {
    const tenantId = (req.query.tenantId as string) || 'tenant-enterprise-001';
    const result = identityScimEngine.patchUser(tenantId, req.params.id, req.body);
    if (!result) {
      return res.status(404).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: 'User not found', status: '404' });
    }
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: err.message, status: '400' });
  }
});

// DELETE User (Deprovision)
identityRouter.delete('/scim/v2/Users/:id', (req: Request, res: Response) => {
  try {
    const tenantId = (req.query.tenantId as string) || 'tenant-enterprise-001';
    const deleted = identityScimEngine.deleteUser(tenantId, req.params.id);
    if (!deleted) {
      return res.status(404).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: 'User not found', status: '404' });
    }
    res.status(204).end();
  } catch (err: any) {
    res.status(500).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: err.message, status: '500' });
  }
});

// GET Groups
identityRouter.get('/scim/v2/Groups', (req: Request, res: Response) => {
  try {
    const tenantId = (req.query.tenantId as string) || 'tenant-enterprise-001';
    const result = identityScimEngine.getGroups(tenantId, {
      filter: req.query.filter as string,
      startIndex: req.query.startIndex as string,
      count: req.query.count as string
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: err.message, status: '500' });
  }
});

// GET Group by ID
identityRouter.get('/scim/v2/Groups/:id', (req: Request, res: Response) => {
  try {
    const tenantId = (req.query.tenantId as string) || 'tenant-enterprise-001';
    const result = identityScimEngine.getGroup(tenantId, req.params.id);
    if (!result) {
      return res.status(404).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: 'Group not found', status: '404' });
    }
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: err.message, status: '500' });
  }
});

// POST Group (Create)
identityRouter.post('/scim/v2/Groups', (req: Request, res: Response) => {
  try {
    const tenantId = (req.query.tenantId as string) || 'tenant-enterprise-001';
    const result = identityScimEngine.createGroup(tenantId, req.body);
    res.status(201).json(result);
  } catch (err: any) {
    res.status(400).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: err.message, status: '400' });
  }
});

// PUT Group (Replace)
identityRouter.put('/scim/v2/Groups/:id', (req: Request, res: Response) => {
  try {
    const tenantId = (req.query.tenantId as string) || 'tenant-enterprise-001';
    const result = identityScimEngine.updateGroup(tenantId, req.params.id, req.body);
    if (!result) {
      return res.status(404).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: 'Group not found', status: '404' });
    }
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: err.message, status: '400' });
  }
});

// PATCH Group (Delta)
identityRouter.patch('/scim/v2/Groups/:id', (req: Request, res: Response) => {
  try {
    const tenantId = (req.query.tenantId as string) || 'tenant-enterprise-001';
    const result = identityScimEngine.patchGroup(tenantId, req.params.id, req.body);
    if (!result) {
      return res.status(404).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: 'Group not found', status: '404' });
    }
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: err.message, status: '400' });
  }
});

// DELETE Group (Delete)
identityRouter.delete('/scim/v2/Groups/:id', (req: Request, res: Response) => {
  try {
    const tenantId = (req.query.tenantId as string) || 'tenant-enterprise-001';
    const deleted = identityScimEngine.deleteGroup(tenantId, req.params.id);
    if (!deleted) {
      return res.status(404).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: 'Group not found', status: '404' });
    }
    res.status(204).end();
  } catch (err: any) {
    res.status(500).json({ schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'], detail: err.message, status: '500' });
  }
});

// SAML & OIDC
identityRouter.get('/saml/metadata', (req: Request, res: Response) => {
  try {
    const xml = identitySamlEngine.generateSpMetadata('tenant-enterprise-001');
    res.setHeader('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

identityRouter.get('/oidc/.well-known/openid-configuration', (req: Request, res: Response) => {
  try {
    res.json(identityOidcEngine.getOidcDiscoveryConfig('tenant-enterprise-001'));
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

export { identityRouter };
