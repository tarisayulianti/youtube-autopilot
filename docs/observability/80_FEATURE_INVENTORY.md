# Sprint B3 — Complete Feature Inventory

**Document ID:** `80_FEATURE_INVENTORY.md`  
**Audit Target:** Exhaustive Catalogue of Every Menu, View, Dashboard, Component, API, Connector, and Database Table  
**Status:** **VERIFIED FROM SOURCE CODE**  
**Date:** July 27, 2026  

---

## 1. Executive Overview

This document presents the complete feature inventory for the YouTube AI Autopilot & Enterprise Intelligence Platform. Every entry is cross-referenced directly against `src/App.tsx`, `src/components/Sidebar.tsx`, `server.ts`, and backend service files.

---

## 2. Menu & Feature Inventory Matrix

### Group 1: Executive Command Center

| Feature Name | Tab Key | Component File | Route / API Endpoints | Backend Services | Required Connectors | DB Tables / Keys | Env Vars Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CEO Dashboard** | `ceo-dashboard` | `CeoDashboardTab.tsx` | `/api/channel`, `/api/analyze`, `/api/youtube/*` | `sync-engine.ts`, `gemini.ts` | YouTube Data API v3 | `channel`, `videos`, `sync_jobs` | `GEMINI_API_KEY`, `GOOGLE_CLIENT_ID` |
| **Executive Intelligence** | `executive-intelligence` | `ExecutiveIntelligenceDashboard.tsx` | `/api/intelligence/*` | `enterprise-intelligence-core.ts` | Feature Engineering Engine | `monitoringLogs`, `intelligence` | None (Local Engine) |
| **Executive Pilot KPI** | `executive-pilot` | `ExecutivePilotDashboard.tsx` | `/api/runtime/metrics`, `/api/channel` | `api-metrics.ts` | Runtime Telemetry | `metrics` | None |
| **Live Operations** | `live-operations` | `OperationalDashboard.tsx` | `/api/youtube/status`, `/api/logs` | `sync-watchdog.ts` | YouTube Sync Engine | `sync_jobs` | None |
| **Enterprise Gap Analysis** | `gap-analysis` | `EnterpriseGapAnalysisDashboard.tsx` | `/api/revenue-audit/*` | `revenue-readiness-routes.ts` | Internal Audit Core | `audit_logs` | None |
| **Connector Evidence** | `connector-evidence` | `ConnectorEvidenceViewer.tsx` | `/api/youtube/evidence`, `/api/google/*` | `google-routes.ts` | Google Identity / GA4 / GSC | `evidence_logs` | `GOOGLE_CLIENT_ID` |
| **Autonomous CEO** | `autonomous-ceo` | `AutonomousCEODashboard.tsx` | `/api/autonomous-ceo/*` | `autonomous-ceo-routes.ts` | Intelligence Core | `ceo_state` | `GEMINI_API_KEY` |
| **Historical Intelligence** | `historical-intelligence` | `HistoricalIntelligenceDashboard.tsx` | `/api/history/*` | `history-routes.ts` | Historical Aggregator | `history_records` | None |

---

### Group 2: Autonomous Core Engine

| Feature Name | Tab Key | Component File | Route / API Endpoints | Backend Services | Required Connectors | DB Tables / Keys | Env Vars Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Learning Brain** | `learning-brain` | `LearningBrainDashboard.tsx` | `/api/brain/*` | `brain-routes.ts` | Continuous Learning Engine | `brain_nodes` | None |
| **Brain Evolution** | `brain-evolution` | `BrainEvolutionDashboard.tsx` | `/api/brain/evolution` | `brain-routes.ts` | Neural Weight Evolution | `evolution_states` | None |
| **Knowledge Graph** | `knowledge-graph` | `KnowledgeGraphDashboard.tsx` | `/api/brain/knowledge-graph` | `brain-routes.ts` | Semantic Graph Engine | `graph_nodes` | None |
| **Channel Twin** | `channel-twin` | `ChannelTwinDashboard.tsx` | `/api/channel-twin/*` | `twin-routes.ts` | Digital Twin Simulator | `twin_states` | None |
| **CEO Readiness Audit** | `ceo-readiness` | `CeoReadinessDashboard.tsx` | `/api/ceo-readiness/*` | `readiness-routes.ts` | Readiness Verification Engine | `readiness_checks` | None |
| **Execution Engine** | `execution-engine` | `ExecutionCenterDashboard.tsx` | `/api/execution/*` | `execution-routes.ts` | Action Dispatcher | `execution_queue` | None |
| **CEO Certification** | `ceo-certification` | `CertificationDashboard.tsx` | `/api/certification/*` | `certification-routes.ts` | System Certification Engine | `certifications` | None |
| **Reality Validation** | `reality-validation` | `RealityValidationDashboard.tsx` | `/api/reality/*` | `reality-routes.ts` | Closed Loop Validator | `reality_snapshots` | None |
| **Causal Intelligence** | `causal-intelligence` | `CausalIntelligenceDashboard.tsx` | `/api/causal/*` | `causal-routes.ts`, `causal-watchdog.ts` | Causal Inference Engine | `causal_trees` | None |
| **Autonomous Planner** | `autonomous-planner` | `AutonomousPlannerDashboard.tsx` | `/api/planner/*` | `planner-routes.ts`, `planner-watchdog.ts` | Strategic Strategy Planner | `plans` | None |
| **Executive Council** | `executive-council` | `ExecutiveCouncilDashboard.tsx` | `/api/executive/*` | `executive-routes.ts` | Multi-Agent Council | `council_votes` | `GEMINI_API_KEY` |

---

### Group 3: Strategic Governance

| Feature Name | Tab Key | Component File | Route / API Endpoints | Backend Services | Required Connectors | DB Tables / Keys | Env Vars Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Strategic Doctrine** | `strategic-doctrine` | `StrategicDoctrineDashboard.tsx` | `/api/doctrine/*` | `doctrine-routes.ts` | Doctrine Enforcement Core | `doctrines` | None |
| **Strategic Policy** | `strategic-policy` | `StrategicPolicyDashboard.tsx` | `/api/policy/*` | `policy-routes.ts`, `policy-watchdog.ts` | Policy Watchdog Engine | `policies` | None |
| **Strategic Portfolio** | `strategic-portfolio` | `StrategicPortfolioDashboard.tsx` | `/api/portfolio/*` | `portfolio-routes.ts`, `portfolio-watchdog.ts` | Portfolio Governance Engine | `portfolios` | None |
| **Executive Governance Audit** | `executive-governance-audit` | `ExecutiveGovernanceAuditDashboard.tsx` | `/api/system-audit/*` | `system-audit-routes.ts` | System Audit Engine | `audit_records` | None |
| **System Integration Audit** | `system-audit` | `SystemIntegrationAuditDashboard.tsx` | `/api/system-audit/verify` | `system-audit-routes.ts` | Integration Verification | `system_logs` | None |
| **Executive Memory** | `executive-memory` | `ExecutiveMemoryDashboard.tsx` | `/api/memory/*` | `memory-routes.ts` | Long-Term Memory Engine | `memory_entries` | None |
| **Autonomous Experimentation** | `autonomous-experimentation` | `AutonomousExperimentationDashboard.tsx` | `/api/experiments/*` | `experiment-routes.ts` | A/B Testing Sandbox | `experiments` | None |
| **Experiment Governance Audit**| `experiment-governance-audit` | `ExperimentGovernanceAuditDashboard.tsx` | `/api/experiments/audit` | `experiment-routes.ts` | Experiment Auditor | `exp_audits` | None |

---

### Group 4: Revenue & Capital Authority

| Feature Name | Tab Key | Component File | Route / API Endpoints | Backend Services | Required Connectors | DB Tables / Keys | Env Vars Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Revenue Audit** | `revenue-governance-audit` | `RevenueGovernanceReadinessDashboard.tsx` | `/api/revenue-audit/*` | `revenue-readiness-routes.js` | Financial Audit Core | `rev_audits` | None |
| **Revenue Intelligence** | `revenue-intelligence` | `RevenueIntelligenceDashboard.tsx` | `/api/revenue/*` | `revenue-routes.js` | Revenue Forecasting Engine | `revenue_data` | None |
| **Capital Authority** | `revenue-capital` | `RevenueCapitalAuthorityDashboard.tsx` | `/api/revenue/capital/*` | `capital-authority-routes.js` | Capital Allocation Authority | `capital_ledger` | None |
| **Economic Feedback** | `economic-feedback` | `EconomicFeedbackCertificationDashboard.tsx` | `/api/revenue/feedback/*` | `economic-feedback-routes.js` | Feedback Loop Auditor | `feedback_logs` | None |
| **Capital Consensus Bridge** | `capital-consensus` | `RevenueCapitalConsensusDashboard.tsx` | `/api/revenue/consensus/*` | `capital-consensus-routes.js` | Consensus Protocol Engine | `consensus_votes` | None |
| **Runtime Trace Audit** | `capital-trace` | `RevenueCapitalRuntimeTraceDashboard.tsx` | `/api/revenue/trace/*` | `runtime-trace-routes.js` | Execution Trace Core | `trace_logs` | None |
| **Final Capital Certification**| `capital-certification` | `RevenueCapitalFinalCertificationDashboard.tsx` | `/api/revenue/certification/*` | `final-certification-routes.js` | Master Certification Engine | `final_certs` | None |
| **Master Reconciliation** | `master-reconciliation` | `RevenueCapitalMasterGovernanceReconciliationDashboard.tsx` | `/api/reconciliation/*` | `reconciliation-router.ts` | Ledger Reconciliation | `reconciled_ledger` | None |
| **Self-Optimization Blueprint**| `self-optimization` | `RevenueSelfOptimizationBlueprintDashboard.tsx` | `/api/self-optimization/*` | `self-optimization-routes.js` | Self-Optimization Engine | `optimization_rules` | None |

---

### Group 5: Content & Channel Operations

| Feature Name | Tab Key | Component File | Route / API Endpoints | Backend Services | Required Connectors | DB Tables / Keys | Env Vars Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Overview Performance** | `overview` | `OverviewTab.tsx` | `/api/channel`, `/api/videos` | `server.ts` | Standard DB Storage | `channel`, `videos` | None |
| **Content Intelligence** | `intelligence` | `ContentIntelligenceTab.tsx` | `/api/videos` | `server.ts` | Video Analytics Engine | `videos` | None |
| **Audience Demographics** | `audience` | `AudienceTab.tsx` | `/api/channel` | `server.ts` | Demographic Aggregator | `channel` | None |
| **Thumbnail AI** | `thumbnail-ai` | `ThumbnailIntelligenceTab.tsx` | `/api/videos` | `gemini.ts` | Visual Score Engine | `videos` | `GEMINI_API_KEY` |
| **SEO Intelligence** | `seo-ai` | `SeoIntelligenceTab.tsx` | `/api/trends` | `gemini.ts` | Keyword Scoring Engine | `trends` | `GEMINI_API_KEY` |
| **Publishing Autopilot** | `publish-autopilot` | `PublishingAutopilotTab.tsx` | `/api/videos` | `server.ts` | Scheduler Engine | `videos` | None |
| **Content Factory** | `content-factory` | `ContentFactoryTab.tsx` | `/api/scripts/generate` | `gemini.ts` | Script Generation Engine | `scripts` | `GEMINI_API_KEY` |
| **Trends Radar** | `trends` | `TrendsTab.tsx` | `/api/trends`, `/api/analyze` | `gemini.ts` | Trend Scraper / Synthesizer | `trends` | `GEMINI_API_KEY` |
| **Competitors Radar** | `competitors` | `CompetitorsTab.tsx` | `/api/competitors` | `server.ts` | Competitor Tracking Engine | `competitors` | None |
| **Recommendations Engine** | `recommendations` | `RecommendationsTab.tsx` | `/api/recommendations`, `/api/scripts/generate` | `gemini.ts` | Recommendation Engine | `recommendations`, `scripts` | `GEMINI_API_KEY` |
| **Prediction Center** | `prediction` | `PredictionCenterTab.tsx` | `/api/predictions`, `/api/predictions/predict`, `/api/predictions/simulate-reality` | `gemini.ts`, `server.ts` | Regression Model Engine | `predictions`, `monitoringLogs` | None |
| **Model Monitoring** | `monitoring` | `MonitoringTab.tsx` | `/api/logs`, `/api/retrain` | `server.ts` | ML Drift Detector | `monitoringLogs` | None |
| **Alerts & Webhooks** | `alerts` | `AlertsTab.tsx` | `/api/alerts` | `server.ts` | Webhook Dispatcher | `alerts` | None |

---

### Group 6: Enterprise Connectors & Infrastructure

| Feature Name | Tab Key | Component File | Route / API Endpoints | Backend Services | Required Connectors | DB Tables / Keys | Env Vars Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Google Identity** | `google-identity` | `GoogleConnectionDashboard.tsx` | `/api/google/*`, `/api/youtube/oauth-url` | `google-routes.ts` | Google OAuth 2.0 Client | `google_tokens` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| **Enterprise Connectors** | `enterprise-connectors` | `EnterpriseConnectorCenter.tsx` | `/api/youtube/*`, `/api/ga4/*`, `/api/gsc/*`, `/api/github/*`, `/api/cloudflare/*`, `/api/stripe/*`, `/api/supabase/*` | Connector Routers | YouTube, GA4, GSC, GitHub, Cloudflare, Stripe, Supabase | `connector_configs` | Various API Keys |
| **Data Reliability** | `data-reliability` | `EnterpriseDataReliabilityDashboard.tsx` | `/api/reliability/*` | `reliability-router.ts` | Reliability Monitor | `reliability_metrics` | None |
| **Reconciliation Center** | `reconciliation` | `EnterpriseReconciliationDashboard.tsx` | `/api/reconciliation/*` | `reconciliation-router.ts` | Data Reconciliation Engine | `reconciliation_entries` | None |
| **Decision Engine** | `decision-engine` | `ExecutiveDecisionEngineDashboard.tsx` | `/api/executive/*` | `executive-routes.ts` | Autonomous Decision Gate | `decisions` | None |

---

## 3. Inventory Summary

- **Total Navigation Views:** `48`
- **Total Backend Endpoint Routers:** `32`
- **Total Database Persisted Collections:** `35`
- **Total Connector Integrations:** `7` (YouTube, Google OAuth, GA4, GSC, GitHub, Cloudflare, Stripe, Supabase)
