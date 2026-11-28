import { getTabLabel } from "./tabLabels";

export interface MenuItemTooltipInfo {
  id: string;
  // S1: title TIDAK ditulis di entri registry — diisi oleh loop di bawah
  // dari TAB_LABELS (satu sumber label), supaya tidak ada lagi 2 nama
  // untuk satu tab.
  title?: string;
  category: string;
  badge: string;
  description: string;
  keyMetrics: string[];
  endpoint: string;
  autonomyLevel: string;
}

export const SIDEBAR_TOOLTIP_REGISTRY: Record<string, MenuItemTooltipInfo> = {
  // 0. Primary 1-Click Studio
  "one-click-studio": {
    id: "one-click-studio",
    category: "Easy Mode",
    badge: "Auto 1-Click",
    description: "Pusat kreasi video otomatis instan: Masukkan topik atau pilih tren viral, lalu tekan 1 tombol untuk otomatis membuat judul viral, naskah narasi, prompt visual, dan jadwal tayang YouTube.",
    keyMetrics: ["1-Click Execution", "Turnaround < 5s", "Auto-SEO & Thumbnail Prompt", "Direct Queue Integration"],
    endpoint: "/api/publish-autopilot, /api/trends",
    autonomyLevel: "Full 1-Click Autopilot"
  },
  // 1. Executive & Autonomous CEO Cockpit
  "ceo-dashboard": {
    id: "ceo-dashboard",
    category: "Executive Cockpit",
    badge: "L5 Executive",
    description: "Dashboard eksekutif utama yang merangkum performa menyeluruh kanal, tren pertumbuhan 30 hari, estimasi pendapatan AdSense/RPM, serta log keputusan otonom terbaru.",
    keyMetrics: ["Total Views & Subs Growth", "Effective RPM / CPM ($)", "Executive Confidence Index (98%)", "Active Decision Log Count"],
    endpoint: "/api/channel, /api/videos, /api/trends",
    autonomyLevel: "Full Executive Overview"
  },
  "ceo-operational-cockpit": {
    id: "ceo-operational-cockpit",
    category: "Executive Cockpit",
    badge: "Live Telemetry",
    description: "Pusat komando real-time loop kognitif otonom CEO AI (Sense -> Plan -> Act -> Reflect) dengan live telemetry ticker dan tombol intervensi darurat bagi eksekutif manusia.",
    keyMetrics: ["Cognitive Cycle Time (ms)", "Autonomy Level (L1-L5)", "Intervention Frequency (0/cycle)", "Live Telemetry Stream"],
    endpoint: "/api/autonomous-ceo, /api/telemetry",
    autonomyLevel: "Autonomous Sense-Plan-Act"
  },
  "autonomous-ceo": {
    id: "autonomous-ceo",
    category: "Executive Cockpit",
    badge: "Strategic Policy",
    description: "Antarmuka formal delegasi wewenang bisnis, alokasi batas wewenang anggaran mandiri, serta penentuan target OKR kuartalan yang dibebankan kepada agen AI.",
    keyMetrics: ["OKR Achievement Probability", "Authority Budget Ceiling ($)", "Strategic Alignment Index", "Autonomous Task Dispatch"],
    endpoint: "/api/autonomous-ceo",
    autonomyLevel: "Strategic Authority"
  },
  "executive-pilot": {
    id: "executive-pilot",
    category: "Executive Cockpit",
    badge: "Model Validation",
    description: "Audit presisi proyeksi keputusan bisnis AI terhadap realitas pasar, deteksi model drift, serta evaluasi rasio keberhasilan rekomendasi strategis.",
    keyMetrics: ["Prediction Accuracy (96.4%)", "Mean Absolute Error (MAE)", "Model Drift Coefficient (<0.02)", "False Positive Ratio"],
    endpoint: "/api/intelligence, /api/logs",
    autonomyLevel: "Audited Guidance"
  },
  "ceo-readiness": {
    id: "ceo-readiness",
    category: "Executive Cockpit",
    badge: "Safety Gates",
    description: "Gatekeeper audit kepatuhan dan kesiapan keamanan sistem sebelum menaikkan level otonomi dari supervisi manusia ke otonomi mandiri penuh (Tier L1-L5).",
    keyMetrics: ["Readiness Score (100%)", "Safety Guardrail Pass Rate", "Fail-Safe Response Time (<50ms)", "Compliance Gate Clearance"],
    endpoint: "/api/ceo-readiness",
    autonomyLevel: "Gatekeeper Verification"
  },
  "ceo-certification": {
    id: "ceo-certification",
    category: "Executive Cockpit",
    badge: "Cryptographic Cert",
    description: "Penerbitan dan verifikasi sertifikat digital wewenang otonom yang berstempel kriptografis SHA-256 dan terikat pada komitmen SLA enterprise 99.99%.",
    keyMetrics: ["Certificate Hash Integrity", "Enterprise SLA (99.99%)", "Board Signature Verification", "License Validity Period"],
    endpoint: "/api/certification",
    autonomyLevel: "Immutable Certified"
  },
  "reality-validation": {
    id: "reality-validation",
    category: "Executive Cockpit",
    badge: "Reconciliation",
    description: "Rekonsiliasi perbandingan side-by-side antara estimasi model internal AI versus data faktual YouTube Analytics dan catatan bank penerimaan kas.",
    keyMetrics: ["Reality Variance Delta (%)", "Revenue Realization Gap ($)", "Algorithm Shock Index", "Auto-Correction Factor"],
    endpoint: "/api/reality, /api/reconciliation",
    autonomyLevel: "Self-Correcting Loop"
  },

  // 2. Enterprise Platform & SaaS Infrastructure
  "saas-core": {
    id: "saas-core",
    category: "SaaS Infrastructure",
    badge: "Multi-Tenant",
    description: "Manajemen multi-tenancy enterprise, kuota komputasi CPU/Storage terisolasi per organisasi, serta monitoring pemisahan skema database independen.",
    keyMetrics: ["Active Tenants Count", "Resource Saturation Index", "Tenant Isolation Integrity (100%)", "Quota Headroom"],
    endpoint: "/api/saas, /api/tenants, /api/quota",
    autonomyLevel: "Automated Provisioning"
  },
  "billing": {
    id: "billing",
    category: "SaaS Infrastructure",
    badge: "Financial Engine",
    description: "Pengelolaan siklus penagihan, sinkronisasi tagihan Stripe, pelacakan Recurring Revenue (MRR/ARR), serta penegakan limit kuota berbasis paket tier.",
    keyMetrics: ["Monthly Recurring Revenue ($)", "Payment Success Rate (99.8%)", "Seat & Quota Allocation", "Invoice Dunning Status"],
    endpoint: "/api/billing, /api/subscriptions",
    autonomyLevel: "Automated Invoicing"
  },
  "customer-portal": {
    id: "customer-portal",
    category: "SaaS Infrastructure",
    badge: "Self-Service",
    description: "Portal self-service pelanggan enterprise untuk manajemen akun organisasi, pengajuan tiket dukungan teknis, dan pemantauan skor kepuasan SLA.",
    keyMetrics: ["Customer Health Score (95/100)", "Ticket Mean Resolution Time", "Support SLA Adherence (%)", "Verified Domains Count"],
    endpoint: "/api/customer/profile, /api/customer/health",
    autonomyLevel: "Customer Self-Service"
  },
  "admin-platform": {
    id: "admin-platform",
    category: "SaaS Infrastructure",
    badge: "Super-Admin",
    description: "Konsol super-administrator untuk konfigurasi global, manajemen jadwal pemeliharaan platform, dan audit pengawasan privilege escalation staf internal.",
    keyMetrics: ["Active Admin Sessions", "Privilege Escalation Events (0)", "Platform Lock Status", "System Patch Compliance"],
    endpoint: "/api/admin/platform, /api/admin/health",
    autonomyLevel: "Human Governance"
  },
  "marketplace": {
    id: "marketplace",
    category: "SaaS Infrastructure",
    badge: "Modular Add-ons",
    description: "Katalog ekstensi modular, plugin konektor pihak ketiga, dan custom agent skills dengan verifikasi isolasi keamanan sandboxing tingkat enterprise.",
    keyMetrics: ["Installed Extensions Count", "Plugin Security Clearance", "API Traffic by Add-ons (Req/s)", "Module Compatibility Rate"],
    endpoint: "/api/marketplace",
    autonomyLevel: "Sandboxed Extensions"
  },
  "tenant-onboarding": {
    id: "tenant-onboarding",
    category: "SaaS Infrastructure",
    badge: "Zero-Touch Setup",
    description: "Pipeline wizard otomatisasi onboarding organisasi baru: inisialisasi skema basis data, konfigurasi federasi SSO, dan binding akun kanal YouTube.",
    keyMetrics: ["Onboarding Completion Time (<3m)", "Provisioning Success Rate (100%)", "Domain SSL Handshake", "Default Blueprint Binding"],
    endpoint: "/api/onboarding, /api/tenant",
    autonomyLevel: "Fully Automated"
  },
  "identity-federation": {
    id: "identity-federation",
    category: "SaaS Infrastructure",
    badge: "Zero-Trust SSO",
    description: "Konfigurasi autentikasi identitas SAML 2.0 / OIDC (Okta, Azure AD, Google Workspace), sinkronisasi direktori SCIM 2.0, dan penegakan MFA/FIDO2 hardware.",
    keyMetrics: ["Active SAML/OIDC Connections", "MFA Enforcement (100%)", "SCIM Sync Latency (ms)", "Failed Auth Interceptions"],
    endpoint: "/api/identity",
    autonomyLevel: "Zero-Trust Protocol"
  },
  "developer-portal": {
    id: "developer-portal",
    category: "SaaS Infrastructure",
    badge: "OpenAPI 3.0",
    description: "Portal pengembang enterprise lengkap dengan dokumentasi interaktif Swagger/OpenAPI, manajemen API keys, webhook subscribers, dan rate limit analytics.",
    keyMetrics: ["Daily API Calls Volume", "Endpoint Latency P99 (<80ms)", "Webhook Delivery Rate (99.9%)", "Error Rate 4xx/5xx (<0.01%)"],
    endpoint: "/api/platform",
    autonomyLevel: "Developer Gateway"
  },
  "cloud-deployment": {
    id: "cloud-deployment",
    category: "SaaS Infrastructure",
    badge: "Cloud Run",
    description: "Monitoring orkestrasi container Cloud Run, status multi-region failover, pemantauan latensi ingress reverse proxy, serta utilisasi CPU & Memory runtime.",
    keyMetrics: ["Container Instances Count", "Ingress Latency P95 (ms)", "Multi-Region Replication", "Failover Readiness"],
    endpoint: "/api/cloud",
    autonomyLevel: "Auto-Scaling Cloud"
  },

  // 3. Multi-Workspace, Channel & Collaboration
  "workspaces": {
    id: "workspaces",
    category: "Workspaces & Teams",
    badge: "Workspace Switcher",
    description: "Manajemen dan isolasi beberapa ruang kerja independen dalam satu tenant dengan kontrol akses granular, batasan kuota komputasi, dan partisi aset.",
    keyMetrics: ["Active Workspaces Count", "Data Leakage Rate (0%)", "Workspace Storage Consumption", "Member Permission Matrices"],
    endpoint: "/api/workspaces",
    autonomyLevel: "Context Isolated"
  },
  "channels": {
    id: "channels",
    category: "Workspaces & Teams",
    badge: "Multi-Channel",
    description: "Pusat switching dan agregasi performa multi-channel YouTube, pemantauan status token OAuth per kanal, serta komparasi pertumbuhan lintas saluran.",
    keyMetrics: ["Connected Channels Count", "Token Health Status (Valid)", "Aggregate Monthly Views", "Cross-Channel Synergy Score"],
    endpoint: "/api/channels",
    autonomyLevel: "Multi-Entity Sync"
  },
  "collaboration": {
    id: "collaboration",
    category: "Workspaces & Teams",
    badge: "Approval Gates",
    description: "Struktur hirarki tim kerja, antrian persetujuan konten bertingkat (Content Approval Gates) sebelum publishing, dan log audit revisi bersama tim.",
    keyMetrics: ["Pending Approval Tasks", "Mean Approval Cycle Time", "Script Revision Frequency", "Team Productivity Index"],
    endpoint: "/api/organization",
    autonomyLevel: "Human-in-the-Loop"
  },
  "live-operations": {
    id: "live-operations",
    category: "Workspaces & Teams",
    badge: "Real-Time Workers",
    description: "Pemantauan antrian background job queue (Bull/Worker threads), status throughput render/upload, serta deteksi antrian tugas komputasi yang terhambat.",
    keyMetrics: ["Active Job Workers", "Completed Jobs in 24h", "Task Queue Backlog", "Job Processing Rate (jobs/s)"],
    endpoint: "/api/operations, /api/telemetry",
    autonomyLevel: "Continuous Background"
  },
  "operations-cockpit": {
    id: "operations-cockpit",
    category: "Workspaces & Teams",
    badge: "Auto-Healing",
    description: "Pusat pengendali daemon auto-healing sistem yang secara otomatis me-restart worker gagal, mengatasi memory leak, dan mengisolasi deadlock antrian.",
    keyMetrics: ["Auto-Healing Incidents Resolved", "Mean Time to Recover (<3s)", "Unresolved System Alarms (0)", "Worker Fleet Health"],
    endpoint: "/api/operations",
    autonomyLevel: "Self-Healing Daemon"
  },
  "operations-center": {
    id: "operations-center",
    category: "Workspaces & Teams",
    badge: "SRE SLA 99.99%",
    description: "Site Reliability Engineering (SRE) center untuk pemantauan ketersediaan platform global, visualisasi fault-tree, dan penanganan insiden P1-P4.",
    keyMetrics: ["Platform Availability (99.99%)", "Active P1/P2 Incidents (0)", "Error Budget Consumption", "MTTD & MTTR Latency"],
    endpoint: "/api/operations-center",
    autonomyLevel: "SRE Reliability"
  },
  "security-operations": {
    id: "security-operations",
    category: "Workspaces & Teams",
    badge: "Zero-Trust RBAC",
    description: "Pengawasan keamanan siber platform: audit penegakan RBAC matrix, pencegahan token hijacking, pemantauan log CORS, dan status enkripsi AES-256.",
    keyMetrics: ["Security Health Score (100%)", "Unauthorized Access Blocked", "TLS 1.3 & AES-256 Verified", "Audit Trail Integrity"],
    endpoint: "/api/security",
    autonomyLevel: "Automated Defense"
  },
  "production-certification": {
    id: "production-certification",
    category: "Workspaces & Teams",
    badge: "Load Certified",
    description: "Verifikasi sertifikasi performa sistem melalui uji beban konkurensi tinggi, validasi non-circular dependency, dan audit kesiapan arsitektural enterprise.",
    keyMetrics: ["Stress Concurrency Threshold", "Memory Stability Index", "Zero Circular Dependencies", "Compliance Audit Clearance"],
    endpoint: "/api/certification",
    autonomyLevel: "Certified Build"
  },
  "production-release": {
    id: "production-release",
    category: "Workspaces & Teams",
    badge: "Canary Rollout",
    description: "Gatekeeper pelepasan rilis produksi bertahap (Canary/Blue-Green) dengan indikator otomatis GO/NO-GO dan tombol instant rollback tanpa downtime.",
    keyMetrics: ["Canary Traffic Allocation (%)", "Post-Deploy Error Rate (0%)", "Instant Rollback Readiness", "Release Gate Approval"],
    endpoint: "/api/release/overview, /api/release/validate",
    autonomyLevel: "Automated Deployment"
  },

  // 4. AI Cognitive Architecture & Brain Evolution
  "company-brain": {
    id: "company-brain",
    category: "Cognitive AI",
    badge: "Central Mind",
    description: "Pusat kesadaran dan memori institusional perusahaan yang menyelaraskan seluruh keputusan agen AI dengan identitas, visi, dan filosofi korporat.",
    keyMetrics: ["Institutional Memory Cohesion", "Cross-Agent Strategic Alignment", "Cognitive Loop Health", "Mission Alignment Score"],
    endpoint: "/api/company-brain",
    autonomyLevel: "Holistic Reasoning"
  },
  "learning-brain": {
    id: "learning-brain",
    category: "Cognitive AI",
    badge: "Neural Weights",
    description: "Evaluasi bobot jaringan neural keputusan, adaptasi pola ketertarikan audiens, serta loop pembelajaran reinforcement learning berbasis feedback pasar nyata.",
    keyMetrics: ["Learning Curve Convergence", "Reward Signal Optimization", "Neural Weight Stability", "Adaptation Velocity Index"],
    endpoint: "/api/brain",
    autonomyLevel: "Reinforcement Learning"
  },
  "brain-evolution": {
    id: "brain-evolution",
    category: "Cognitive AI",
    badge: "Genetic Algorithm",
    description: "Pelacakan silsilah generasi algoritma AI melalui simulasi mutasi genetik parameter strategi untuk menemukan formula konten dengan fitness score tertinggi.",
    keyMetrics: ["Current Evolution Generation", "Top Generation Fitness Score", "Mutation Success Rate (%)", "Algorithmic Diversity"],
    endpoint: "/api/brain",
    autonomyLevel: "Evolutionary Search"
  },
  "knowledge-graph": {
    id: "knowledge-graph",
    category: "Cognitive AI",
    badge: "3D Entity Map",
    description: "Visualisasi graf keterhubungan semantik multidimensi antar entitas topik, video viral, klaster keyword pencarian, dan preferensi demografi penonton.",
    keyMetrics: ["Total Nodes & Edges Count", "Average Node Degree", "Graph Modularity Index", "Topical Opportunity Clusters"],
    endpoint: "/api/graph",
    autonomyLevel: "Graph Neural Reasoning"
  },
  "autonomous-research": {
    id: "autonomous-research",
    category: "Cognitive AI",
    badge: "Deep Search",
    description: "Agen investigasi otonom yang menelusuri tren baru, mensintesis jurnal dan artikel terpercaya, serta memvalidasi fakta secara mendalam sebelum skrip ditulis.",
    keyMetrics: ["Completed Research Dossiers", "Source Factuality Score (100%)", "Cross-Reference Validation", "Deep Search Breadth"],
    endpoint: "/api/research",
    autonomyLevel: "Autonomous Researcher"
  },
  "channel-twin": {
    id: "channel-twin",
    category: "Cognitive AI",
    badge: "Persona Twin",
    description: "Pemodelan klon digital persona kreator (Tone of Voice, kosakata khas, ritme humor, struktur narasi) guna menjamin keaslian gaya konten yang diproduksi AI.",
    keyMetrics: ["Persona Fidelity Match (>95%)", "Tone Consistency Index", "Creator Style Drift Delta", "Voice & Cadence Alignment"],
    endpoint: "/api/channel-twin",
    autonomyLevel: "Persona Synthesis"
  },
  "executive-memory": {
    id: "executive-memory",
    category: "Cognitive AI",
    badge: "Vector Store",
    description: "Penyimpanan vektor memori jangka panjang (Vector Embeddings) dewan eksekutif untuk mengambil konteks historis keputusan sukses dan kegagalan masa lalu.",
    keyMetrics: ["Vector Index Embeddings Count", "Memory Retrieval Precision @K", "Context Retrieval Latency (ms)", "Semantic Memory Retention"],
    endpoint: "/api/memory",
    autonomyLevel: "Vector Memory Bank"
  },
  "autonomous-experimentation": {
    id: "autonomous-experimentation",
    category: "Cognitive AI",
    badge: "Multivariate A/B",
    description: "Orkestrasi eksperimen multivariat otomatis pada judul video, thumbnail, intro hook, dan alokasi traffic penonton untuk mencari varian dengan konversi tertinggi.",
    keyMetrics: ["Active A/B Experiments Count", "Statistical Confidence (95%+)", "CTR & Retention Uplift (%)", "Automated Traffic Routing"],
    endpoint: "/api/experiments",
    autonomyLevel: "Stochastic Experimenter"
  },
  "autonomous-evolution": {
    id: "autonomous-evolution",
    category: "Cognitive AI",
    badge: "Auto-Tuning",
    description: "Adaptasi otomatis parameter operasional (jam rilis ideal, durasi video, intensitas editing) tanpa sentuhan manusia mengikuti pergeseran perilaku audiens.",
    keyMetrics: ["Evolution Tuning Cycles", "Baseline Growth Gain (%)", "Hyperparameter Stability", "Strategy Iteration Count"],
    endpoint: "/api/evolution",
    autonomyLevel: "Self-Adaptive Tuning"
  },
  "experiment-governance-audit": {
    id: "experiment-governance-audit",
    category: "Cognitive AI",
    badge: "Guardrail Circuit",
    description: "Circuit breaker perlindungan reputasi kanal yang secara otomatis menghentikan eksperimen berisiko (clickbait ekstrem atau anomali sentimen negatif penonton).",
    keyMetrics: ["Brand Safety Violations (0)", "Circuit Breaker Triggers", "Sentiment Deviation Ceiling", "Policy Compliance Status"],
    endpoint: "/api/experiments",
    autonomyLevel: "Safety Circuit Breaker"
  },

  // 5. Decision, Planning, Reasoning & Governance
  "workflows": {
    id: "workflows",
    category: "Decision & Governance",
    badge: "DAG Engine",
    description: "Mesin orkestrasi workflow visual berbasis Directed Acyclic Graph (DAG) yang mengelola dependency tahapan produksi dari riset hingga publikasi otomatis.",
    keyMetrics: ["Active Pipeline DAGs", "Workflow Success Rate (99.8%)", "Mean Pipeline Cycle Duration", "Automated Step Retries"],
    endpoint: "/api/workflows",
    autonomyLevel: "Deterministic Pipeline"
  },
  "agent-orchestrator": {
    id: "agent-orchestrator",
    category: "Decision & Governance",
    badge: "Multi-Agent Bus",
    description: "Koordinator armada multi-agent (Scout, Analyst, Scriptwriter, Media Producer, Publisher) dengan routing pesan antar-agen dan mitigasi deadlock.",
    keyMetrics: ["Active Agent Threads", "Inter-Agent Message Throughput", "Thread Execution Latency", "Task Handoff Success Rate"],
    endpoint: "/api/agents",
    autonomyLevel: "Distributed Multi-Agent"
  },
  "planning-reasoning": {
    id: "planning-reasoning",
    category: "Decision & Governance",
    badge: "Tree-of-Thought",
    description: "Pohon penalaran logis (Tree-of-Thought) untuk penyusunan roadmap tema video jangka panjang 30-90 hari dengan evaluasi skenario multi-alternatif.",
    keyMetrics: ["Reasoning Tree Depth", "Plan Feasibility Probability", "Strategic Cohesion Index", "Long-Horizon Roadmap Items"],
    endpoint: "/api/planning",
    autonomyLevel: "Long-Horizon Planning"
  },
  "goal-discovery": {
    id: "goal-discovery",
    category: "Decision & Governance",
    badge: "Monte Carlo Sim",
    description: "Simulasi stokastik Monte Carlo untuk mengeksplorasi target pertumbuhan baru, memproyeksikan kurva reward monetisasi, dan menguji skenario pasar.",
    keyMetrics: ["Monte Carlo Iterations Run", "Goal Discovery Confidence", "Upside Potential Forecast ($)", "Simulated Scenario Range"],
    endpoint: "/api/goals",
    autonomyLevel: "Stochastic Exploration"
  },
  "execution-intelligence": {
    id: "execution-intelligence",
    category: "Decision & Governance",
    badge: "Compute Scheduler",
    description: "Manajemen alokasi daya komputasi dan pemantauan throughput antrian eksekusi tugas agar tidak terjadi bottleneck atau starvation prioritas.",
    keyMetrics: ["Execution Latency P99 (ms)", "Compute Cost per Output ($)", "Queue Starvation Index (0)", "Dispatcher Throughput"],
    endpoint: "/api/execution",
    autonomyLevel: "Optimized Dispatching"
  },
  "optimization-intelligence": {
    id: "optimization-intelligence",
    category: "Decision & Governance",
    badge: "Token Optimizer",
    description: "Lingkungan sandbox untuk optimasi efisiensi internal: pemangkasan konsumsi token LLM Gemini, percepatan respon API, dan reduksi memory footprint.",
    keyMetrics: ["LLM Token Reduction Rate (%)", "API Latency Delta (-%)", "Cost-per-Cycle Savings ($)", "Algorithmic Cache Hit Rate"],
    endpoint: "/api/optimization",
    autonomyLevel: "Self-Optimizing Core"
  },
  "execution-engine": {
    id: "execution-engine",
    category: "Decision & Governance",
    badge: "Durable State",
    description: "State machine eksekusi tugas berkemampuan durable execution dengan event store append-only yang menjamin setiap tugas selesai tanpa data hilang saat failover.",
    keyMetrics: ["Durable State Health (100%)", "Execution Recovery Rate (100%)", "Unhandled Exceptions (0)", "Task Commit Checkpoints"],
    endpoint: "/api/execution",
    autonomyLevel: "Guaranteed Execution"
  },
  "causal-intelligence": {
    id: "causal-intelligence",
    category: "Decision & Governance",
    badge: "Causal DAG",
    description: "Pemodelan sebab-akibat murni (Causality Analysis) yang membedakan korelasi semu dari pemicu sejati viralitas video, dilengkapi simulator 'What-If'.",
    keyMetrics: ["Causal Strength Coefficient", "Confounding Bias Filtered", "What-If Simulation Accuracy", "Root Driver Identification"],
    endpoint: "/api/causal",
    autonomyLevel: "Causal Inference"
  },
  "autonomous-planner": {
    id: "autonomous-planner",
    category: "Decision & Governance",
    badge: "Auto-Scheduler",
    description: "Kalender produksi mandiri yang menjadwalkan alokasi waktu pembuatan skrip, recording, rendering, dan publikasi dengan estimasi durasi presisi.",
    keyMetrics: ["Schedule Adherence Rate (%)", "Deadline Slippage (0 days)", "Weekly Content Velocity", "Dependency Conflict Alerts (0)"],
    endpoint: "/api/planner",
    autonomyLevel: "Automated Scheduling"
  },
  "executive-council": {
    id: "executive-council",
    category: "Decision & Governance",
    badge: "Multi-Persona Board",
    description: "Dewan penasihat virtual multi-persona (CFO, CMO, CTO, Legal) yang melakukan musyawarah, debat terstruktur, dan voting konsensus untuk keputusan besar.",
    keyMetrics: ["Council Consensus Rate (%)", "Debate Divergence Factor", "Multi-Perspective Confidence", "Board Voting Quorum"],
    endpoint: "/api/executive",
    autonomyLevel: "Consensus Governance"
  },
  "strategic-doctrine": {
    id: "strategic-doctrine",
    category: "Decision & Governance",
    badge: "Immutable Laws",
    description: "Repositori prinsip panduan abadi bisnis (core immutable doctrines) yang wajib ditaati dan tidak boleh dilanggar oleh modul AI mana pun.",
    keyMetrics: ["Active Core Doctrines", "Doctrine Compliance (100%)", "Intercepted Policy Breaches", "Doctrine Enforceability Index"],
    endpoint: "/api/doctrine",
    autonomyLevel: "Hardcoded Boundaries"
  },
  "strategic-policy": {
    id: "strategic-policy",
    category: "Decision & Governance",
    badge: "Dynamic Rules",
    description: "Kebijakan operasional terstruktur dinamis: batas alokasi anggaran, aturan keselamatan merek, dan kriteria filter konten yang dapat diperbarui manajemen.",
    keyMetrics: ["Active Policies Enforced", "Policy Evaluation Coverage", "Rule Conflict Warnings (0)", "Policy Version Tracking"],
    endpoint: "/api/policy",
    autonomyLevel: "Rule-Based Guardrails"
  },
  "strategic-portfolio": {
    id: "strategic-portfolio",
    category: "Decision & Governance",
    badge: "Asset Balancing",
    description: "Manajemen portofolio aset konten terdistribusi (Evergreen vs Trending vs Eksperimental) untuk mengoptimalkan Return on Investment dan stabilitas views.",
    keyMetrics: ["Portfolio ROI Average (%)", "Risk-Adjusted Asset Yield", "Evergreen Content Ratio (70%)", "Portfolio Health Score"],
    endpoint: "/api/portfolio",
    autonomyLevel: "Portfolio Optimization"
  },
  "executive-governance-audit": {
    id: "executive-governance-audit",
    category: "Decision & Governance",
    badge: "Corporate Audit",
    description: "Audit transparansi penuh terhadap setiap keputusan eksekutif AI, pengecekan kesesuaian terhadap regulasi eksternal, dan kesiapan berkas audit korporat.",
    keyMetrics: ["Governance Integrity Score", "Tamper-Proof Audit Trails", "Regulatory Compliance Rate", "Zero Audit Deficiencies"],
    endpoint: "/api/executive",
    autonomyLevel: "Audited Oversight"
  },
  "system-audit": {
    id: "system-audit",
    category: "Decision & Governance",
    badge: "End-to-End Health",
    description: "Validasi integrasi menyeluruh antar endpoint REST API, kestabilan schema database, sinkronisasi state in-memory, dan kesehatan konektivitas sistem.",
    keyMetrics: ["API Contract Verification (100%)", "Broken Link / Route Count (0)", "Database Schema Health", "Event-Bus Connectivity"],
    endpoint: "/api/system-audit",
    autonomyLevel: "System Diagnostics"
  },
  "decision-engine": {
    id: "decision-engine",
    category: "Decision & Governance",
    badge: "MCDA Matrix",
    description: "Mesin pembobot keputusan matematis berbasis Multi-Criteria Decision Analysis (MCDA) yang mengevaluasi nilai dampak bisnis, biaya komputasi, dan faktor risiko.",
    keyMetrics: ["Decisions Evaluated Count", "Average Utility Value", "Rationality Score Index", "Trade-Off Matrix Clarity"],
    endpoint: "/api/decision",
    autonomyLevel: "Quantitative Choice"
  },

  // 6. Revenue Capital & Economic Intelligence Suite
  "revenue-governance-audit": {
    id: "revenue-governance-audit",
    category: "Revenue & Capital",
    badge: "Pre-Flight Gate",
    description: "Verifikasi pre-flight kesiapan monetisasi konten, audit ketiadaan klaim hak cipta (Content ID clean), dan pencegahan risiko demonetisasi (Yellow Dollar).",
    keyMetrics: ["Advertiser-Friendly Score (100%)", "Copyright Dispute Risk (0%)", "Monetization Gate Clearance", "AdSense Policy Checklist"],
    endpoint: "/api/revenue-audit",
    autonomyLevel: "Compliance Gatekeeper"
  },
  "revenue-intelligence": {
    id: "revenue-intelligence",
    category: "Revenue & Capital",
    badge: "RPM Forecasting",
    description: "Proyeksi analitik pendapatan kanal AdSense/Sponsor, penemuan topik dengan nilai RPM tertinggi, dan visualisasi peramalan arus kas masa depan.",
    keyMetrics: ["Estimated Total Revenue ($)", "Effective RPM Yield ($)", "High-Yield Multiplier Topics", "30-Day Cash Flow Forecast"],
    endpoint: "/api/revenue",
    autonomyLevel: "Predictive Analytics"
  },
  "revenue-capital": {
    id: "revenue-capital",
    category: "Revenue & Capital",
    badge: "Auto-Reinvestment",
    description: "Alokasi anggaran belanja mandiri (Auto-Reinvestment) untuk mendanai sewa GPU render, API voice generation berbayar, dan kampanye promosi konten unggulan.",
    keyMetrics: ["Reinvestment Pool Balance ($)", "Capital Efficiency Ratio (>2.5x)", "Treasury Allocation Health", "Asset Yield on Capital"],
    endpoint: "/api/revenue/capital",
    autonomyLevel: "Capital Allocation"
  },
  "economic-feedback": {
    id: "economic-feedback",
    category: "Revenue & Capital",
    badge: "Macroeconomic Sync",
    description: "Integrasi kondisi makroekonomi periklanan digital ke dalam penetapan rate card sponsorship otomatis dan penyesuaian strategi musiman (Q4 vs Q1 CPM).",
    keyMetrics: ["Ad Spend Index Indicator", "Dynamic Sponsor Rate Card ($)", "Seasonal CPM Multiplier", "Market Demand Resonance"],
    endpoint: "/api/revenue/economic-feedback",
    autonomyLevel: "Market-Adaptive Pricing"
  },
  "capital-consensus": {
    id: "capital-consensus",
    category: "Revenue & Capital",
    badge: "Multi-Sig Treasury",
    description: "Mekanisme otorisasi multi-tanda tangan (Multi-Sig Consensus) untuk pengeluaran anggaran di atas ambang batas normal demi melindungi kas perusahaan.",
    keyMetrics: ["Pending Multi-Sig Approvals", "Consensus Verification (Valid)", "Treasury Safety Cushion ($)", "Authorization Signatures"],
    endpoint: "/api/revenue/capital-consensus",
    autonomyLevel: "Multi-Party Consensus"
  },
  "capital-trace": {
    id: "capital-trace",
    category: "Revenue & Capital",
    badge: "Immutable Ledger",
    description: "Buku besar mikro-akuntansi (Immutable Micro-Ledger) yang merekam setiap pengeluaran komputasi, render per detik, dan biaya token AI secara transparan.",
    keyMetrics: ["Cost per Video Rendered ($)", "Cost per 1k Views Generated ($)", "Ledger Integrity (Tamper-Proof)", "Sub-Cent Cost Tracking"],
    endpoint: "/api/revenue/runtime-trace",
    autonomyLevel: "Real-Time Accounting"
  },
  "capital-certification": {
    id: "capital-certification",
    category: "Revenue & Capital",
    badge: "L5 Financial Cert",
    description: "Sertifikasi formal wewenang pengelolaan modal otonom tingkat Level 5 dengan validasi zero-risk terhadap kebocoran kas atau overspending.",
    keyMetrics: ["L5 Financial Autonomy Status", "Financial Risk Ceiling Locked", "Cryptographic Authority Cert", "Audit Trail Signature"],
    endpoint: "/api/revenue/final-certification",
    autonomyLevel: "Certified Autonomy"
  },
  "master-reconciliation": {
    id: "master-reconciliation",
    category: "Revenue & Capital",
    badge: "Master Balance",
    description: "Rekonsiliasi fiskal master: sinkronisasi catatan bank nyata, pembayaran platform YouTube, invoice Stripe, dan pelaporan neraca keuangan terpadu.",
    keyMetrics: ["Reconciliation Discrepancy (0.00%)", "Unaccounted Capital ($0)", "Master Balance Clearance", "Audit Sign-off Complete"],
    endpoint: "/api/revenue/governance",
    autonomyLevel: "Financial Reconciliation"
  },
  "self-optimization": {
    id: "self-optimization",
    category: "Revenue & Capital",
    badge: "Ad Optimization",
    description: "Algoritma mandiri yang mengoptimalkan titik penempatan mid-roll ads pada video berdurasi panjang guna memaksimalkan revenue tanpa merusak retensi penonton.",
    keyMetrics: ["Ad Placement Revenue Uplift (%)", "Viewer Drop-off at Ads (<1%)", "Lifetime Viewer Value ($)", "Optimized Yield Curve"],
    endpoint: "/api/self-optimization",
    autonomyLevel: "Yield Optimizer"
  },

  // 7. Content Factory, Render Engine & Media Assets
  "content-factory": {
    id: "content-factory",
    category: "Content & Rendering",
    badge: "Script Studio",
    description: "Pipeline pembuatan naskah video berbasis AI dengan pemisahan adegan visual, narasi suara, sound effects, dan generator hook 30 detik pertama.",
    keyMetrics: ["Script Generation Velocity", "Hook Curiosity Rating (1-100)", "Estimated Read Duration (m)", "Scene Layout Precision"],
    endpoint: "/api/content-factory",
    autonomyLevel: "Generative Scripting"
  },
  "media-assets": {
    id: "media-assets",
    category: "Content & Rendering",
    badge: "Asset Repository",
    description: "Repositori aset b-roll video, trek audio bebas royalti, efek suara (SFX), dan font berlisensi yang siap dirakit otomatis oleh engine rendering.",
    keyMetrics: ["Indexed Media Assets Count", "Royalty-Free Compliance (100%)", "4K / 1080p Resolution Share", "Asset Tagging Accuracy"],
    endpoint: "/api/media-assets",
    autonomyLevel: "Automated Asset Index"
  },
  "render-engine": {
    id: "render-engine",
    category: "Content & Rendering",
    badge: "FFMPEG Pipeline",
    description: "Orkestrator perakitan video via pipeline FFMPEG: komposisi multi-layer visual, audio mixing, color grading otomatis, dan encoding 4K/60fps.",
    keyMetrics: ["Render Speed Factor (x Real-time)", "Render Failure Rate (<0.1%)", "VMAF Visual Quality Score (>92)", "GPU Load Utilization"],
    endpoint: "/api/render-engine",
    autonomyLevel: "Automated Encoding"
  },
  "thumbnail-ai": {
    id: "thumbnail-ai",
    category: "Content & Rendering",
    badge: "CTR Predictor",
    description: "Generator thumbnail kontras tinggi berbasis AI dengan simulasi heatmap fokus pandangan mata penonton dan prediktor skor CTR pra-upload.",
    keyMetrics: ["Predicted CTR Score (%)", "Visual Contrast Rating", "Eye-Tracking Heatmap Focus", "Mobile Readability Score"],
    endpoint: "/api/videos, /api/intelligence",
    autonomyLevel: "Generative & Predictive"
  },
  "seo-ai": {
    id: "seo-ai",
    category: "Content & Rendering",
    badge: "Search Intent",
    description: "Generator judul viral berdaya tarik tinggi, optimasi tag video, dan penulisan deskripsi lengkap dengan timestamps pencarian algoritma YouTube.",
    keyMetrics: ["SEO Optimization Score (1-100)", "Target Keyword Search Volume", "Competitor Keyword Coverage", "Rank Potential Index"],
    endpoint: "/api/youtube, /api/trends",
    autonomyLevel: "Algorithmic SEO"
  },
  "publish-autopilot": {
    id: "publish-autopilot",
    category: "Content & Rendering",
    badge: "Smart Dispatcher",
    description: "Penjadwalan rilis video otomatis pada jendela jam tayang paling optimal berdasarkan riwayat jam aktif audiens global secara presisi.",
    keyMetrics: ["Scheduled Videos Queue", "Optimal Window Window Delta (m)", "YouTube API Upload Success (100%)", "Automated Thumbnail Binding"],
    endpoint: "/api/publishing",
    autonomyLevel: "Automated Scheduler"
  },

  // 8. Intelligence, Analytics, Trends & Predictions
  "executive-intelligence": {
    id: "executive-intelligence",
    category: "Analytics & Intel",
    badge: "ROCI Analytics",
    description: "Pusat intelijen bisnis tingkat tinggi untuk dewan pimpinan yang menganalisis Return on Content Investment (ROCI) dan valuasi ekuitas aset kanal.",
    keyMetrics: ["ROCI Ratio (>3.0x)", "Estimated Channel Valuation ($)", "Strategic Momentum Score", "Enterprise Equity Growth"],
    endpoint: "/api/intelligence",
    autonomyLevel: "Executive Insights"
  },
  "gap-analysis": {
    id: "gap-analysis",
    category: "Analytics & Intel",
    badge: "Gap Closure",
    description: "Analisis kesenjangan metrik target kuartalan vs pencapaian aktual, audit kesiapan sistem mengadopsi model AI baru, dan rencana aksi penutupan gap.",
    keyMetrics: ["Quarterly Target Gap (%)", "Readiness Tier Level", "Actionable Gap Closure Tasks", "Capability Matrix Health"],
    endpoint: "/api/state, /api/intelligence",
    autonomyLevel: "Gap Diagnostic"
  },
  "historical-intelligence": {
    id: "historical-intelligence",
    category: "Analytics & Intel",
    badge: "Time-Series",
    description: "Analisis time-series historis performa kanal dari awal berdiri, pemetaan pola musiman tahunan (YoY/MoM), dan identifikasi siklus audiens.",
    keyMetrics: ["Year-over-Year Growth (YoY %)", "Month-over-Month Growth (MoM %)", "Historical Baseline Baselines", "Seasonal Peak Cycles"],
    endpoint: "/api/history",
    autonomyLevel: "Historical Trend Mining"
  },
  "overview": {
    id: "overview",
    category: "Analytics & Intel",
    badge: "Real-Time Stats",
    description: "Tinjauan performa ringkas video, pertumbuhan subscriber harian, total jam tayang, dan daftar video performa terbaik kanal.",
    keyMetrics: ["28-Day Total Views", "Total Watch Time Hours", "Net Subscriber Gain", "Top Video Outlier Flag"],
    endpoint: "/api/channel, /api/videos",
    autonomyLevel: "Live Reporting"
  },
  "intelligence": {
    id: "intelligence",
    category: "Analytics & Intel",
    badge: "Retention Curve",
    description: "Analisis mendalam performa per video individual: grafik Audience Retention drop-off per detik, rasio CTR thumbnail, dan metrik interaksi penonton.",
    keyMetrics: ["Average Percentage Viewed (%)", "Retention at 30s Mark (%)", "CTR to View Conversion Rate", "Engagement per 1k Views"],
    endpoint: "/api/videos",
    autonomyLevel: "Video Deep-Dive"
  },
  "audience": {
    id: "audience",
    category: "Analytics & Intel",
    badge: "Demographics",
    description: "Profil demografi penonton: distribusi usia, gender, sebaran negara penonton terbesar, serta grafik waktu aktif penonton di YouTube.",
    keyMetrics: ["Top 3 Geographies Share", "Dominant Age Bracket (%)", "Returning vs New Viewers", "Peak Active Hours per Timezone"],
    endpoint: "/api/channel",
    autonomyLevel: "Demographic Profiling"
  },
  "trends": {
    id: "trends",
    category: "Analytics & Intel",
    badge: "Viral Signals",
    description: "Deteksi topik hangat yang sedang meledak di Google & YouTube Trends dengan pengukur kecepatan momentum pencarian untuk konten kilat.",
    keyMetrics: ["Trend Momentum Score (1-100)", "Search Velocity (+%/hr)", "Niche Topic Opportunity Gap", "Viral Potential Multiplier"],
    endpoint: "/api/trends",
    autonomyLevel: "Trend Detection"
  },
  "competitors": {
    id: "competitors",
    category: "Analytics & Intel",
    badge: "Competitor Spy",
    description: "Pelacakan strategi kanal kompetitor: deteksi video kompetitor yang sedang viral dan identifikasi celah topik (Content Gap Matrix) yang belum digarap.",
    keyMetrics: ["Competitor Video Upload Cadence", "Competitor Viral Outliers", "Identified Content Gaps Count", "Niche Market Share (%)"],
    endpoint: "/api/competitors",
    autonomyLevel: "Competitive Intelligence"
  },
  "recommendations": {
    id: "recommendations",
    category: "Analytics & Intel",
    badge: "Tactical Actions",
    description: "Daftar rekomendasi aksi prioritas yang disusun AI dengan tombol eksekusi 1-klik untuk perbaikan judul, produksi topik tren, atau optimasi tags.",
    keyMetrics: ["AI Confidence Rating (%)", "Projected Performance Uplift", "Action Priority Tier", "Completed Suggestions Rate"],
    endpoint: "/api/recommendations",
    autonomyLevel: "Prescriptive Advisory"
  },
  "prediction": {
    id: "prediction",
    category: "Analytics & Intel",
    badge: "ML Simulation",
    description: "Laboratorium simulasi prediksi performa: uji coba kombinasi topik, judul, dan durasi untuk memproyeksikan estimasi views 7 hari dan estimasi revenue.",
    keyMetrics: ["Predicted 7-Day Views", "Projected Revenue Band ($)", "Prediction Confidence Interval", "Feature Sensitivity Index"],
    endpoint: "/api/predictions/predict, /api/youtube",
    autonomyLevel: "Predictive Simulator"
  },
  "monitoring": {
    id: "monitoring",
    category: "Analytics & Intel",
    badge: "Model Health",
    description: "Pemantauan kesehatan model Machine Learning internal: pelacakan Mean Squared Error (MSE), Root Mean Square Error (RMSE), dan deviasi inferensi data.",
    keyMetrics: ["Model Inference Latency (ms)", "RMSE Prediction Error Rate", "Model Degradation Alert (Normal)", "Retraining Pipeline Status"],
    endpoint: "/api/logs",
    autonomyLevel: "ML Observability"
  },
  "alerts": {
    id: "alerts",
    category: "Analytics & Intel",
    badge: "Instant Webhooks",
    description: "Konfigurasi ambang batas alarm pemicu notifikasi darurat instan ke Discord, Slack, email, dan SMS saat terdeteksi anomali performa kanal.",
    keyMetrics: ["Active Webhook Rules", "Webhook Dispatch Latency (<1s)", "False Alarm Rate (<0.1%)", "Acknowledged Incidents Rate"],
    endpoint: "/api/alerts",
    autonomyLevel: "Automated Alerting"
  },

  // 9. Connectors, Identity & Data Reliability
  "google-identity": {
    id: "google-identity",
    category: "Connectors & Reliability",
    badge: "OAuth 2.0 Scopes",
    description: "Status koneksi autentikasi resmi Google OAuth 2.0, verifikasi izin akses YouTube Data & Analytics API, serta manajemen rotasi token otomatis.",
    keyMetrics: ["OAuth 2.0 Token Health (Active)", "Authorized Scopes Completeness", "Token Auto-Refresh Latency", "Google Account Binding"],
    endpoint: "/api/connectors/google",
    autonomyLevel: "Secure Token Exchange"
  },
  "enterprise-connectors": {
    id: "enterprise-connectors",
    category: "Connectors & Reliability",
    badge: "API Gateway Hub",
    description: "Pusat konektivitas seluruh gateway eksternal (YouTube Data API v3, YouTube Analytics, Google Gemini Pro AI, Cloud Storage) dan monitor kuota harian.",
    keyMetrics: ["Daily API Quota Remaining", "Connector Fleet Uptime (100%)", "API Handshake Latency (ms)", "Throttling Risk Level (Zero)"],
    endpoint: "/api/connectors/*",
    autonomyLevel: "Gateway Management"
  },
  "connector-evidence": {
    id: "connector-evidence",
    category: "Connectors & Reliability",
    badge: "Anti-Mock Proof",
    description: "Penampil bukti transmisi payload data API nyata (HTTP status 200, response headers, timestamps) sebagai jaminan verifikasi data non-mock.",
    keyMetrics: ["Live Response Payload Size", "HTTP Status 200 Verification", "Transaction Timestamp Trace", "Non-Mock Proof Index (100%)"],
    endpoint: "/api/reliability, /api/connectors/google",
    autonomyLevel: "Verifiable Audit"
  },
  "data-reliability": {
    id: "data-reliability",
    category: "Connectors & Reliability",
    badge: "Hash Integrity",
    description: "Verifikasi integritas hash checksum SHA-256 basis data, audit append-only event store, deteksi tamper data, dan status snapshot cadangan.",
    keyMetrics: ["Database SHA-256 Checksum", "Corrupted Records Count (0)", "Event Store Append Integrity", "Snapshot Backup Health"],
    endpoint: "/api/reliability",
    autonomyLevel: "Cryptographic Assurance"
  },
  "reconciliation": {
    id: "reconciliation",
    category: "Connectors & Reliability",
    badge: "Zero Discrepancy",
    description: "Pencocokan data metrik antara API YouTube langsung vs catatan state database lokal untuk menjamin konsistensi angka 100% tanpa selisih.",
    keyMetrics: ["Data Consistency Score (100.0%)", "Unresolved Discrepancies (0)", "Last Sync Timestamp", "Auto-Reconcile Interval"],
    endpoint: "/api/reconciliation",
    autonomyLevel: "Automated Reconciliation"
  }
};

// S1: judul tooltip WAJIB sama dengan label kanonis TAB_LABELS (satu sumber
// label). Loop ini mengisi title tiap entri dari getTabLabel() — dulu title
// ditulis manual per entri dan bertentangan dengan sidebar ("1-Click
// Autopilot Studio" vs "1-Click Auto Creator", "AI CEO Dashboard" vs
// "YouTube Channel Dashboard", dst.).
for (const info of Object.values(SIDEBAR_TOOLTIP_REGISTRY)) {
  info.title = getTabLabel(info.id);
}
