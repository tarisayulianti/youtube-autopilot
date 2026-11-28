/**
 * SPRINT C9.7 — Enterprise Tenant Onboarding Platform
 * REST API Routes mounted under /api/onboarding/* and /api/tenant/*
 */

import { Router, Request, Response } from 'express';
import { onboardingDb } from './onboarding-db';
import { onboardingEngine } from './onboarding-engine';
import { workspaceProvisioner } from './workspace-provisioner';
import { companyBootstrap } from './company-bootstrap';
import { knowledgeBootstrap } from './knowledge-bootstrap';
import { agentBootstrap } from './agent-bootstrap';
import { roleAssignmentEngine } from './role-assignment-engine';
import { tenantLifecycle } from './tenant-lifecycle';
import { tenantMigration } from './tenant-migration';
import { tenantValidator } from './tenant-validator';
import { tenantAudit } from './tenant-audit';
import { tenantCertification } from './tenant-certification';
import { ssoIntegrationEngine } from './sso-integration-engine';
import { customDomainEngine } from './custom-domain-engine';
import { sslEngine } from './ssl-engine';
import { OnboardingHealth } from './onboarding-health';

const onboardingRouter = Router();
const tenantRouter = Router();

// GET /api/onboarding/overview — Dashboard Aggregator
onboardingRouter.get('/overview', (req: Request, res: Response) => {
  try {
    const health = OnboardingHealth.getReport();
    const tenants = onboardingDb.getTenants();
    const workspaces = onboardingDb.getWorkspaces();
    const auditLogs = tenantAudit.getAuditTrail();

    res.json({
      success: true,
      data: {
        health,
        tenants,
        workspaces,
        auditLogs
      },
      error: null
    });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/onboarding/provision — Full Automated Onboarding Wizard
onboardingRouter.post('/provision', async (req: Request, res: Response) => {
  try {
    const { companyName, adminEmail, domainName, deploymentModel, customDomain, ssoProvider, region } = req.body;

    const result = await onboardingEngine.executeFullOnboarding({
      companyName: companyName || 'New Enterprise Customer',
      adminEmail: adminEmail || 'admin@enterprise.com',
      domainName,
      deploymentModel: deploymentModel || 'shared',
      customDomain,
      ssoProvider,
      region: region || 'asia-southeast1'
    });

    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// GET /api/onboarding/health — Health diagnostics
onboardingRouter.get('/health', (req: Request, res: Response) => {
  try {
    res.json({
      success: true,
      data: OnboardingHealth.getReport(),
      error: null
    });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// TENANT SPECIFIC ENDPOINTS under /api/tenant/*

// GET /api/tenant/list — List all tenants
tenantRouter.get('/list', (req: Request, res: Response) => {
  try {
    res.json({
      success: true,
      data: onboardingDb.getTenants(),
      error: null
    });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/validate — Validate Isolation
tenantRouter.post('/validate', (req: Request, res: Response) => {
  try {
    const { tenantId } = req.body;
    const report = tenantValidator.validateTenantIsolation(tenantId || 'tenant-enterprise-001');
    res.json({ success: true, data: report, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/certify — Certify Production Readiness
tenantRouter.post('/certify', (req: Request, res: Response) => {
  try {
    const { tenantId } = req.body;
    const cert = tenantCertification.certifyTenant(tenantId || 'tenant-enterprise-001');
    res.json({ success: true, data: cert, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/suspend — Suspend Tenant
tenantRouter.post('/suspend', (req: Request, res: Response) => {
  try {
    const { tenantId, reason } = req.body;
    const tenant = tenantLifecycle.suspendTenant(tenantId, reason || 'Administrative suspension request');
    res.json({ success: true, data: tenant, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/resume — Resume Tenant
tenantRouter.post('/resume', (req: Request, res: Response) => {
  try {
    const { tenantId } = req.body;
    const tenant = tenantLifecycle.resumeTenant(tenantId);
    res.json({ success: true, data: tenant, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/clone — Clone Tenant
tenantRouter.post('/clone', (req: Request, res: Response) => {
  try {
    const { sourceTenantId, newName } = req.body;
    const tenant = tenantLifecycle.cloneTenant(sourceTenantId || 'tenant-enterprise-001', newName || 'Cloned Enterprise Workspace');
    res.json({ success: true, data: tenant, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/recover — Recover Tenant
tenantRouter.post('/recover', (req: Request, res: Response) => {
  try {
    const { tenantId } = req.body;
    const tenant = tenantLifecycle.recoverTenant(tenantId || 'tenant-enterprise-001');
    res.json({ success: true, data: tenant, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/assign-roles — Assign Roles
tenantRouter.post('/assign-roles', (req: Request, res: Response) => {
  try {
    const { tenantId, roles } = req.body;
    const resData = roleAssignmentEngine.assignRoles(tenantId || 'tenant-enterprise-001', roles || ['CEO', 'CTO', 'SRE']);
    res.json({ success: true, data: resData, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/workspace/provision — Provision Workspace
tenantRouter.post('/workspace/provision', (req: Request, res: Response) => {
  try {
    const { tenantId, name, region } = req.body;
    const ws = workspaceProvisioner.provisionWorkspace(tenantId || 'tenant-enterprise-001', name || 'Secondary Operations Workspace', region || 'us-central1');
    res.json({ success: true, data: ws, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/bootstrap/company — Bootstrap Company
tenantRouter.post('/bootstrap/company', (req: Request, res: Response) => {
  try {
    const { tenantId, companyName } = req.body;
    const boot = companyBootstrap.bootstrapCompany(tenantId || 'tenant-enterprise-001', companyName || 'Enterprise Tenant');
    res.json({ success: true, data: boot, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/bootstrap/ai — Bootstrap Executive AI
tenantRouter.post('/bootstrap/ai', (req: Request, res: Response) => {
  try {
    const { tenantId } = req.body;
    const roles = agentBootstrap.bootstrapExecutiveAgents(tenantId || 'tenant-enterprise-001');
    res.json({ success: true, data: { tenantId, roles }, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/bootstrap/knowledge — Bootstrap Knowledge Graph
tenantRouter.post('/bootstrap/knowledge', (req: Request, res: Response) => {
  try {
    const { tenantId } = req.body;
    const resData = knowledgeBootstrap.bootstrapKnowledge(tenantId || 'tenant-enterprise-001');
    res.json({ success: true, data: resData, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/domain/verify — Verify Custom Domain
tenantRouter.post('/domain/verify', (req: Request, res: Response) => {
  try {
    const { tenantId, customDomain } = req.body;
    const resData = customDomainEngine.verifyDomain(tenantId || 'tenant-enterprise-001', customDomain || 'ceo.acmeglobal.com');
    res.json({ success: true, data: resData, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/ssl/issue — Issue SSL Certificate
tenantRouter.post('/ssl/issue', (req: Request, res: Response) => {
  try {
    const { tenantId, customDomain } = req.body;
    const cert = sslEngine.issueCertificate(tenantId || 'tenant-enterprise-001', customDomain || 'ceo.acmeglobal.com');
    res.json({ success: true, data: cert, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// POST /api/tenant/sso/configure — Configure SSO
tenantRouter.post('/sso/configure', (req: Request, res: Response) => {
  try {
    const { tenantId, provider } = req.body;
    const resData = ssoIntegrationEngine.configureSso(tenantId || 'tenant-enterprise-001', provider || 'entra_id');
    res.json({ success: true, data: resData, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

export { onboardingRouter, tenantRouter };
