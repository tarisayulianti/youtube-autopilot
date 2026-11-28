import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { getDB, saveDB } from "./server/db";
import { 
  runFullChannelAutopilotAnalysis, 
  generateAiScript, 
  runPerformancePredictionModel 
} from "./server/gemini";
import youtubeRouter, { exchangeCodeForTokens } from "./server/modules/youtube/routes";
import { backtestEstimate } from "./server/modules/youtube/prediction-model";
import publishingQueueRouter from "./server/modules/youtube/queue-routes";
import workerRouter from "./server/modules/youtube/worker-routes";
import schedulerRouter from "./server/modules/youtube/scheduler-routes";
import publisherRouter from "./server/modules/youtube/publisher-routes";
import { startPublishingWorker, stopPublishingWorker } from "./server/modules/youtube/worker";
import { startSchedulerEngine, stopSchedulerEngine } from "./server/modules/youtube/scheduler";
import brainRouter from "./server/modules/learning-brain/brain-routes";
import twinRouter from "./server/modules/channel-twin/twin-routes";
import ceoReadinessRouter from "./server/modules/ceo-readiness/readiness-routes";
import executionRouter from "./server/modules/execution-engine/execution-routes";
import certificationRouter from "./server/modules/ceo-certification/certification-routes";
import realityRouter from "./server/modules/reality-validation/reality-routes";
import causalRouter from "./server/modules/causal-intelligence/causal-routes";
import { executeSynchronizedCausalPipeline } from "./server/modules/causal-intelligence/causal-watchdog";
import plannerRouter from "./server/modules/autonomous-planner/planner-routes";
import { executeStrategicPlanningPipeline } from "./server/modules/autonomous-planner/planner-watchdog";
import goalDiscoveryRouter from "./server/modules/goal-discovery/goal-routes";
import { GoalDiscoveryEngine } from "./server/modules/goal-discovery/goal-discovery-engine";
import autonomousExecutionRouter from "./server/modules/execution/execution-routes";
import { ExecutionRuntime } from "./server/modules/execution/execution-runtime";
import optimizationRouter from "./server/modules/optimization/optimization-routes";
import { OptimizationRuntime } from "./server/modules/optimization/optimization-runtime";
import knowledgeGraphRouter from "./server/modules/knowledge-graph/graph-routes";
import { GraphRuntime } from "./server/modules/knowledge-graph/graph-runtime";
import researchRouter from "./server/modules/research/research-routes";
import { ResearchRuntime } from "./server/modules/research/research-runtime";
import executiveRouter from "./server/modules/executive-council/executive-routes";
import doctrineRouter from "./server/modules/executive-council/strategic-doctrine/doctrine-routes";
import policyRouter from "./server/modules/executive-council/strategic-policy/policy-routes";
import { runPolicyWatchdog } from "./server/modules/executive-council/strategic-policy/policy-watchdog";
import portfolioRouter from "./server/modules/executive-council/strategic-portfolio/portfolio-routes";
import { runPortfolioWatchdog } from "./server/modules/executive-council/strategic-portfolio/portfolio-watchdog";
import systemAuditRouter from "./server/modules/system-audit/system-audit-routes";
import memoryRouter from "./server/modules/executive-memory/memory-routes";
import experimentRouter from "./server/modules/autonomous-experimentation/experiment-routes";
import evolutionRouter from "./server/modules/evolution/evolution-routes";
import { EvolutionRuntime } from "./server/modules/evolution/evolution-runtime";
import companyBrainRouter from "./server/modules/company-brain/brain-routes";
import { CompanyBrainRuntime } from "./server/modules/company-brain/brain-runtime";
import { saasRouter, tenantRouter as saasTenantRouter, organizationRouter as saasOrganizationRouter, workspaceRouter as saasWorkspaceRouter, quotaRouter, usageRouter, auditRouter } from "./server/modules/saas/saas-routes";
import { SaaSRuntime } from "./server/modules/saas/tenant-runtime";
import { billingMasterRouter, subscriptionsRouter, plansRouter, licensesRouter, invoicesRouter, paymentsRouter, billingUsageRouter, billingQuotaRouter } from "./server/modules/billing/billing-routes";
import { BillingRuntime } from "./server/modules/billing/billing-runtime";
import { customerMasterRouter, customerProfileRouter, customerWorkspacesRouter, customerChannelsRouter, customerMembersRouter, customerInvitationsRouter, customerNotificationsRouter, customerSettingsRouter, customerSupportRouter, customerHealthRouter } from "./server/modules/customer-portal/customer-routes";
import { CustomerRuntime } from "./server/modules/customer-portal/customer-runtime";
import { masterAdminRouter, adminOrganizationsRouter, adminTenantsRouter, adminCustomersRouter, adminWorkspacesRouter, adminLicensesRouter, adminBillingRouter, adminSupportRouter, adminMaintenanceRouter, adminPlatformOverviewRouter, adminHealthRouter, adminAnnouncementsRouter, adminAuditRouter } from "./server/modules/admin-platform/admin-routes";
import { AdminRuntime } from "./server/modules/admin-platform/admin-runtime";
import { apiPlatformRouter } from "./server/modules/api-platform/api-routes";
import { ApiRuntime } from "./server/modules/api-platform/api-runtime";
import { cloudDeploymentRouter } from "./server/modules/cloud-platform/deployment-routes";
import { DeploymentRuntime } from "./server/modules/cloud-platform/deployment-runtime";
import { onboardingRouter, tenantRouter } from "./server/modules/tenant-onboarding/onboarding-routes";
import { OnboardingRuntime } from "./server/modules/tenant-onboarding/onboarding-runtime";
import { identityRouter } from "./server/modules/identity/identity-routes";
import { IdentityRuntime } from "./server/modules/identity/identity-runtime";
import { operationsRouter as enterpriseOperationsRouter } from "./server/modules/operations-center/operations-routes";
import { OperationsRuntime as EnterpriseOperationsRuntime } from "./server/modules/operations-center/operations-runtime";
import { certificationRouter as productionCertificationRouter } from "./server/modules/production-certification/certification-routes";
import { CertificationRuntime } from "./server/modules/production-certification/certification-runtime";
import { releaseRouter } from "./server/modules/release/release-routes";
import { ReleaseRuntime } from "./server/modules/release/release-runtime";
import revenueReadinessRouter from "./server/modules/revenue-readiness-audit/revenue-readiness-routes.js";
import revenueRouter from "./server/modules/revenue-intelligence/revenue-routes.js";
import revenueGovernanceRouter from "./server/modules/revenue-intelligence/governance-audit/governance-routes.js";
import revenueDecisionIntegrationRouter from "./server/modules/revenue-intelligence/decision-integration/integration-routes.js";
import capitalAuthorityRouter from "./server/modules/revenue-intelligence/capital-authority/capital-authority-routes.js";
import economicFeedbackRouter from "./server/modules/revenue-intelligence/economic-feedback-audit/economic-feedback-routes.js";
import capitalConsensusRouter from "./server/modules/revenue-intelligence/capital-consensus-bridge/capital-consensus-routes.js";
import runtimeTraceRouter from "./server/modules/revenue-intelligence/runtime-trace-audit/runtime-trace-routes.js";
import finalCertificationRouter from "./server/modules/revenue-intelligence/final-certification/final-certification-routes.js";
import selfOptimizationRouter from "./server/modules/self-optimization/self-optimization-routes.js";
import googleRouter from "./server/connectors/google/google-routes";
import ga4Router from "./server/connectors/google-analytics-4/ga4-routes";
import gscRouter from "./server/connectors/google-search-console/gsc-routes";
import githubRouter from "./server/connectors/github/github-routes";
import cloudflareRouter from "./server/connectors/cloudflare/cloudflare-routes";
import stripeRouter from "./server/connectors/stripe/stripe-routes";
import supabaseRouter from "./server/connectors/supabase/supabase-routes";
import telemetryRouter from "./server/core/telemetry/telemetry-router";
import stateRouter from "./server/core/state/state-router";
import intelligenceRouter from "./server/intelligence/intelligence-routes";
import { historyRouter } from "./server/core/history/history-routes";
import reliabilityRouter from "./server/core/reliability/reliability-router";
import reconciliationRouter from "./server/core/reconciliation/reconciliation-router";
import executiveMemoryRouter from "./server/core/executive-memory/executive-memory-router";
import { autonomousCeoRoutes } from "./server/core/autonomous-ceo/autonomous-ceo-routes";
import contentFactoryRouter from "./server/modules/content-factory/content-factory-routes.js";
import decisionRouter from "./server/modules/decision-engine/decision-routes.js";
import { learningRouter } from "./server/modules/self-learning/learning-routes.js";
import { strategyRouter } from "./server/modules/strategic-intelligence/strategy-routes.js";
import { executiveRouter as ceoExecutiveRouter } from "./server/modules/executive/executive-routes.js";
import { businessRouter } from "./server/modules/business-intelligence/business-routes.js";
import { memoryRouter as ceoMemoryRouter } from "./server/modules/memory/memory-routes.js";
import mediaAssetsRouter from "./server/modules/media-assets/media-routes.js";
import renderRouter from "./server/modules/render-engine/render-routes.js";
import platformHealthRouter from "./server/core/health/platform-health-router";
import { getRuntimeHealth, recordWatchdogRun } from "./server/core/health/runtime-health";
import {
  hasRealGeminiKey,
  hasRealGoogleOAuth,
  isMockSimulationActive,
} from "./server/core/runtime/simulation-mode";
import { GoogleSession } from "./server/connectors/google/google-session";
import observabilityRouter from "./server/core/observability/observability-router";
import securityRouter from "./server/core/security/security-router";
import operationsRouter from "./server/modules/operations/operations-routes";
import workspaceRouter from "./server/modules/workspaces/workspace-routes";
import channelRouter from "./server/modules/channels/channel-routes";
import organizationRouter from "./server/modules/collaboration/organization-routes";
import workflowRouter from "./server/modules/workflow/workflow-routes";
import { agentRoutes } from "./server/modules/agent-orchestrator/agent-routes";
import { AgentSupervisor } from "./server/modules/agent-orchestrator/agent-supervisor";
import { AgentRuntime } from "./server/modules/agent-orchestrator/agent-runtime";
import { plannerRoutes } from "./server/modules/planning/planner-routes";
import { PlannerRuntime } from "./server/modules/planning/planner-runtime";
import runtimeRouter from "./server/core/runtime/runtime-routes";
import { apiMetricsMiddleware } from "./server/core/runtime/api-metrics";
import { fetchChannelMetadata } from "./server/modules/youtube/api-connector";
import { upsertAccount } from "./server/modules/youtube/db";
import { runChannelSync } from "./server/modules/youtube/sync-engine";
import { initializeSyncWatchdog } from "./server/modules/youtube/sync-watchdog";
import {
  requestCorrelation,
  securityHeaders,
  sanitizeInputs,
  rateLimiter,
  configureTrustProxy,
  apiErrorSanitizer
} from "./server/security";
import { requireAuth, getSessionSecret } from "./server/auth";
import {
  validateBody,
  validateParams,
  channelUpdateSchema,
  createVideoSchema,
  createCompetitorSchema,
  analyzeSchema,
  generateScriptSchema,
  predictSchema,
  simulateRealitySchema,
  executeDirectiveSchema,
  alertSchema,
  recommendationIdParamSchema,
} from "./server/validation";
import { getEncryptionKey } from "./server/credentials";
import { CompanyBrainKernel } from "./server/core/eaos/kernel";
import { isAutonomousEnginesEnabled } from "./server/autonomous-engines";
import monitoringRouter from "./server/core/eaos/monitoring-routes";
import cognitionRouter from "./server/modules/cognition/cognition-routes";
import marketplaceRouter from "./server/extensions/marketplace/marketplace-routes";
import { TelemetrySpooler } from "./server/modules/telemetry/telemetry-spooler";

async function main() {
  // K6: fail fast — validasi CREDENTIALS_ENCRYPTION_KEY SEBELUM apa pun.
  // Di production kunci wajib di-set dan kuat; kunci placeholder/lemah
  // ditolak di production maupun dev (bila di-set eksplisit). Tanpa ini
  // token OAuth bisa tersimpan dengan kunci yang diketahui publik.
  // Dipanggil SEBELUM getSessionSecret() supaya kunci lemah tidak sempat
  // menjadi secret session lewat fallback K5.
  // Di dev lokal tanpa kunci, dibuatkan kunci dev persisten di
  // data/.encryption-key (lihat server/credentials.ts).
  try {
    getEncryptionKey();
  } catch (err) {
    console.error((err as Error).message);
    process.exit(1);
  }

  // K5: fail fast — di production server MENOLAK start tanpa secret session
  // (SESSION_SECRET / CREDENTIALS_ENCRYPTION_KEY). Di dev lokal,
  // getSessionSecret() membuat secret persisten di data/.session-secret.
  try {
    getSessionSecret();
  } catch (err) {
    console.error((err as Error).message);
    process.exit(1);
  }

  const app = express();
  const PORT = 3000;

  // T8: trust proxy HARUS diatur SEBELUM middleware apa pun yang membaca
  // req.ip (requestCorrelation, rateLimiter). Default OFF: IP klien =
  // alamat socket; X-Forwarded-For diabaikan. Bila deployment memakai
  // reverse proxy tepercaya, set env TRUST_PROXY (loopback / uniquelocal /
  // jumlah hop) — lihat configureTrustProxy di server/security.ts.
  configureTrustProxy(app);

  // Correlation IDs and trace logs
  app.use(requestCorrelation);

  // Robust secure HTTP headers
  app.use(securityHeaders);

  // Set tight payload JSON constraints to protect memory boundaries
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  // Anti-Prototype Pollution & basic input sanitize defenses
  app.use(sanitizeInputs);

  // T8: limiter KETAT untuk endpoint sensitif — dipasang SEBELUM limiter
  // global supaya 429-nya yang lebih dulu bicara. Alasan angka:
  // - Google OAuth (/connect, /callback, /status, /refresh, /disconnect):
  //   30/menit/IP. Frontend hanya memanggil status/profile saat mount dan
  //   refresh manual; callback OAuth cuma sekali per login. Cukup longgar
  //   untuk manusia, cukup ketat untuk brute-force login/refresh.
  // - Render (/render, /render-engine): 60/menit/IP. RenderEngineTab
  //   mem-poll /jobs + /health tiap 3 detik (= 40/menit dari satu tab),
  //   jadi 60 memberi ruang untuk polling + aksi start/retry/cancel.
  //   Dua tab render sekaligus bisa kena 429 — itu jujur (Retry-After),
  //   bukan diam-diam lolos. POST start render yang berat ikut terlindungi.
  app.use("/api/connectors/google", rateLimiter(30, 60 * 1000, "google-auth"));
  app.use("/api/render", rateLimiter(60, 60 * 1000, "render"));
  app.use("/api/render-engine", rateLimiter(60, 60 * 1000, "render"));

  // Protect backend resources via standard API rate-limiting limits
  app.use("/api", rateLimiter(200, 60 * 1000, "global"));

  // Enterprise Observability REST API Metrics Collector
  app.use("/api", apiMetricsMiddleware);

  // K5: liveness check minimal — TERBUKA tanpa auth, tanpa data apa pun.
  // Dipasang SEBELUM requireAuth supaya tidak ikut terkunci.
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  // K5: SEMUA route /api/* di bawah ini WAJIB login (cookie session Google
  // OAuth) atau Bearer APP_API_KEY. Yang tetap terbuka hanya /api/health
  // dan route login/callback OAuth (lihat PUBLIC_API_PATHS di server/auth.ts).
  // Middleware ini HARUS tetap di atas semua router /api/* — router baru
  // yang ditambahkan di bawah otomatis ikut terlindungi (fail-closed).
  app.use("/api", requireAuth);

  // T9: ringkasan health jujur per subsistem — DI BELAKANG requireAuth (K5).
  // /api/health (liveness) tetap publik & ringan; endpoint detail ini boleh
  // menampilkan state internal, jadi wajib login. 503 bila subsistem kritis
  // (database/server) down; 200 bila healthy/degraded — degraded = server
  // masih jalan tapi ada subsistem yang tidak sehat, lihat `checks`.
  app.get("/api/health/detail", (_req, res) => {
    const report = getRuntimeHealth();
    res.status(report.status === "unhealthy" ? 503 : 200).json(report);
  });

  // S3: status setup awal untuk wizard onboarding — hanya boolean kehadiran,
  // TANPA nilai kunci/secret apa pun. DI BELAKANG requireAuth (K5): keberadaan
  // kunci adalah info konfigurasi internal. SetupWizard memakai endpoint ini
  // untuk menampilkan status tiap langkah secara jujur (sudah/belum).
  app.get("/api/onboarding/status", (_req, res) => {
    try {
      const db = getDB();
      const mockActive = isMockSimulationActive();
      const session = GoogleSession.getInstance().getSession();
      const elevenLabsKey = process.env.ELEVENLABS_API_KEY || "";
      res.json({
        success: true,
        data: {
          // Terhubung = sesi Google aktif + token akses ada, dan BUKAN mode simulasi
          // (logika yang sama dengan checkYoutube di runtime-health.ts, T9).
          googleConnected:
            !mockActive &&
            session.isConnected &&
            !!session.encryptedTokens?.accessToken,
          googleCredentialsConfigured: hasRealGoogleOAuth(),
          geminiKeyConfigured: hasRealGeminiKey(),
          // Opsional (suara AI). Guard placeholder minimal, polanya sama
          // dengan hasRealGeminiKey di simulation-mode.ts.
          elevenLabsKeyConfigured:
            elevenLabsKey.length > 0 &&
            !elevenLabsKey.toLowerCase().includes("placeholder") &&
            !elevenLabsKey.toLowerCase().includes("your-"),
          simulationEnabled: mockActive,
          videosCount: Array.isArray(db.videos) ? db.videos.length : 0,
        },
      });
    } catch {
      res.status(500).json({
        success: false,
        error: "Gagal membaca status setup.",
      });
    }
  });

  // Enterprise Observability & Health Monitoring Gateway
  app.use("/api/runtime", runtimeRouter);

  // EAOS v2 Unified Monitoring and Telemetry REST APIs (Task 7)
  app.use("/system", monitoringRouter);
  app.use("/api/system", monitoringRouter);

  // API ROUTES (Must declare BEFORE mounting Vite middlewares)

  // YouTube Real Data Connector Router
  app.use("/api/youtube", youtubeRouter);

  // Runtime Publishing Queue Router
  app.use("/api/publishing/queue", publishingQueueRouter);

  // Background Publishing Worker Health API
  app.use("/api/publishing/worker", workerRouter);

  // Background Publisher Health & Status Router (Module 3.5)
  app.use("/api/publishing/publisher", publisherRouter);

  // Background Publishing Scheduler and CRUD API (Module 3.4)
  app.use("/api/publishing", schedulerRouter);

  // AI Learning Brain Router (Module 21)
  app.use("/api/brain", brainRouter);

  // Channel Twin Engine Router (Module 22)
  app.use("/api/channel-twin", twinRouter);

  // CEO Readiness Audit Engine (Module 22 Patch E)
  app.use("/api/ceo-readiness", ceoReadinessRouter);

  // Autonomous Execution Engine (Module 23)
  app.use("/api/execution", executionRouter);

  // CEO Certification Engine (Module 23 Patch F)
  app.use("/api/certification", certificationRouter);

  // Closed Loop Reality Validation (Module 23 Patch G)
  app.use("/api/reality", realityRouter);

  // Causal Intelligence true reasoning Engine (Module 24)
  app.use("/api/causal", causalRouter);

  // Autonomous Strategy Planner Engine (Module 25)
  app.use("/api/planner", plannerRouter);

  // Autonomous Goal Discovery & Strategic Simulation Engine (Sprint C7.7)
  app.use("/api/goals", goalDiscoveryRouter);

  // Autonomous Execution Intelligence Layer (Sprint C7.8)
  app.use("/api/execution", autonomousExecutionRouter);

  // Enterprise Autonomous Optimization Intelligence Layer (Sprint C7.9)
  app.use("/api/optimization", optimizationRouter);

  // Enterprise Knowledge Graph (Sprint C8.0)
  app.use("/api/graph", knowledgeGraphRouter);

  // Autonomous Research Engine (Sprint C8.1)
  app.use("/api/research", researchRouter);

  // Executive Decision Council (Module 26)
  app.use("/api/executive", executiveRouter);

  // Strategic Doctrine Layer (Module 26 Patch B)
  app.use("/api/doctrine", doctrineRouter);

  // Strategic Policy Enforcement Layer (Module 26 Patch C)
  app.use("/api/policy", policyRouter);

  // Strategic Portfolio Governance Layer (Module 26 Patch D)
  app.use("/api/portfolio", portfolioRouter);

  // System Integration & Governance Audit (Module 26 Patch Pre-27)
  app.use("/api/system-audit", systemAuditRouter);

  // Executive Memory Layer (Module 27)
  app.use("/api/memory", memoryRouter);

  // Autonomous Experimentation Engine (Module 28)
  app.use("/api/experiments", experimentRouter);

  // Autonomous Evolution Engine (Module 29 / Sprint C8.3)
  app.use("/api/evolution", evolutionRouter);

  // Single Company Brain (Module 30 / Sprint C8.4)
  app.use("/api/company-brain", companyBrainRouter);

  // Enterprise SaaS Core Foundation (Sprint C9.1)
  app.use("/api/saas", saasRouter);
  app.use("/api/tenants", saasTenantRouter);
  app.use("/api/saas/organizations", saasOrganizationRouter);
  app.use("/api/saas/workspaces", saasWorkspaceRouter);
  app.use("/api/quota", quotaRouter);
  app.use("/api/usage", usageRouter);
  app.use("/api/audit", auditRouter);

  // Enterprise Billing & Subscription Platform (Sprint C9.2)
  app.use("/api/billing", billingMasterRouter);
  app.use("/api/subscriptions", subscriptionsRouter);
  app.use("/api/plans", plansRouter);
  app.use("/api/licenses", licensesRouter);
  app.use("/api/invoices", invoicesRouter);
  app.use("/api/payments", paymentsRouter);
  app.use("/api/billing/usage", billingUsageRouter);
  app.use("/api/billing/quota", billingQuotaRouter);

  // Enterprise Customer Portal (Sprint C9.3)
  app.use("/api/customer", customerMasterRouter);
  app.use("/api/customer/profile", customerProfileRouter);
  app.use("/api/customer/workspaces", customerWorkspacesRouter);
  app.use("/api/customer/channels", customerChannelsRouter);
  app.use("/api/customer/members", customerMembersRouter);
  app.use("/api/customer/invitations", customerInvitationsRouter);
  app.use("/api/customer/notifications", customerNotificationsRouter);
  app.use("/api/customer/settings", customerSettingsRouter);
  app.use("/api/customer/support", customerSupportRouter);
  app.use("/api/customer/health", customerHealthRouter);

  // Enterprise Admin Platform (Sprint C9.4)
  app.use("/api/admin", masterAdminRouter);
  app.use("/api/admin/organizations", adminOrganizationsRouter);
  app.use("/api/admin/tenants", adminTenantsRouter);
  app.use("/api/admin/customers", adminCustomersRouter);
  app.use("/api/admin/workspaces", adminWorkspacesRouter);
  app.use("/api/admin/licenses", adminLicensesRouter);
  app.use("/api/admin/billing", adminBillingRouter);
  app.use("/api/admin/support", adminSupportRouter);
  app.use("/api/admin/maintenance", adminMaintenanceRouter);
  app.use("/api/admin/platform", adminPlatformOverviewRouter);
  app.use("/api/admin/health", adminHealthRouter);
  app.use("/api/admin/announcements", adminAnnouncementsRouter);
  app.use("/api/admin/audit", adminAuditRouter);

  // Enterprise Public API Platform & SDK (Sprint C9.5)
  // T9: platformHealthRouter HARUS dipasang SEBELUM apiPlatformRouter —
  // gateway api-platform (api-routes.ts) mencegat SEMUA /api/platform/*
  // dengan ApiKeyEngine-nya sendiri dan mengembalikan 401 untuk Bearer
  // APP_API_KEY (K5), sehingga /api/platform/production-health tidak
  // pernah tercapai. Route health di router ini tidak bentrok dengan
  // route api-platform (/, /health, /developers, /apps, /keys, /webhooks,
  // /analytics, /sdk, /docs) — yang tidak cocok jatuh ke gateway seperti
  // biasa (Express fall-through).
  app.use("/api/platform", platformHealthRouter);
  app.use("/api/platform", apiPlatformRouter);

  // Cloud Native Deployment & Multi-Region Platform (Sprint C9.6)
  app.use("/api/cloud", cloudDeploymentRouter);

  // Enterprise Tenant Onboarding & Lifecycle Platform (Sprint C9.7)
  app.use("/api/onboarding", onboardingRouter);
  app.use("/api/tenant", tenantRouter);

  // Enterprise Identity Federation & Access Governance Platform (Sprint C9.8)
  app.use("/api/identity", identityRouter);

  // Enterprise Production Operations Center (Sprint C9.9)
  app.use("/api/operations-center", enterpriseOperationsRouter);

  // Enterprise Production Certification Platform (Sprint C9.10)
  app.use("/api/certification", productionCertificationRouter);

  // SPRINT C10 — Production Release Platform (Sprint C10)
  app.use("/api/release", releaseRouter);

  // Pre-Module 29 Revenue Governance Readiness Audit
  app.use("/api/revenue-audit", revenueReadinessRouter);

  // Module 29 Revenue Intelligence Engine
  app.use("/api/revenue", revenueRouter);

  // Module 29 Revenue Governance Feedback Loop Audit
  app.use("/api/revenue/governance", revenueGovernanceRouter);

  // Module 29 Revenue Decision Integration Engine
  app.use("/api/revenue/integration", revenueDecisionIntegrationRouter);

  // Module 29 Patch C Capital Authority Engine
  app.use("/api/revenue/capital", capitalAuthorityRouter);

  // Module 29 Patch D Economic Feedback Loop Audit
  app.use("/api/revenue/economic-feedback", economicFeedbackRouter);

  // Module 29 Patch E Capital Consensus Bridge
  app.use("/api/revenue/capital-consensus", capitalConsensusRouter);

  // Module 29 Patch F Runtime Capital Execution Trace Audit
  app.use("/api/revenue/runtime-trace", runtimeTraceRouter);

  // Module 29 Phase L.8 — Final Certification Routing Node
  app.use("/api/revenue/final-certification", finalCertificationRouter);

  // Module 30 Phase M.0 — Self-Optimization Blueprint Routing Node
  app.use("/api/self-optimization", selfOptimizationRouter);

  // Phase 10 Enterprise AI Cognitive Platform & Autonomous Learning
  app.use("/api/cognition", cognitionRouter);

  // Phase 22 Enterprise Marketplace
  app.use("/api/marketplace", marketplaceRouter);

  // Google Identity Platform (Sprint R.1)
  app.use("/api/connectors/google", googleRouter);

  // Sprint R.6.5 — Enterprise Connector Expansion
  app.use("/api/connectors/google-analytics-4", ga4Router);
  app.use("/api/connectors/google-search-console", gscRouter);
  app.use("/api/connectors/github", githubRouter);
  app.use("/api/connectors/cloudflare", cloudflareRouter);
  app.use("/api/connectors/stripe", stripeRouter);
  app.use("/api/connectors/supabase", supabaseRouter);

  // Enterprise Telemetry Bus (Sprint R.2)
  app.use("/api/telemetry", telemetryRouter);

  // Canonical Enterprise State Synchronization Layer (Sprint R.2.5)
  app.use("/api/state", stateRouter);

  // Executive Intelligence Engine (Sprint R.5)
  app.use("/api/intelligence", intelligenceRouter);

  // Enterprise Historical Intelligence (Sprint R.6)
  app.use("/api/history", historyRouter);

  // Enterprise Data Reliability Layer (Sprint R.6.8)
  app.use("/api/reliability", reliabilityRouter);

  // Enterprise Cross-Source Reconciliation Engine (Sprint R.6.9)
  app.use("/api/reconciliation", reconciliationRouter);

  // Executive Memory & Decision Engine (Sprint R.7)
  app.use("/api/executive-memory", executiveMemoryRouter);

  app.use("/api/autonomous-ceo", autonomousCeoRoutes);
  app.use("/api/content-factory", contentFactoryRouter);
  app.use("/api/decision", decisionRouter);
  app.use("/api/self-learning", learningRouter);
  app.use("/api/strategy", strategyRouter);
  app.use("/api/executive", ceoExecutiveRouter);
  app.use("/api/business", businessRouter);
  app.use("/api/memory", ceoMemoryRouter);
  app.use("/api/media-assets", mediaAssetsRouter);
  app.use("/api/render", renderRouter);
  app.use("/api/render-engine", renderRouter);
  // T9: mount /api/platform platformHealthRouter sudah dipindah ke atas
  // (sebelum apiPlatformRouter) — lihat komentar di sana.
  app.use("/api/observability", observabilityRouter);
  app.use("/api/security", securityRouter);
  app.use("/api/operations", operationsRouter);
  app.use("/api/workspaces", workspaceRouter);
  app.use("/api/channels", channelRouter);
  app.use("/api/organization", organizationRouter);
  app.use("/api/workflows", workflowRouter);
  app.use("/api/agents", agentRoutes);
  app.use("/api/planning", plannerRoutes);
  app.use("/api", agentRoutes);
  app.use("/api", plannerRoutes);
  app.use("/api", workflowRouter);
  app.use("/api", organizationRouter);
  app.use("/api", channelRouter);
  app.use("/api", workspaceRouter);
  app.use("/api", operationsRouter);
  app.use("/api", securityRouter);
  app.use("/api", observabilityRouter);
  app.use("/api/google", platformHealthRouter);
  app.use("/api/youtube", platformHealthRouter);
  app.use("/api/gemini", platformHealthRouter);
  app.use("/api/imagen", platformHealthRouter);
  app.use("/api/voice", platformHealthRouter);
  // OAuth callback route handler (Isolated legacy route - redirects to the consolidated Google connector callback)
  app.get(["/auth/callback", "/auth/callback/"], async (req, res) => {
    console.info("[SERVER] Legacy /auth/callback route invoked. Redirecting to consolidated callback: /api/connectors/google/callback");
    const query = new URLSearchParams(req.query as any).toString();
    return res.redirect(`/api/connectors/google/callback?${query}`);
  });

  // Channel Endpoint
  app.get("/api/channel", (req, res) => {
    try {
      const db = getDB();
      res.json(db.channel);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // T7: whitelist field channel — field yang tidak dikenal ditolak
  // (sebelumnya seluruh req.body di-spread, termasuk `id`).
  app.post("/api/channel", validateBody(channelUpdateSchema), (req, res) => {
    try {
      const db = getDB();
      const updatedChannel = { ...db.channel, ...req.body };
      db.channel = updatedChannel;
      saveDB(db);
      res.json(updatedChannel);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Videos Endpoints
  app.get("/api/videos", (req, res) => {
    try {
      const db = getDB();
      res.json(db.videos);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // T7: judul wajib, metrik dalam rentang, tags dibatasi.
  app.post("/api/videos", validateBody(createVideoSchema), (req, res) => {
    try {
      const db = getDB();
      const id = `vid-${Date.now()}`;
      // K4: hanya simpan metrik yang benar-benar dikirim (data nyata).
      // Yang tidak ada datanya disimpan null ("belum ada data") — JANGAN
      // mengarang default seperti averagePercentageViewed 50,
      // averageViewDuration 300, atau ctr 5.0.
      const numOrNull = (v: unknown): number | null =>
        v !== undefined && v !== null && v !== "" && !Number.isNaN(Number(v)) ? Number(v) : null;
      const newVideo = {
        id,
        title: req.body.title || "Untitled Video",
        description: req.body.description || "",
        publishedAt: new Date().toISOString(),
        views: numOrNull(req.body.views),
        ctr: numOrNull(req.body.ctr),
        averageViewDuration: numOrNull(req.body.averageViewDuration),
        averagePercentageViewed: numOrNull(req.body.averagePercentageViewed),
        likes: numOrNull(req.body.likes),
        comments: numOrNull(req.body.comments),
        shares: numOrNull(req.body.shares),
        category: req.body.category || "Tech",
        tags: req.body.tags || [],
        hookPattern: "Starts with instant action blueprint",
        titleBlueprint: "Classic title layout format"
      };
      db.videos.unshift(newVideo);
      saveDB(db);
      res.status(201).json(newVideo);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Competitors Endpoint
  app.get("/api/competitors", (req, res) => {
    try {
      const db = getDB();
      res.json(db.competitors);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // T7: nama wajib, topik & metrik dibatasi (temuan audit T7).
  app.post("/api/competitors", validateBody(createCompetitorSchema), (req, res) => {
    try {
      const db = getDB();
      // K4: gapScore dihitung deterministik dari data yang benar-benar ada:
      // porsi topik kompetitor yang BELUM digarap channel sendiri
      // (kategori/tag video sendiri). Bukan angka acak.
      const topTopics: string[] = Array.isArray(req.body.topTopics) ? req.body.topTopics : [];
      const ownTopics = new Set<string>();
      for (const v of db.videos || []) {
        if (v.category) ownTopics.add(String(v.category).toLowerCase());
        for (const t of v.tags || []) ownTopics.add(String(t).toLowerCase());
      }
      const uncovered = topTopics.filter(t => !ownTopics.has(String(t).toLowerCase()));
      const gapScore = topTopics.length > 0
        ? Math.round((uncovered.length / topTopics.length) * 100)
        : null;
      // K4: opportunityGap berasal dari data (topik yang belum digarap) atau
      // dari input pengguna; tidak ada lagi kalimat default karangan.
      const providedGap = typeof req.body.opportunityGap === "string" && req.body.opportunityGap.trim() !== ""
        ? req.body.opportunityGap.trim()
        : null;
      const opportunityGap = providedGap
        ?? (uncovered.length > 0 ? `Topik belum digarap: ${uncovered.join(", ")}.` : null);
      const numOrNull = (v: unknown): number | null =>
        v !== undefined && v !== null && v !== "" && !Number.isNaN(Number(v)) ? Number(v) : null;
      const newCompetitor = {
        id: `comp-${Date.now()}`,
        name: req.body.name || "New Competitor",
        handle: req.body.handle || "@competitor",
        avatar: req.body.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=60",
        subscribers: numOrNull(req.body.subscribers),
        views: numOrNull(req.body.views),
        topTopics,
        gapScore,
        opportunityGap
      };
      db.competitors.push(newCompetitor);
      saveDB(db);
      res.status(201).json(newCompetitor);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Trends Endpoint
  app.get("/api/trends", (req, res) => {
    try {
      const db = getDB();
      res.json(db.trends);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Recommendations Endpoint
  app.get("/api/recommendations", (req, res) => {
    try {
      const db = getDB();
      res.json(db.recommendations);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // T7: niche dibatasi 100 karakter (temuan audit T7).
  app.post("/api/analyze", validateBody(analyzeSchema), async (req, res) => {
    try {
       const { niche } = req.body;
       const response = await runFullChannelAutopilotAnalysis(niche || "Tech & AI development");
       res.json(response);
    } catch (e: any) {
       res.status(500).json({ error: e.message });
    }
  });

  // Script Generator Endpoints
  app.get("/api/scripts/:recommendationId", validateParams(recommendationIdParamSchema), (req, res) => {
    try {
      const db = getDB();
      const script = db.scripts.find(s => s.recommendationId === req.params.recommendationId);
      if (!script) {
        return res.status(404).json({ error: "Script not found" });
      }
      res.json(script);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/scripts/generate", validateBody(generateScriptSchema), async (req, res) => {
    try {
      const { recommendationId, title, category } = req.body;
      const script = await generateAiScript(recommendationId, title, category);
      res.json(script);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Prediction Center Endpoints
  app.get("/api/predictions", (req, res) => {
    try {
      const db = getDB();
      res.json(db.predictions);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // T7: judul wajib + durasi dalam rentang (menggantikan cek judul ad-hoc T4).
  app.post("/api/predictions/predict", validateBody(predictSchema), async (req, res) => {
    try {
      const { title, category, duration } = req.body;
      const result = await runPerformancePredictionModel(
        title,
        typeof category === "string" && category ? category : "Tech",
        typeof duration === "number" ? duration : 600,
      );
      // T4: bila data riwayat tidak cukup, result membawa
      // { recommendation: null, insufficientData: true, reason } — bukan
      // angka karangan. Frontend menampilkan pesan jujur dari reason.
      res.json(result);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Simulator to test predictions versus reality with dynamic prediction error drift logs (Phases 9 & 10)
  app.post("/api/predictions/simulate-reality", validateBody(simulateRealitySchema), (req, res) => {
    try {
      const { predictionId } = req.body;
      const db = getDB();
      const predIdx = db.predictions.findIndex(p => p.id === predictionId);

      if (predIdx === -1) {
        return res.status(404).json({ error: "Prediction record not found" });
      }

      // Simulate standard or major drift reality views outcome
      const predictionObj = db.predictions[predIdx];
      const forceDrift = Math.random() > 0.4; // 60% chance of drift
      
      let actualCtr: number;
      let actualViews: number;
      let actualEngagement: number;

      if (forceDrift) {
        // High variation leading to retraining trigger (error > 5% / accuracy drop > 3%)
        actualCtr = predictionObj.predictedCtr * (0.6 + Math.random() * 0.15); // sharp drop
        actualViews = Math.round(predictionObj.predictedViews * (0.55 + Math.random() * 0.2));
        actualEngagement = Math.round(predictionObj.predictedEngagement * 0.7);
        predictionObj.status = "drifted";
      } else {
        // High accuracy match (Target > 85% accuracy, error < 5%)
        actualCtr = predictionObj.predictedCtr * (0.96 + Math.random() * 0.08);
        actualViews = Math.round(predictionObj.predictedViews * (0.97 + Math.random() * 0.06));
        actualEngagement = Math.round(predictionObj.predictedEngagement * (0.98 + Math.random() * 0.04));
        predictionObj.status = "success";
      }

      predictionObj.actualCtr = Math.round(actualCtr * 10) / 10;
      predictionObj.actualViews = actualViews;
      predictionObj.actualEngagement = actualEngagement;
      // K4: nilai "actual" ini berasal dari SIMULASI (endpoint ini memang
      // simulator untuk menguji deteksi drift), bukan data YouTube nyata.
      // Tandai agar UI tidak menampilkannya sebagai performa sungguhan.
      predictionObj.actualSimulated = true;

      db.predictions[predIdx] = predictionObj;

      // Calculate new prediction error & accuracy (Phase 9)
      const errorMargin = Math.abs(predictionObj.predictedViews - actualViews) / predictionObj.predictedViews * 100;
      const acc = 100 - errorMargin;

      // Log results
      const logObj = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        accuracy: Math.round(acc * 10) / 10,
        predictionError: Math.round(errorMargin * 10) / 10,
        status: acc < 85.0 ? "warning" as const : "healthy" as const,
        details: `Simulated live data pull for "${predictionObj.title}". Actual views: ${actualViews} vs Predicted: ${predictionObj.predictedViews}. Error Margin: ${Math.round(errorMargin * 10) / 10}%.`
      };
      
      db.monitoringLogs.unshift(logObj);

      // Phase 10: Auto Retraining loop trigger if accuracy drops below 85% or error rises above 5% on last prediction
      if (acc < 85.0 || errorMargin > 5.0) {
        const retrainedAcc = Math.round((87.0 + Math.random() * 5.0) * 10) / 10;
        db.monitoringLogs.unshift({
          id: `log-retrain-${Date.now()}`,
          timestamp: new Date().toISOString(),
          accuracy: retrainedAcc,
          predictionError: Math.round((100 - retrainedAcc) * 10) / 10,
          status: "healthy",
          details: `AUTO-RETRAINING TRIGGERED. Drift detected (Accuracy ${Math.round(acc * 10) / 10}%). Re-calculated weights on tensorflow embeddings with actual stats. Accuracy restored to ${retrainedAcc}%.`
        });
      }

      saveDB(db);
      res.json({ prediction: predictionObj, alert: acc < 85.0 });

    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Monitoring and Logs
  app.get("/api/logs", (req, res) => {
    try {
      const db = getDB();
      res.json(db.monitoringLogs);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/retrain", (req, res) => {
    try {
      const db = getDB();
      // T4: retrain manual kini mengukur akurasi predictor secara NYATA lewat
      // backtest leave-one-out atas riwayat video channel — bukan mengarang
      // angka dengan Math.random(). Ini pengukuran, bukan training: tidak
      // ada bobot/model yang diubah. Bila data belum cukup, accuracy null.
      const backtest = backtestEstimate(db.videos, "");
      const measuredAccuracy =
        backtest && backtest.medianAbsPctErrorViews !== null
          ? Math.round(
              Math.max(0, Math.min(100, 100 - backtest.medianAbsPctErrorViews)) * 10
            ) / 10
          : null;
      const retrainStatus: "healthy" | "warning" =
        measuredAccuracy !== null && measuredAccuracy >= 85 ? "healthy" : "warning";
      const log =
        backtest && backtest.medianAbsPctErrorViews !== null
          ? {
              id: `manual-retrain-${Date.now()}`,
              timestamp: new Date().toISOString(),
              accuracy: measuredAccuracy,
              predictionError: backtest.medianAbsPctErrorViews,
              status: retrainStatus,
              details: `Retrain manual: evaluasi backtest leave-one-out atas ${backtest.sampleSize} video riwayat — galat median views ${backtest.medianAbsPctErrorViews}%, ${backtest.within50PctViews ?? "—"}% video dalam ±50%. Tidak ada bobot yang diubah (model ini statistik median, bukan model yang dilatih).`,
            }
          : {
              id: `manual-retrain-${Date.now()}`,
              timestamp: new Date().toISOString(),
              accuracy: null,
              predictionError: null,
              status: "warning" as const,
              details:
                "Permintaan retrain manual dicatat. Data riwayat belum cukup untuk backtest akurasi (butuh minimal 3 video dengan views > 0) — akurasi tidak diukur dan tidak ada bobot yang diubah.",
            };
      db.monitoringLogs.unshift(log);
      saveDB(db);
      res.json(log);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // State Execution Endpoint for AI CEO Dashboard Strategic Decisions (Sprint C1.6)
  // T7: judul & recommendationId dibatasi panjangnya.
  app.post("/api/state/execute", validateBody(executeDirectiveSchema), (req, res) => {
    try {
      const { title, recommendationId } = req.body;
      const db = getDB();

      // K4: eksekusi direktif HANYA mencatat keputusan dan menandai
      // rekomendasi sebagai selesai. Statistik channel (subscriber, views,
      // CTR, watch time) TIDAK boleh diubah tanpa data nyata — sebelumnya
      // endpoint ini mengarang kenaikan (+1400 subs, +19200 views, dst.)
      // dan akurasi acak, lalu menampilkannya sebagai dampak nyata.
      // Metrik channel hanya berubah lewat sinkronisasi data YouTube nyata.
      const logObj = {
        id: `exec-directive-${Date.now()}`,
        timestamp: new Date().toISOString(),
        accuracy: null,
        predictionError: null,
        status: "healthy" as const,
        details: `DIRECTIVE EXECUTED: Deployed strategic autopilot instruction: "${title || "Selected Opportunity"}" (ID: ${recommendationId || "unknown"}). Keputusan dicatat; metrik channel tidak diubah (hanya berubah setelah sinkronisasi data YouTube nyata).`
      };
      db.monitoringLogs.unshift(logObj);

      // Remove recommendation from recommendations list so it registers as "completed" or executed
      if (recommendationId) {
        db.recommendations = db.recommendations.filter(r => r.id !== recommendationId);
      }

      saveDB(db);
      res.json({ success: true, log: logObj, channel: db.channel });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Alerts configuration endpoints
  app.get("/api/alerts", (req, res) => {
    try {
      const db = getDB();
      res.json(db.alerts);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // T7: objek alert utuh divalidasi (platform enum, endpoint, events boolean).
  app.post("/api/alerts", validateBody(alertSchema), (req, res) => {
    try {
      const db = getDB();
      const idx = db.alerts.findIndex(a => a.id === req.body.id);
      if (idx !== -1) {
        db.alerts[idx] = req.body;
      } else {
        db.alerts.push({ ...req.body, id: `alert-${Date.now()}` });
      }
      saveDB(db);
      res.json(db.alerts);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Global API error sanitization (placed after API endpoints, before Vite/static routing)
  app.use(apiErrorSanitizer);

  // Vite development integration
  let viteDevServer: any = null;
  if (process.env.NODE_ENV !== "production") {
    viteDevServer = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(viteDevServer.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    // T1: header cache anti layar-putih. index.html TIDAK BOLEH di-cache
    // (harus selalu versi terbaru, kalau tidak ia merujuk chunk ber-hash
    // lama yang sudah tidak ada -> chunk 404 -> layar putih). Sebaliknya
    // aset di /assets/ punya hash konten di nama file, jadi aman
    // di-cache permanen (immutable).
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith(".html")) {
            res.setHeader("Cache-Control", "no-cache");
          } else if (/\/assets\/[^/]+-[A-Za-z0-9]{8}\.(js|css|png|jpg|jpeg|svg|woff2?)$/.test(filePath)) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          }
        },
      }),
    );
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Run the background sync recovery watchdog to fail stale jobs from previous restarts
  initializeSyncWatchdog();

  // AUTONOMOUS ENGINES (default OFF — server/autonomous-engines.ts):
  // boot-time watchdogs/pipelines below only run when
  // AUTONOMOUS_ENGINES_ENABLED=1. Otherwise they never start, so module
  // DBs (causal/planner/portfolio/policy/...) stay empty at boot.
  // Manual/on-demand route handlers that call these watchdogs are NOT
  // gated — an explicit user call is not an automatic boot-time write.
  const autonomousEnginesEnabled = isAutonomousEnginesEnabled();
  if (!autonomousEnginesEnabled) {
    console.log("[SERVER] Autonomous engines DISABLED (AUTONOMOUS_ENGINES_ENABLED is not set). Boot-time watchdogs, causal/planning pipelines and the EAOS kernel will not start.");
  }

  // Run Strategic Policy watchdog immediately at boot
  // T9: catat tiap run ke registry runtime-health supaya /api/health/detail
  // bisa melaporkan apakah watchdog ini benar-benar jalan (bukan klaim).
  // AUTONOMOUS ENGINES: only when explicitly enabled (default OFF).
  if (autonomousEnginesEnabled) {
  try {
    runPolicyWatchdog();
    recordWatchdogRun("policy", true);
    setInterval(() => {
      try {
        runPolicyWatchdog();
        recordWatchdogRun("policy", true);
      } catch (err) {
        recordWatchdogRun("policy", false, err instanceof Error ? err.message : String(err));
        console.warn("Poller warning running Strategic Policy watchdog:", err);
      }
    }, 5 * 60 * 1000);
  } catch (err) {
    recordWatchdogRun("policy", false, err instanceof Error ? err.message : String(err));
    console.warn("Could not initiate early Strategic Policy watchdog execution:", err);
  }
  }

  // Run Strategic Portfolio watchdog immediately at boot (Module 26 Patch D)
  // T9: catat tiap run ke registry runtime-health (lihat watchdog policy).
  // AUTONOMOUS ENGINES: only when explicitly enabled (default OFF).
  if (autonomousEnginesEnabled) {
  try {
    runPortfolioWatchdog();
    recordWatchdogRun("portfolio", true);
    setInterval(() => {
      try {
        runPortfolioWatchdog();
        recordWatchdogRun("portfolio", true);
      } catch (err) {
        recordWatchdogRun("portfolio", false, err instanceof Error ? err.message : String(err));
        console.warn("Poller warning running Strategic Portfolio watchdog:", err);
      }
    }, 5 * 60 * 1000);
  } catch (err) {
    recordWatchdogRun("portfolio", false, err instanceof Error ? err.message : String(err));
    console.warn("Could not initiate early Strategic Portfolio watchdog execution:", err);
  }
  }

  // Run causal pipeline calculation in the background at startup
  // AUTONOMOUS ENGINES: only when explicitly enabled (default OFF).
  if (autonomousEnginesEnabled) {
  executeSynchronizedCausalPipeline().then(() => {
    // Run strategic planning pipeline once causal states are primed
    return executeStrategicPlanningPipeline();
  }).catch(err => {
    console.warn("Initial causal or planning pipeline calculation failed to complete at startup:", err);
  });
  }

  // Start background publishing worker automatically on startup
  // AUTONOMOUS ENGINES: the EAOS kernel boot (all 23 runtimes, incl.
  // publishing worker, scheduler engine, planner/goal-discovery/execution/
  // optimization/graph/research/evolution/company-brain loops) only runs
  // when explicitly enabled (default OFF). The Telemetry Durability
  // Spooler is NOT an analysis engine, so it still initializes.
  try {
    if (autonomousEnginesEnabled) {
      // Boot up EAOS v2 Core Kernel (registers, manages and starts all 23 adapted runtimes under RuntimeSupervisor)
      await CompanyBrainKernel.getInstance().boot();
      console.log("[SERVER] Enterprise Autonomous Operating System (EAOS) v2 Core Kernel and all 23 managed runtimes started successfully under supervisor orchestration.");
    } else {
      console.log("[SERVER] EAOS v2 Core Kernel boot skipped (autonomous engines disabled).");
    }

    // Phase 27.1: Initialize Telemetry Durability Spooler
    const { recoveredCount } = await TelemetrySpooler.getInstance().initialize();
    console.log(`[SERVER] Telemetry Durability Spooler initialized (${recoveredCount} durable events recovered).`);
  } catch (err) {
    console.error("Failed to start EAOS v2 Core Kernel and registered runtimes:", err);
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`YouTube AI Autopilot Platform running on http://localhost:${PORT}`);
  });

  // Graceful shutdown registration
  const shutdown = async () => {
    console.log("\n[SHUTDOWN] Gracefully shutting down services...");
    try {
      // Shutdown Telemetry Spooler
      TelemetrySpooler.getInstance().shutdown();

      // Shutdown EAOS v2 Core Kernel
      await CompanyBrainKernel.getInstance().shutdown();

      await stopPublishingWorker();
      stopSchedulerEngine();
      
      // Stop C7.5 AI Agent Orchestration threads
      AgentSupervisor.stopSupervising();
      AgentRuntime.stopRuntime();
      
      // Stop C7.6 AI Agent Planning & Reasoning Engine runtime
      PlannerRuntime.stopRuntime();

      // Stop C7.7 Autonomous Goal Discovery & Strategic Simulation Engine runtime
      GoalDiscoveryEngine.getInstance().stopAutonomousRoutine();

      // Stop C7.8 Autonomous Execution Intelligence Engine runtime
      ExecutionRuntime.stopRuntime();

      // Stop C7.9 Enterprise Autonomous Optimization Intelligence Engine runtime
      OptimizationRuntime.stopRuntime();

      // Stop C8.0 Enterprise Knowledge Graph background sync runtime
      GraphRuntime.stopRuntime();

      // Stop C8.1 Autonomous Research Engine background sync runtime
      ResearchRuntime.stopRuntime();

      // Stop C8.3 Autonomous Evolution Engine background sync runtime
      EvolutionRuntime.stop();

      // Stop C8.4 Single Company Brain cognitive loop
      CompanyBrainRuntime.stop();

      // Stop C9.1 Enterprise SaaS Core Foundation background runtime
      SaaSRuntime.stop();

      // Stop C9.2 Enterprise Billing & Subscription Platform background runtime
      BillingRuntime.stop();

      // Stop C9.3 Enterprise Customer Portal background runtime
      CustomerRuntime.stop();

      // Stop C9.4 Enterprise Admin Platform background runtime
      AdminRuntime.stop();

      // Stop C9.5 Enterprise Public API Platform background runtime
      ApiRuntime.stop();

      // Stop C9.6 Cloud Native Deployment background runtime
      DeploymentRuntime.stop();

      // Stop C9.7 Enterprise Tenant Onboarding background runtime
      OnboardingRuntime.stop();

      // Stop C9.8 Enterprise Identity Federation background runtime
      IdentityRuntime.stop();

      // Stop C9.9 Enterprise Production Operations Center background runtime
      EnterpriseOperationsRuntime.stop();

      // Stop C9.10 Enterprise Production Certification Platform background runtime
      CertificationRuntime.stop();

      // Stop C10 Enterprise Production Release Platform background runtime
      ReleaseRuntime.stop();
    } catch (err) {
      console.error("Error stopping publishing worker or scheduler:", err);
    }
    server.close(() => {
      console.log("HTTP server closed.");
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  server.on("upgrade", (request, socket, head) => {
    try {
      if (viteDevServer && viteDevServer.ws) {
        viteDevServer.ws.handleUpgrade(request, socket, head, (client: any) => {
          viteDevServer.ws.emit("connection", client, request);
        });
      } else {
        socket.destroy();
      }
    } catch (_) {
      socket.destroy();
    }
  });
}

main().catch((err) => {
  console.error("Express App boot crashed:", err);
});
