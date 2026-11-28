# 254 - FILE SIZE AUDIT REPORT

## Executive Summary
This report catalogs file sizes across all TypeScript (`.ts`), React TypeScript (`.tsx`), JSON (`.json`), and Markdown (`.md`) files in the workspace to highlight maintainability risks and token-limit vulnerabilities.

---

## 1. Classification Thresholds
- **Excellent**: `< 300 lines`
- **Warning**: `300 - 700 lines`
- **Critical**: `700 - 1000 lines`
- **Very Critical**: `1000+ lines`

---

## 2. Top 25 Largest `.tsx` Frontend Files

| File Path | Line Count | Status | Primary Complexity Factor |
|-----------|------------|--------|---------------------------|
| `src/components/PublishingAutopilotTab.tsx` | **1,828** | **Very Critical** | Monolithic tab view with inline modals, scheduling forms, & chart views |
| `src/components/ExecutiveKPICommandCenterDashboard.tsx` | **1,099** | **Very Critical** | Comprehensive KPI command center with inline charts & alert panels |
| `src/components/RevenueSelfOptimizationBlueprintDashboard.tsx` | **1,030** | **Very Critical** | Complex multi-tier self-optimization blueprint cockpit |
| `src/components/StrategicPortfolioDashboard.tsx` | **1,006** | **Very Critical** | Multi-asset portfolio allocation & capital reallocation view |
| `src/components/AutonomousPlannerDashboard.tsx` | **1,002** | **Very Critical** | Interactive task & publishing schedule planner |
| `src/components/ExecutiveCouncilDashboard.tsx` | 975 | **Critical** | Multi-member executive council voting & consensus cockpit |
| `src/components/ExecutiveMemoryDashboard.tsx` | 966 | **Critical** | Memory lineage, graph, & audit view |
| `src/components/OutcomeValidationDashboard.tsx` | 925 | **Critical** | Causal outcome validation & hypothesis testing view |
| `src/components/InitiativeLifecycleDashboard.tsx` | 877 | **Critical** | Initiative stage-gate tracking view |
| `src/components/LearningPolicyDashboard.tsx` | 858 | **Critical** | Learning policy & confidence decay configuration view |
| `src/components/RenderEngineTab.tsx` | 847 | **Critical** | Video render timeline & job queue controls |
| `src/components/RevenueIntelligenceDashboard.tsx` | 844 | **Critical** | Commercial analytics & financial forecasting view |
| `src/components/SystemIntegrationAuditDashboard.tsx` | 820 | **Critical** | Integration health & connector verification view |
| `src/components/GoogleConnectionDashboard.tsx` | 816 | **Critical** | OAuth & Workspace credentials management view |
| `src/components/ExecutiveGovernanceAuditDashboard.tsx` | 813 | **Critical** | Governance audit & policy enforcement view |
| `src/components/ContentFactoryTab.tsx` | 813 | **Critical** | Script, voice, & video asset generation workspace |
| `src/components/HistoricalIntelligenceDashboard.tsx` | 808 | **Critical** | Historical snapshot & forecast delta view |
| `src/components/ExecutivePortfolioDashboard.tsx` | 804 | **Critical** | Strategic portfolio allocation view |
| `src/components/MultiObjectiveOptimizationDashboard.tsx` | 778 | **Critical** | Multi-metric Pareto optimization cockpit |
| `src/components/MediaAssetsTab.tsx` | 758 | **Critical** | Asset library, thumbnail generator, & subtitle editor |
| `src/components/EnterpriseDigitalTwinDashboard.tsx` | 753 | **Critical** | Simulation & digital twin channel modeling view |
| `src/components/ChannelTwinDashboard.tsx` | 750 | **Critical** | Channel twin persona & strategy simulator |
| `src/components/ExecutionCenterDashboard.tsx` | 746 | **Critical** | Task execution & pipeline status monitor |
| `src/components/RevenueDecisionIntegrationDashboard.tsx` | 725 | **Critical** | Revenue & decision engine bridge monitor |
| `src/components/DecisionIntelligenceDashboard.tsx` | 719 | **Critical** | Autonomous decision candidate evaluation view |

---

## 3. Top 10 Largest `.ts` Server & Core Files

| File Path | Line Count | Status | Complexity & Risk |
|-----------|------------|--------|-------------------|
| `server/connectors/normalization/enterprise-state-adapter.ts` | **813** | **Critical** | Handles normalization logic for 6 external connectors |
| `server.ts` | **698** | **Warning** | Main Express server entrypoint mounting 30+ routers |
| `server/modules/ceo-certification/certification-score.ts` | **694** | **Warning** | Complex certification scoring algorithms |
| `server/connectors/google/google-routes.ts` | **714** | **Critical** | Comprehensive Google OAuth & API endpoint handler |
| `server/modules/strategic-intelligence/strategy-db.ts` | **580** | **Warning** | Strategy persistence & initial seeds |
| `server/modules/render-engine/render-engine.ts` | **542** | **Warning** | FFmpeg execution & composition pipeline |
| `server/modules/self-learning/learning-engine.ts` | **510** | **Warning** | Feedback loop & strategy optimization engine |
| `server/modules/youtube/resumable-uploader.ts` | **485** | **Warning** | Chunked upload handler & status polling |
| `server/modules/memory/memory-db.ts` | **460** | **Warning** | Permanent memory database layer |
| `server/modules/memory/memory-search.ts` | **380** | **Warning** | Semantic search & CEO query synthesizer |

---

## 4. Top Largest Markdown & JSON Files

| File Path | Line Count | Type | Description |
|-----------|------------|------|-------------|
| `docs/architecture/SYSTEM_ARCHITECTURE.md` | 551 | Markdown | System Master Architecture Specification |
| `docs/architecture/MODULE_REGISTRY.md` | 537 | Markdown | Master Module Registry Document |
| `package.json` | 112 | JSON | Project Manifest & Dependencies |
| `tsconfig.json` | 38 | JSON | TypeScript Configuration |

---

## 5. File Size Distribution & Overall Summary
- **Total Workspace Source Files**: 936 TS/TSX files
- **Files > 1,000 Lines**: 5 files (0.5%)
- **Files 700 - 1,000 Lines**: 21 files (2.2%)
- **Files 300 - 700 Lines**: 142 files (15.2%)
- **Files < 300 Lines**: 768 files (82.1%)

---

## 6. Action Plan
- **P1**: Refactor files exceeding 1,000 lines into modular sub-components.
- **P2**: Break down 700-1000 line components into sub-folder component groups.
