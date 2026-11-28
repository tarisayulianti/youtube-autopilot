/**
 * SPRINT C9.7 — Enterprise Tenant Onboarding Platform
 * Main Onboarding Workflow Orchestration Engine
 */

import { onboardingDb, TenantRecord } from './onboarding-db';
import { provisioningEngine } from './provisioning-engine';
import { workspaceProvisioner } from './workspace-provisioner';
import { organizationBootstrap } from './organization-bootstrap';
import { companyBootstrap } from './company-bootstrap';
import { knowledgeBootstrap } from './knowledge-bootstrap';
import { workflowBootstrap } from './workflow-bootstrap';
import { agentBootstrap } from './agent-bootstrap';
import { ssoIntegrationEngine } from './sso-integration-engine';
import { customDomainEngine } from './custom-domain-engine';
import { sslEngine } from './ssl-engine';
import { tenantCertification } from './tenant-certification';

export interface OnboardingRequest {
  companyName: string;
  adminEmail: string;
  domainName: string;
  deploymentModel: 'shared' | 'dedicated' | 'private_cloud' | 'hybrid' | 'on_prem';
  customDomain?: string;
  ssoProvider?: 'google' | 'entra_id' | 'okta' | 'ping' | 'auth0' | 'saml';
  region?: string;
}

export interface OnboardingResult {
  tenant: TenantRecord;
  stepsCompleted: string[];
  certification: any;
  status: 'SUCCESS' | 'PARTIAL' | 'FAILED';
}

export class OnboardingEngine {
  public async executeFullOnboarding(req: OnboardingRequest): Promise<OnboardingResult> {
    const stepsCompleted: string[] = [];

    // Step 1 — Register Tenant
    const tenantId = `tenant-${Date.now().toString(36)}`;
    let tenant: TenantRecord = {
      id: tenantId,
      name: req.companyName,
      domain: req.domainName || `${req.companyName.toLowerCase().replace(/[^a-z0-0]/g, '')}.autonomousceo.ai`,
      customDomain: req.customDomain,
      customDomainVerified: false,
      sslIssued: false,
      deploymentModel: req.deploymentModel || 'shared',
      status: 'provisioning',
      organizationId: `org-${tenantId}`,
      workspaceIds: [],
      ssoProvider: req.ssoProvider,
      ssoConfigured: false,
      aiEngineBootstrapped: false,
      knowledgeGraphBootstrapped: false,
      assignedRoles: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    onboardingDb.saveTenant(tenant);
    stepsCompleted.push('Account Registration Completed');

    // Step 2 — Organization Creation
    organizationBootstrap.bootstrapOrg(tenant.organizationId, req.companyName);
    stepsCompleted.push('Organization Created');

    // Step 3 — Workspace Provisioning
    const ws = workspaceProvisioner.provisionWorkspace(tenantId, `${req.companyName} Primary Workspace`, req.region || 'asia-southeast1');
    tenant.workspaceIds.push(ws.id);
    stepsCompleted.push('Workspace Provisioned');

    // Step 4 — Company & Data Bootstrap
    companyBootstrap.bootstrapCompany(tenantId, req.companyName);
    stepsCompleted.push('Company Bootstrap Completed');

    // Step 5 — Knowledge Graph & Company Brain
    knowledgeBootstrap.bootstrapKnowledge(tenantId);
    tenant.knowledgeGraphBootstrapped = true;
    stepsCompleted.push('Knowledge Graph & Brain Bootstrapped');

    // Step 6 — Workflow Engine Bootstrap
    workflowBootstrap.bootstrapWorkflows(tenantId);
    stepsCompleted.push('Workflows Bootstrapped');

    // Step 7 — Executive AI Bootstrap & Role Assignment
    const roles = agentBootstrap.bootstrapExecutiveAgents(tenantId);
    tenant.assignedRoles = roles;
    tenant.aiEngineBootstrapped = true;
    stepsCompleted.push('14 Executive AI Agents Bootstrapped & Assigned');

    // Step 8 — SSO Configuration
    if (req.ssoProvider) {
      ssoIntegrationEngine.configureSso(tenantId, req.ssoProvider);
      tenant.ssoConfigured = true;
      stepsCompleted.push(`SSO (${req.ssoProvider.toUpperCase()}) Configured`);
    }

    // Step 9 — Custom Domain & SSL Automation
    if (req.customDomain) {
      customDomainEngine.verifyDomain(tenantId, req.customDomain);
      tenant.customDomainVerified = true;
      sslEngine.issueCertificate(tenantId, req.customDomain);
      tenant.sslIssued = true;
      stepsCompleted.push('Custom Domain & SSL Auto-Provisioned');
    }

    // Step 10 — Activate Tenant
    tenant.status = 'active';
    tenant.updatedAt = new Date().toISOString();
    onboardingDb.saveTenant(tenant);
    onboardingDb.logAudit(tenantId, 'ONBOARDING_COMPLETED', `Tenant ${req.companyName} fully onboarded.`, 'OnboardingEngine');

    // Step 11 — Tenant Certification
    const cert = tenantCertification.certifyTenant(tenantId);

    return {
      tenant,
      stepsCompleted,
      certification: cert,
      status: cert.overallResult === 'PASS' ? 'SUCCESS' : 'FAILED'
    };
  }
}

export const onboardingEngine = new OnboardingEngine();
