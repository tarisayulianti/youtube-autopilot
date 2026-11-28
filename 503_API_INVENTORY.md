# API Inventory Report (503)

The Autonomous CEO Platform exposes a comprehensive REST API structure registered inside `server.ts` to coordinate full-stack communications across various enterprise subsystems. All API responses adhere to strict Enterprise JSON contracts:
```json
{
  "success": boolean,
  "data": object | array | null,
  "error": object | null
}
```

---

## Complete API Route Registry

| API Base Path | Primary HTTP Methods | Input Parameters / Body Schema | Handler File Location / Module |
| :--- | :--- | :--- | :--- |
| `/api/youtube` | `GET`, `POST` | `channelId`, `metadata` | `/server/modules/youtube/routes.ts` |
| `/api/publishing/queue` | `GET`, `POST`, `DELETE` | `queueId`, `status`, `payload` | `/server/modules/youtube/queue-routes.ts` |
| `/api/publishing/worker` | `GET`, `POST` | `action` (start, stop, status) | `/server/modules/youtube/worker-routes.ts` |
| `/api/publishing/publisher` | `GET` | None (Worker health query) | `/server/modules/youtube/publisher-routes.ts` |
| `/api/publishing` | `GET`, `POST`, `PUT` | `scheduledTime`, `videoData` | `/server/modules/youtube/scheduler-routes.ts` |
| `/api/brain` | `GET`, `POST` | `weightMatrix`, `nodes` | `/server/modules/learning-brain/routes.ts` |
| `/api/channel-twin` | `GET`, `POST` | `promptText`, `voiceId` | `/server/modules/channel-twin/routes.ts` |
| `/api/ceo-readiness` | `GET`, `POST` | None (Triggers readiness sweep) | `/server/modules/ceo-readiness/routes.ts` |
| `/api/execution` | `GET`, `POST` | `executionId`, `commands` | `/server/modules/execution-engine/routes.ts` |
| `/api/certification` | `GET`, `POST` | `signature`, `hashes` | `/server/modules/ceo-certification/routes.ts` |
| `/api/reality` | `GET`, `POST` | `driftMetrics`, `tolerances` | `/server/modules/reality-validation/routes.ts` |
| `/api/causal` | `GET`, `POST` | `dependencyGraph`, `weights` | `/server/modules/causal-intelligence/routes.ts` |
| `/api/planner` | `GET`, `POST` | `milestones`, `objectives` | `/server/modules/autonomous-planner/routes.ts` |
| `/api/goals` | `GET`, `POST` | `rewardVectors`, `objectives` | `/server/modules/goal-discovery/routes.ts` |
| `/api/optimization` | `GET`, `POST` | `candidatePool`, `metrics` | `/server/modules/optimization/routes.ts` |
| `/api/graph` | `GET`, `POST`, `DELETE` | `nodeId`, `edgeId`, `queries` | `/server/modules/knowledge-graph/routes.ts` |
| `/api/research` | `GET`, `POST` | `searchQuery`, `results` | `/server/modules/research/routes.ts` |
| `/api/executive` | `GET`, `POST` | `resolutionId`, `votes` | `/server/modules/executive-council/routes.ts` |
| `/api/doctrine` | `GET`, `POST` | `limits`, `enforcements` | `/server/modules/strategic-intelligence/doctrine-routes.ts` |
| `/api/policy` | `GET`, `POST` | `policyId`, `rules` | `/server/modules/strategic-intelligence/policy-routes.ts` |
| `/api/portfolio` | `GET`, `POST` | `initiatives`, `milestones` | `/server/modules/strategic-intelligence/portfolio-routes.ts` |
| `/api/system-audit` | `GET` | None (Audit synchronization sweep) | `/server/modules/system-audit/routes.ts` |
| `/api/memory` | `GET`, `POST` | `vectorId`, `bufferContext` | `/server/modules/executive-memory/routes.ts` |
| `/api/experiments` | `GET`, `POST` | `experimentId`, `variants` | `/server/modules/autonomous-experimentation/routes.ts` |
| `/api/evolution` | `GET`, `POST` | `generationId`, `fitness` | `/server/modules/evolution/routes.ts` |
| `/api/company-brain` | `GET`, `POST` | `stateBuffer`, `syncKey` | `/server/modules/company-brain/routes.ts` |
| `/api/saas` | `GET`, `POST` | `organizationId`, `workspaceId` | `/server/modules/saas/routes.ts` |
| `/api/tenants` | `GET`, `POST` | `tenantId`, `status` | `/server/modules/saas/tenant-routes.ts` |
| `/api/saas/organizations`| `GET`, `POST` | `orgDetails` | `/server/modules/saas/org-routes.ts` |
| `/api/saas/workspaces` | `GET`, `POST` | `workspaceDetails` | `/server/modules/saas/workspace-routes.ts` |
| `/api/quota` | `GET`, `POST` | `quotaLimits`, `usage` | `/server/modules/saas/quota-routes.ts` |
| `/api/usage` | `GET` | None (Standard billing audit checks)| `/server/modules/saas/usage-routes.ts` |
| `/api/audit` | `GET` | None (SaaS-level logs audit checks) | `/server/modules/saas/audit-routes.ts` |
| `/api/billing` | `GET`, `POST` | `pricingPlans`, `billingDetails` | `/server/modules/billing/routes.ts` |
| `/api/subscriptions` | `GET`, `POST`, `PUT` | `subId`, `status` | `/server/modules/billing/subscription-routes.ts` |
| `/api/plans` | `GET`, `POST` | `planDetails` | `/server/modules/billing/plans-routes.ts` |
| `/api/licenses` | `GET`, `POST` | `licenseKey`, `seats` | `/server/modules/billing/licenses-routes.ts` |
| `/api/invoices` | `GET` | None (Retrieve invoices list) | `/server/modules/billing/invoice-routes.ts` |
| `/api/payments` | `POST` | `paymentMethod`, `amount` | `/server/modules/billing/payment-routes.ts` |
| `/api/billing/usage` | `GET`, `POST` | `billingUsageMetric` | `/server/modules/billing/usage-routes.ts` |
| `/api/billing/quota` | `GET`, `POST` | `billingQuotaLimit` | `/server/modules/billing/quota-routes.ts` |
| `/api/customer` | `GET`, `POST` | `profile`, `supportId` | `/server/modules/customer-portal/routes.ts` |
| `/api/admin` | `GET`, `POST` | `announcements`, `auditKeys` | `/server/modules/admin-platform/routes.ts` |
| `/api/platform` | `GET`, `POST` | `apiKeyDetails`, `endpoints` | `/server/modules/api-platform/routes.ts` |
| `/api/cloud` | `GET`, `POST` | `buildId`, `region` | `/server/modules/cloud-platform/routes.ts` |
| `/api/onboarding` | `GET`, `POST` | `stepId`, `details` | `/server/modules/tenant-onboarding/routes.ts` |
| `/api/tenant` | `GET`, `POST` | `tenantProfile` | `/server/modules/tenant-onboarding/tenant-routes.ts` |
| `/api/identity` | `GET`, `POST` | `samlConfigs`, `oidcConfigs` | `/server/modules/identity/routes.ts` |
| `/api/operations-center`| `GET` | None (SLA monitor logs check) | `/server/modules/operations-center/routes.ts` |
| `/api/certification` | `GET` | None (Certification validation reports)| `/server/modules/production-certification/routes.ts`|
| **`/api/release`** | `GET`, `POST` | None (Validates and returns scores) | `/server/modules/release/release-routes.ts` |
| `/api/revenue-audit` | `GET` | None (Revenue Readiness Scores check)| `/server/modules/revenue-readiness-audit/routes.ts`|
| `/api/revenue` | `GET`, `POST` | `budgetDetails`, `allocations` | `/server/modules/revenue-intelligence/routes.ts` |
| `/api/self-optimization`| `GET`, `POST` | `blueprintId`, `rules` | `/server/modules/self-optimization/routes.ts` |
| `/api/connectors/google`| `GET`, `POST` | `oauthToken`, `scopes` | `/server/connectors/google/routes.ts` |
| `/api/telemetry` | `POST` | `metricsPayload`, `latency` | `/server/core/observability/telemetry-router.ts` |
| `/api/state` | `GET`, `POST` | `stateSnapshot` | `/server/core/runtime/state-router.ts` |
| `/api/history` | `GET` | `timeframe` | `/server/modules/executive/history-routes.ts` |
| `/api/reliability` | `GET` | None (Fault-tolerance pings tracker)| `/server/modules/youtube/reliability-routes.ts` |
| `/api/reconciliation` | `GET` | None (Cross-source audit records check) | `/server/modules/youtube/reconciliation-routes.ts` |
| `/api/executive-memory`| `GET` | `vectorId` | `/server/modules/memory/routes.ts` |
| `/api/autonomous-ceo` | `GET`, `POST` | None (Triggers status update) | `/server/modules/operations/routes.ts` |
| `/api/content-factory` | `GET`, `POST` | `scriptDetails` | `/server/modules/content-factory/routes.ts` |
| `/api/decision` | `GET`, `POST` | `decisionId`, `voters` | `/server/modules/decision-engine/routes.ts` |
| `/api/self-learning` | `GET`, `POST` | `errorModels`, `feedback` | `/server/modules/self-learning/routes.ts` |
| `/api/strategy` | `GET`, `POST` | `strategicDirection` | `/server/modules/strategic-intelligence/routes.ts` |
| `/api/business` | `GET`, `POST` | `revenueCharts` | `/server/modules/business-intelligence/routes.ts` |
| `/api/media-assets` | `GET`, `POST` | `assetsPayload` | `/server/modules/media-assets/routes.ts` |
| `/api/render-engine` | `GET`, `POST` | `renderJobPayload` | `/server/modules/render-engine/routes.ts` |
| `/api/observability` | `GET` | None (Performance graphs check) | `/server/core/observability/observability-router.ts` |
| `/api/security` | `GET` | None (Active IP Blocks list check) | `/server/core/security/security-router.ts` |
| `/api/operations` | `GET` | None (Background task statuses check) | `/server/modules/operations/operations-routes.ts` |
| `/api/workspaces` | `GET`, `POST` | `activeWorkspaceId` | `/server/modules/workspaces/workspace-routes.ts` |
| `/api/channels` | `GET`, `POST` | `activeChannelId` | `/server/modules/channels/channel-routes.ts` |
| `/api/organization` | `GET`, `POST` | `organizationId` | `/server/modules/collaboration/organization-routes.ts` |
| `/api/workflows` | `GET`, `POST` | `workflowId` | `/server/modules/workflow/workflow-routes.ts` |
| `/api/agents` | `GET`, `POST` | `agentId` | `/server/modules/agent-orchestrator/routes.ts` |
| `/api/planning` | `GET`, `POST` | `planId` | `/server/modules/planning/routes.ts` |
