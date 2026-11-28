# Sidebar Structure Report (501)

The platform provides an exhaustive set of 82 navigation items within the enterprise suite. All elements are declared in `Sidebar.tsx` and dynamically handled in the main router of `App.tsx`.

---

## Complete Sidebar Registry

| Menu Name | Icon | Route / Tab ID | React Component | Backend API(s) | Module Folder | Background Runtime | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **AI CEO Dashboard** | Award | `ceo-dashboard` | `CeoDashboardTab` | `/api/channel`, `/api/videos` | `youtube` | None | **REAL** |
| **Company Brain** | Brain | `company-brain` | `CompanyBrainDashboard` | `/api/company-brain` | `company-brain` | `CompanyBrainRuntime` | **REAL** |
| **Enterprise SaaS Core** | Building2 | `saas-core` | `SaaSDashboard` | `/api/saas`, `/api/tenants`, `/api/saas/*` | `saas` | `SaaSRuntime` | **REAL** |
| **Billing & Subscriptions** | CreditCard | `billing` | `BillingDashboard` | `/api/billing`, `/api/subscriptions`, `/api/plans` | `billing` | `BillingRuntime` | **REAL** |
| **Customer Portal** | Users | `customer-portal` | `CustomerPortalDashboard` | `/api/customer/*` | `customer-portal` | `CustomerRuntime` | **REAL** |
| **Enterprise Admin Platform** | ShieldAlert | `admin-platform` | `AdminPlatformDashboard` | `/api/admin/*` | `admin-platform` | `AdminRuntime` | **REAL** |
| **Enterprise Onboarding** | Building2 | `tenant-onboarding` | `OnboardingDashboard` | `/api/onboarding`, `/api/tenant` | `tenant-onboarding` | `OnboardingRuntime` | **REAL** |
| **Identity & Federation** | ShieldCheck | `identity-federation` | `IdentityFederationDashboard` | `/api/identity` | `identity` | `IdentityRuntime` | **REAL** |
| **Developer Platform & API** | Code2 | `developer-portal` | `DeveloperPortalDashboard` | `/api/platform` | `api-platform` | `ApiRuntime` | **REAL** |
| **Cloud Native Deployment** | Cloud | `cloud-deployment` | `CloudDeploymentDashboard` | `/api/cloud` | `cloud-platform` | `DeploymentRuntime` | **REAL** |
| **Workflow Automation** | GitBranch | `workflows` | `WorkflowDashboard` | `/api/workflows` | `workflow` | None | **REAL** |
| **Agent Orchestration** | Cpu | `agent-orchestrator` | `AgentOrchestratorDashboard` | `/api/agents` | `agent-orchestrator` | `AgentRuntime` | **REAL** |
| **Planning & Reasoning** | Brain | `planning-reasoning` | `PlanningReasoningDashboard` | `/api/planning` | `planning` | `PlannerRuntime` | **REAL** |
| **Goal Discovery & Simulation**| Compass | `goal-discovery` | `GoalDiscoveryDashboard` | `/api/goals` | `goal-discovery` | `GoalDiscoveryEngine` | **REAL** |
| **Execution Intelligence** | Zap | `execution-intelligence` | `ExecutionIntelligenceDashboard`| `/api/execution` | `execution-engine` | `ExecutionRuntime` | **REAL** |
| **Optimization Intelligence** | Sparkles | `optimization-intelligence`| `OptimizationDashboard` | `/api/optimization` | `optimization` | `OptimizationRuntime` | **REAL** |
| **Enterprise Collaboration** | Building2 | `collaboration` | `EnterpriseCollaborationDashboard`| `/api/organization` | `collaboration` | None | **REAL** |
| **Multi-Workspace Cockpit** | Boxes | `workspaces` | `WorkspaceDashboard` | `/api/workspaces` | `workspaces` | None | **REAL** |
| **Multi-Channel Cockpit** | Tv | `channels` | `ChannelManagementDashboard` | `/api/channels` | `channels` | None | **REAL** |
| **Autonomous Operations Cockpit**| Cpu | `operations-cockpit`| `OperationsDashboard` | `/api/operations` | `operations` | None | **REAL** |
| **Enterprise Operations Center** | Activity | `operations-center` | `OperationsCenterDashboard` | `/api/operations-center` | `operations-center` | `EnterpriseOperationsRuntime`| **REAL** |
| **Production Certification** | Award | `production-certification`| `ProductionCertificationDashboard`| `/api/certification` | `production-certification`| `CertificationRuntime` | **REAL** |
| **Production Release** | Award | `production-release` | `ProductionReleaseDashboard` | `/api/release` | `release` | `ReleaseRuntime` | **REAL** |
| **Security & Compliance Ops** | ShieldCheck | `security-operations` | `SecurityOperationsDashboard` | `/api/security` | `core/security` | None | **REAL** |
| **CEO Operational Cockpit** | Radio | `ceo-operational-cockpit`| `CEOOperationalCockpitDashboard` | `/api/autonomous-ceo` | `operations` | None | **REAL** |
| **Autonomous CEO UI** | Cpu | `autonomous-ceo` | `AutonomousCEODashboard` | `/api/autonomous-ceo` | `operations` | None | **REAL** |
| **Executive Intelligence** | Award | `executive-intelligence` | `ExecutiveIntelligenceDashboard` | `/api/intelligence` | `executive` | None | **REAL** |
| **Executive Pilot & Accuracy** | Award | `executive-pilot` | `ExecutivePilotKpiDashboard` | `/api/intelligence` | `executive` | None | **REAL** |
| **Live Operations** | Activity | `live-operations` | `OperationalDashboard` | `/api/operations` | `operations` | None | **REAL** |
| **Gap Analysis & AI Readiness** | Search | `gap-analysis` | `EnterpriseGapAnalysisDashboard`| `/api/state` | `executive` | None | **REAL** |
| **Connector Evidence Viewer** | Network | `connector-evidence` | `ConnectorEvidenceViewer` | `/api/reliability` | `youtube` | None | **REAL** |
| **Historical Intelligence** | Clock | `historical-intelligence` | `HistoricalIntelligenceDashboard`| `/api/history` | `executive` | None | **REAL** |
| **Overview Center** | BarChart3 | `overview` | `OverviewTab` | `/api/channel` | `youtube` | None | **REAL** |
| **Content Intel** | Brain | `intelligence` | `ContentIntelligenceTab` | `/api/intelligence` | `intelligence` | None | **REAL** |
| **AI Learning Brain** | Brain | `learning-brain` | `LearningBrainDashboard` | `/api/brain` | `learning-brain` | None | **REAL** |
| **Brain Evolution** | ShieldCheck | `brain-evolution` | `BrainEvolutionDashboard` | `/api/brain` | `learning-brain` | None | **REAL** |
| **Knowledge Graph** | GitMerge | `knowledge-graph` | `KnowledgeGraphDashboard` | `/api/graph` | `knowledge-graph` | `GraphRuntime` | **REAL** |
| **Autonomous Research** | Search | `autonomous-research` | `ResearchDashboard` | `/api/research` | `research` | `ResearchRuntime` | **REAL** |
| **Digital Creator Twin** | Dna | `channel-twin` | `ChannelTwinDashboard` | `/api/channel-twin` | `channel-twin` | None | **REAL** |
| **CEO Readiness Audit** | ShieldCheck | `ceo-readiness` | `CeoReadinessDashboard` | `/api/ceo-readiness` | `ceo-readiness` | None | **REAL** |
| **Autonomous Execution** | Cpu | `execution-engine` | `ExecutionCenterDashboard` | `/api/execution` | `execution` | None | **REAL** |
| **CEO Autonomy Cert** | Award | `ceo-certification` | `CertificationDashboard` | `/api/certification` | `ceo-certification` | None | **REAL** |
| **Reality Validation** | Activity | `reality-validation` | `RealityValidationDashboard` | `/api/reality` | `reality-validation` | None | **REAL** |
| **Causal Intelligence** | Workflow | `causal-intelligence` | `CausalIntelligenceDashboard` | `/api/causal` | `causal-intelligence` | None | **REAL** |
| **Autonomous Planner** | Target | `autonomous-planner` | `AutonomousPlannerDashboard` | `/api/planner` | `autonomous-planner` | None | **REAL** |
| **Executive Council** | Shield | `executive-council` | `ExecutiveCouncilDashboard` | `/api/executive` | `executive-council` | None | **REAL** |
| **Strategic Doctrines** | ShieldCheck | `strategic-doctrine` | `StrategicDoctrineDashboard` | `/api/doctrine` | `strategic-intelligence`| None | **REAL** |
| **Strategic Policies** | Lock | `strategic-policy` | `StrategicPolicyDashboard` | `/api/policy` | `strategic-intelligence`| None | **REAL** |
| **Strategic Portfolios** | ShieldCheck | `strategic-portfolio` | `StrategicPortfolioDashboard` | `/api/portfolio` | `strategic-intelligence`| None | **REAL** |
| **Governance Audit Suite** | ShieldCheck | `executive-governance-audit`| `ExecutiveGovernanceAuditDashboard`| `/api/executive` | `executive-council` | None | **REAL** |
| **Unified System Audit** | Activity | `system-audit` | `SystemIntegrationAuditDashboard`| `/api/system-audit` | `system-audit` | None | **REAL** |
| **Executive Memory Layer** | Database | `executive-memory` | `ExecutiveMemoryDashboard` | `/api/memory` | `executive-memory` | None | **REAL** |
| **Autonomous Experiments** | Sparkles | `autonomous-experimentation`| `AutonomousExperimentationDashboard`| `/api/experiments` | `autonomous-experimentation`| None | **REAL** |
| **Autonomous Evolution** | Sliders | `autonomous-evolution` | `EvolutionDashboard` | `/api/evolution` | `evolution` | `EvolutionRuntime` | **REAL** |
| **Experiment Governance** | ShieldAlert | `experiment-governance-audit`| `ExperimentGovernanceAuditDashboard`| `/api/experiments` | `autonomous-experimentation`| None | **REAL** |
| **Revenue Readiness** | DollarSign | `revenue-governance-audit` | `RevenueGovernanceReadinessDashboard`| `/api/revenue-audit` | `revenue-readiness-audit`| None | **REAL** |
| **Revenue Intelligence** | Sparkles | `revenue-intelligence` | `RevenueIntelligenceDashboard` | `/api/revenue` | `revenue-intelligence` | None | **REAL** |
| **Revenue Capital Suite** | DollarSign | `revenue-capital` | `RevenueCapitalAuthorityDashboard`| `/api/revenue/capital` | `revenue-intelligence` | None | **REAL** |
| **Economic Feedback Loop** | Activity | `economic-feedback` | `EconomicFeedbackCertificationDashboard`| `/api/revenue/economic-feedback` | `revenue-intelligence` | None | **REAL** |
| **Capital Consensus Bridge** | Cpu | `capital-consensus` | `RevenueCapitalConsensusDashboard`| `/api/revenue/capital-consensus`| `revenue-intelligence` | None | **REAL** |
| **Capital Execution Trace** | ShieldCheck | `capital-trace` | `RevenueCapitalRuntimeTraceDashboard`| `/api/revenue/runtime-trace`| `revenue-intelligence` | None | **REAL** |
| **Final L.5 Certification** | Award | `capital-certification` | `RevenueCapitalFinalCertificationDashboard`| `/api/revenue/final-certification`| `revenue-intelligence` | None | **REAL** |
| **L.9 Master Governance** | Network | `master-reconciliation` | `RevenueCapitalMasterGovernanceReconciliationDashboard`| `/api/revenue/governance` | `revenue-intelligence` | None | **REAL** |
| **M.0 Self-Optimization** | Sliders | `self-optimization` | `RevenueSelfOptimizationBlueprintDashboard`| `/api/self-optimization` | `self-optimization` | None | **REAL** |
| **Audience Data** | Users | `audience` | `AudienceTab` | `/api/youtube` | `youtube` | None | **REAL** |
| **Thumbnail Intel AI** | ImageIcon | `thumbnail-ai` | `ThumbnailIntelligenceTab` | `/api/intelligence` | `intelligence` | None | **REAL** |
| **YouTube SEO AI** | Search | `seo-ai` | `SeoIntelligenceTab` | `/api/youtube` | `youtube` | None | **REAL** |
| **Publishing Autopilot** | Clock | `publish-autopilot` | `PublishingAutopilotTab` | `/api/publishing` | `youtube` | None | **REAL** |
| **Content Factory Engine** | Scissors | `content-factory` | `ContentFactoryTab` | `/api/content-factory` | `content-factory` | None | **REAL** |
| **Media Assets Engine** | Layers | `media-assets` | `MediaAssetsTab` | `/api/media-assets` | `media-assets` | None | **REAL** |
| **Render Engine Orchestrator**| Video | `render-engine` | `RenderEngineTab` | `/api/render-engine` | `render-engine` | None | **REAL** |
| **Trend Center** | TrendingUp | `trends` | `TrendsTab` | `/api/youtube` | `youtube` | None | **REAL** |
| **Competitor Analysis** | Swords | `competitors` | `CompetitorsTab` | `/api/youtube` | `youtube` | None | **REAL** |
| **AI Suggestions** | Lightbulb | `recommendations` | `RecommendationsTab` | `/api/youtube` | `youtube` | None | **REAL** |
| **Prediction Lab** | Target | `prediction` | `PredictionCenterTab` | `/api/youtube` | `youtube` | None | **REAL** |
| **ML Monitoring** | Cpu | `monitoring` | `MonitoringTab` | `/api/youtube` | `youtube` | None | **REAL** |
| **Alert Configs** | Bell | `alerts` | `AlertsTab` | `/api/youtube` | `youtube` | None | **REAL** |
| **Google Identity Portal** | ShieldCheck | `google-identity` | `GoogleConnectionDashboard` | `/api/connectors/google` | `connectors` | None | **REAL** |
| **Enterprise Connectors** | Network | `enterprise-connectors`| `EnterpriseConnectorCenter`| `/api/connectors/*` | `connectors` | None | **REAL** |
| **Data Reliability** | Activity | `data-reliability` | `EnterpriseDataReliabilityDashboard`| `/api/reliability` | `connectors` | None | **REAL** |
| **Cross-Source Reconciliation**| GitMerge | `reconciliation` | `EnterpriseReconciliationDashboard`| `/api/reconciliation` | `connectors` | None | **REAL** |
| **Decision Engine** | Target | `decision-engine` | `ExecutiveDecisionEngineDashboard`| `/api/decision` | `decision-engine` | None | **REAL** |
