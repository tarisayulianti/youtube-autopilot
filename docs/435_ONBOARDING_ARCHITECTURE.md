# 435 — Master Tenant Onboarding Platform Architecture

## Architecture Overview
The Enterprise Tenant Onboarding & Lifecycle Provisioning Platform (`/server/modules/tenant-onboarding/`) automates the zero-touch registration, provisioning, and bootstrapping of SaaS customers.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    Enterprise Onboarding Wizard & REST API                  │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                  Onboarding Orchestrator (`onboarding-engine.ts`)            │
├───────────────────┬───────────────────┬───────────────────┬─────────────────┤
│ Organization      │ Workspace         │ Company           │ Knowledge Graph │
│ Bootstrap         │ Provisioner       │ Operating System  │ & Company Brain │
├───────────────────┼───────────────────┼───────────────────┼─────────────────┤
│ 14 AI Executive   │ Enterprise SSO    │ Custom Domain     │ TLS/SSL Cert    │
│ Agents            │ (SAML/OIDC/Entra) │ CNAME & TXT       │ Auto-Issuance   │
└─────────┬─────────┴─────────┬─────────┴─────────┬─────────┴────────┬────────┘
          │                   │                   │                  │
┌─────────▼───────────────────▼───────────────────▼──────────────────▼────────┐
│                   Strict Multi-Tenant Isolation Auditor                     │
│  • Workspace  • Knowledge  • Memory  • API Keys  • AI Brain  • Backups      │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                    Production Provisioning Certification                    │
│   • Provisioning Score  • Isolation Score  • Overall PASS / FAIL Result     │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Subsystem Matrix
- **`onboarding-db.ts`**: Persistent store for tenants, workspaces, and audit logs.
- **`onboarding-engine.ts`**: Master workflow orchestrator driving 11-step onboarding pipeline.
- **`provisioning-engine.ts`**: Infrastructure allocator (DB, Redis, S3 bucket, AI Memory Context).
- **`workspace-provisioner.ts`**: Multi-workspace creator and regional assigner.
- **`organization-bootstrap.ts`**: Governance & hierarchy builder.
- **`company-bootstrap.ts`**: Operating metrics, OKRs, and financial ledger bootstrapper.
- **`knowledge-bootstrap.ts`**: Knowledge Graph & Company Brain graph builder.
- **`workflow-bootstrap.ts`**: Automated workflow trigger installer.
- **`agent-bootstrap.ts`**: 14 Autonomous AI Executive Agents assigner (CEO, COO, CTO, etc.).
- **`role-assignment-engine.ts`**: Role RBAC/ABAC granter.
- **`tenant-lifecycle.ts`**: Suspend, Resume, Clone, Recover, Transfer machine.
- **`tenant-migration.ts`**: Cross-region migration engine.
- **`tenant-validator.ts`**: Strict 17-point isolation verification auditor.
- **`tenant-audit.ts`**: Immutable audit logger.
- **`tenant-certification.ts`**: Production readiness certification evaluator.
- **`sso-integration-engine.ts`**: Microsoft Entra, Google, Okta, Ping, SAML driver.
- **`custom-domain-engine.ts`**: CNAME & DNS validator.
- **`ssl-engine.ts`**: Automated Let's Encrypt TLS cert requester.
- **`data-seeding-engine.ts`**: Template & demo data seeder.
- **`onboarding-runtime.ts`**: Non-blocking background health daemon.
- **`onboarding-health.ts`**: System diagnostics report.
- **`onboarding-routes.ts`**: Express endpoints mounted under `/api/onboarding/*` & `/api/tenant/*`.
