# Sprint B2.1 — Hidden & Unreachable Feature Inventory

**Document ID:** `96_HIDDEN_FEATURES.md`  
**Audit Target:** Exhaustive Identification of Codebase Components & Endpoints Not Accessible via Primary Navigation  
**Status:** **AUDITED & VERIFIED FROM SOURCE CODE**  
**Date:** July 27, 2026  

---

## 1. Executive Overview

A thorough code audit of `src/components/`, `src/App.tsx`, `src/components/Sidebar.tsx`, and `server.ts` identified **36 React component files** and **8 backend API endpoints** that exist in source code but are currently NOT linked to any primary sidebar menu or active navigation tab in the user interface.

---

## 2. Hidden / Unreachable React Components

The following 36 component files exist in `src/components/` but are omitted from `Sidebar.tsx` navigation mapping:

| # | Component File Name | Inferred Purpose | Connected REST Endpoint(s) | Reason Unreachable in UI |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `DecisionIntelligenceDashboard.tsx` | Advanced multi-criteria decision trees | `/api/intelligence/decision` | Sub-component merged into `ExecutiveIntelligenceDashboard`. |
| 2 | `EnterpriseDigitalTwinDashboard.tsx` | Full digital twin channel simulation | `/api/channel-twin/simulate` | Replaced by `ChannelTwinDashboard.tsx` in sidebar. |
| 3 | `ExecutionPreparationDashboard.tsx` | Pre-flight queue staging | `/api/execution/stage` | Consolidated inside `ExecutionCenterDashboard.tsx`. |
| 4 | `ExecutionSimulatorDashboard.tsx` | Dry-run action execution sandbox | `/api/execution/simulate` | Accessible only via deep modal inside Execution Center. |
| 5 | `ExecutiveApprovalGateDashboard.tsx` | Multi-key executive sign-off gate | `/api/executive/approve` | Replaced by `ExecutiveDecisionEngineDashboard.tsx`. |
| 6 | `ExecutiveKPICommandCenterDashboard.tsx` | Combined KPI command dashboard | `/api/runtime/metrics` | Replaced by `ExecutivePilotDashboard.tsx`. |
| 7 | `ExecutiveLineageRepairDashboard.tsx` | Data lineage repair and sync tool | `/api/data/lineage` | Legacy utility component not added to sidebar. |
| 8 | `ExecutiveMemoryAuditDashboard.tsx` | Compressed memory entry auditor | `/api/memory/audit` | Consolidated into `ExecutiveMemoryDashboard.tsx`. |
| 9 | `ExecutiveOperatingSystemDashboard.tsx` | Master system kernel state view | `/api/system/kernel` | Sub-view merged into System Integration Audit. |
| 10 | `ExecutivePortfolioDashboard.tsx` | Portfolio project matrix | `/api/portfolio/matrix` | Replaced by `StrategicPortfolioDashboard.tsx`. |
| 11 | `ExecutiveRecommendationDashboard.tsx` | Advanced recommendation list | `/api/recommendations` | Replaced by `RecommendationsTab.tsx`. |
| 12 | `GovernanceDriftDetectorDashboard.tsx` | Real-time policy drift monitor | `/api/policy/drift` | Sub-feature merged into `StrategicPolicyDashboard.tsx`. |
| 13 | `GovernanceStreamDashboard.tsx` | Real-time governance event stream | `/api/policy/stream` | Sub-feature merged into `StrategicPolicyDashboard.tsx`. |
| 14 | `InitiativeLifecycleDashboard.tsx` | Lifecycle state transition view | `/api/planner/lifecycle` | Integrated inside `AutonomousPlannerDashboard.tsx`. |
| 15 | `LearningPolicyDashboard.tsx` | Continuous learning policy manager | `/api/brain/policy` | Sub-view merged into `LearningBrainDashboard.tsx`. |
| 16 | `MemoryCompressionDashboard.tsx` | Memory vector compression tuner | `/api/memory/compress` | Sub-view merged into `ExecutiveMemoryDashboard.tsx`. |
| 17 | `MemoryReconciliationDashboard.tsx` | Memory state reconciliation tool | `/api/memory/reconcile` | Consolidated into `ExecutiveMemoryDashboard.tsx`. |
| 18 | `MemoryStabilityDashboard.tsx` | Memory loss & retention graph | `/api/memory/stability` | Consolidated into `ExecutiveMemoryDashboard.tsx`. |
| 19 | `MetaLearningDashboard.tsx` | Hyper-parameter meta-learning | `/api/brain/meta-learning` | Sub-view inside `LearningBrainDashboard.tsx`. |
| 20 | `MultiObjectiveOptimizationDashboard.tsx` | Pareto multi-objective tuner | `/api/optimization/pareto` | Integrated into `Self-Optimization Blueprint`. |
| 21 | `OptimizationCandidateDashboard.tsx` | Optimization rule candidates | `/api/optimization/candidates` | Integrated into `Self-Optimization Blueprint`. |
| 22 | `OptimizationCouncilDashboard.tsx` | Multi-agent optimization panel | `/api/optimization/council` | Replaced by `ExecutiveCouncilDashboard.tsx`. |
| 23 | `OptimizationCouncilSimulatorDashboard.tsx` | Council simulation sandbox | `/api/optimization/simulate` | Deep simulation sub-view without direct tab key. |
| 24 | `OutcomeValidationDashboard.tsx` | Outcome vs prediction validator | `/api/reality/outcomes` | Replaced by `RealityValidationDashboard.tsx`. |
| 25 | `ProposalGovernanceDashboard.tsx` | Proposal review & voting view | `/api/governance/proposals` | Consolidated inside Strategic Governance. |
| 26 | `ResourceAllocationOptimizerDashboard.tsx` | Budget & computing resource tuner | `/api/revenue/capital/optimize` | Sub-component inside Capital Authority. |
| 27 | `RevenueDecisionIntegrationDashboard.tsx` | Financial decision gate | `/api/revenue/decision` | Merged into Capital Consensus Bridge. |
| 28 | `RevenueGovernanceAuditDashboard.tsx` | Legacy financial audit view | `/api/revenue-audit/*` | Replaced by `RevenueGovernanceReadinessDashboard.tsx`. |
| 29 | `SafetyRegulatorDashboard.tsx` | System fail-safe regulator | `/api/safety/regulate` | Background engine interface, not needed in sidebar. |
| 30 | `SelfOptimizationSandboxDashboard.tsx` | Rule tuning sandbox | `/api/self-optimization/sandbox` | Sub-view inside `Self-Optimization Blueprint`. |
| 31 | `SelfOptimizationScannerDashboard.tsx` | Automated rule scanner | `/api/self-optimization/scan` | Sub-view inside `Self-Optimization Blueprint`. |
| 32 | `StrategicRoadmapDashboard.tsx` | Multi-quarter roadmap timeline | `/api/planner/roadmap` | Replaced by `AutonomousPlannerDashboard.tsx`. |
| 33 | `StrategyOrchestratorDashboard.tsx` | Strategic orchestrator view | `/api/planner/orchestrate` | Consolidated inside Autonomous Planner. |
| 34 | `SystemCertificationAuthorityDashboard.tsx` | System certification issuer | `/api/certification/issue` | Replaced by `CertificationDashboard.tsx`. |
| 35 | `SystemIntegrationDashboard.tsx` | Subsystem integration monitor | `/api/system-audit/verify` | Replaced by `SystemIntegrationAuditDashboard.tsx`. |
| 36 | `TwinSimulationDashboard.tsx` | Twin simulation sub-view | `/api/channel-twin/simulate` | Sub-view inside Channel Twin Dashboard. |

---

## 3. Unreachable REST Endpoints

The following backend endpoints are active in server routers but have no direct frontend UI trigger button or view:

1. `POST /api/memory/flush` — Flushes all stored long-term memory vectors.
2. `POST /api/policy/reset-defaults` — Restores default corporate compliance policies.
3. `POST /api/reconciliation/force-sync` — Forces manual cache invalidation and SQLite table repair.
4. `POST /api/brain/reset-weights` — Resets continuous learning neural weights to baseline seed.
5. `GET /api/system-audit/raw-logs` — Returns unformatted server trace logs in JSON format.
6. `POST /api/revenue/capital/emergency-freeze` — Emergency freeze on all capital disbursements.
7. `GET /api/youtube/raw-token` — Diagnostic OAuth token inspector.
8. `POST /api/predictions/clear-cache` — Clears cached ML prediction model weights.
