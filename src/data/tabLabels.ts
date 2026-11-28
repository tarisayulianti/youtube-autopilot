/**
 * S1: SATU SUMBER LABEL TAB — sidebar, header, dan tooltip.
 *
 * Masalah yang diperbaiki: label tab hidup di 3 tempat berbeda dan
 * saling bertentangan — Sidebar.tsx (2 array inline, bahkan dengan
 * label berbeda untuk id yang sama), sidebarTooltipRegistry.ts
 * (title tooltip), dan App.tsx (header memakai id mentah + " Workspace",
 * mis. "prediction Workspace", bahkan replace("-", " ") hanya mengganti
 * strip pertama sehingga "one-click-studio" jadi "one-click studio Workspace").
 * Akibatnya satu fitur punya 2-3 nama: "Prediction Lab" vs
 * "Prediction Center", "AI Suggestions" vs "Recommendations Engine",
 * "ML Monitoring" vs "Model Monitoring", dst.
 *
 * Aturan: SEMUA tampilan nama tab WAJIB memakai getTabLabel() dari file
 * ini. Jangan hardcode label tab di komponen lain.
 *
 * Label kanonis dipilih dari sumber yang paling banyak sepakat
 * (peta sidebar docs/observability/93_SIDEBAR_COMPLETE_MAP.md,
 * heading komponen, nama file komponen). Emoji dihapus dari label —
 * ikon lucide di sidebar sudah menjadi penanda visualnya.
 */
export const TAB_LABELS: Record<string, string> = {
  "admin-platform": "Enterprise Admin Platform",
  "agent-orchestrator": "Agent Orchestration",
  "alerts": "Alert Configs",
  "audience": "Audience Data",
  "autonomous-ceo": "Autonomous CEO UI",
  "autonomous-evolution": "Autonomous Evolution",
  "autonomous-experimentation": "Autonomous Experiments",
  "autonomous-planner": "Autonomous Planner",
  "autonomous-research": "Autonomous Research",
  "billing": "Billing & Subscriptions",
  "brain-evolution": "Brain Evolution",
  "capital-certification": "Final L.5 Certification",
  "capital-consensus": "Capital Consensus Bridge",
  "capital-trace": "Capital Execution Trace",
  "causal-intelligence": "Causal Intelligence",
  "ceo-certification": "CEO Autonomy Cert",
  "ceo-dashboard": "AI CEO Dashboard",
  "ceo-operational-cockpit": "CEO Operational Cockpit",
  "ceo-readiness": "CEO Readiness Audit",
  "channel-twin": "Digital Creator Twin",
  "channels": "Multi-Channel Cockpit",
  "cloud-deployment": "Cloud Native Deployment",
  "collaboration": "Enterprise Collaboration",
  "company-brain": "Company Brain",
  "competitors": "Competitor Analysis",
  "connector-evidence": "Connector Evidence Viewer",
  "content-factory": "Content Factory Engine",
  "customer-portal": "Customer Portal",
  "data-reliability": "Data Reliability",
  "decision-engine": "Decision Engine",
  "developer-portal": "Developer Platform & API",
  "economic-feedback": "Economic Feedback Loop",
  "enterprise-connectors": "Enterprise Connectors",
  "execution-engine": "Autonomous Execution",
  "execution-intelligence": "Execution Intelligence",
  "executive-council": "Executive Council",
  "executive-governance-audit": "Governance Audit Suite",
  "executive-intelligence": "Executive Intelligence",
  "executive-memory": "Executive Memory Layer",
  "executive-pilot": "Executive Pilot & Accuracy",
  "experiment-governance-audit": "Experiment Governance",
  "gap-analysis": "Gap Analysis & AI Readiness",
  "goal-discovery": "Goal Discovery & Simulation",
  "google-identity": "Google Identity",
  "historical-intelligence": "Historical Intelligence",
  "identity-federation": "Identity & Federation",
  "intelligence": "Content Intel",
  "knowledge-graph": "Knowledge Graph",
  "learning-brain": "AI Learning Brain",
  "live-operations": "Live Operations",
  "marketplace": "Enterprise Marketplace",
  "master-reconciliation": "L.9 Master Governance",
  "media-assets": "Media Assets Engine",
  "monitoring": "Model Monitoring",
  "one-click-studio": "1-Click Autopilot Studio",
  "operations-center": "Enterprise Operations Center",
  "operations-cockpit": "Autonomous Operations Cockpit",
  "optimization-intelligence": "Optimization Intelligence",
  "overview": "Overview Center",
  "planning-reasoning": "Planning & Reasoning",
  "prediction": "Prediction Center",
  "production-certification": "Production Certification",
  "production-release": "Production Release",
  "publish-autopilot": "Publishing Autopilot",
  "reality-validation": "Reality Validation",
  "recommendations": "Recommendations Engine",
  "reconciliation": "Cross-Source Reconciliation",
  "render-engine": "Render Engine Orchestrator",
  "revenue-capital": "Revenue Capital Suite",
  "revenue-governance-audit": "Revenue Readiness",
  "revenue-intelligence": "Revenue Intelligence",
  "saas-core": "Enterprise SaaS Core",
  "security-operations": "Security & Compliance Ops",
  "self-optimization": "M.0 Self-Optimization",
  "seo-ai": "YouTube SEO AI",
  "strategic-doctrine": "Strategic Doctrines",
  "strategic-policy": "Strategic Policies",
  "strategic-portfolio": "Strategic Portfolios",
  "system-audit": "Unified System Audit",
  "tenant-onboarding": "Enterprise Onboarding",
  "thumbnail-ai": "Thumbnail Intel AI",
  "trends": "Trend Center",
  "workflows": "Workflow Automation",
  "workspaces": "Multi-Workspace Cockpit",
};

/**
 * Label tampil untuk sebuah tab. Id yang tidak dikenal (mis. tab baru
 * yang belum didaftarkan) di-humanize dari id-nya — tidak pernah
 * menampilkan id mentah + " Workspace" seperti header lama.
 */
export function getTabLabel(tabId: string): string {
  const label = TAB_LABELS[tabId];
  if (label) return label;
  return tabId
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

