import React, { useState, useEffect } from "react";
import { 
  Award, 
  ShieldCheck, 
  Activity, 
  Zap, 
  Compass, 
  Layers, 
  FileText, 
  AlertTriangle, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  Search, 
  Terminal, 
  FileCheck,
  Server,
  Lock,
  Boxes
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ValidationScore {
  // score null + NOT_MEASURED = belum ada pengukuran nyata (bukan 0,
  // bukan 95-100 karangan). Lihat validator server.
  score: number | null;
  status: "PASS" | "FAIL" | "NOT_MEASURED";
  details: string;
  timestamp: string;
}

interface PerfMetrics {
  startupTimeMs: number | null;
  memoryUsageMb: number | null;
  cpuUsagePct: number | null;
  apiLatencyMs: number | null;
  queueThroughputRps: number | null;
  workflowThroughputRps: number | null;
  researchThroughputRps: number | null;
  executionThroughputRps: number | null;
  companyBrainLatencyMs: number | null;
  knowledgeSearchLatencyMs: number | null;
}

interface SecurityStatus {
  authentication: string;
  authorization: string;
  identityFederation: string;
  zeroTrust: string;
  rbac: string;
  abac: string;
  pbac: string;
  auditTrail: string;
  encryption: string;
  tenantIsolation: string;
  sessionSecurity: string;
}

interface ReliabilityStatus {
  // null = belum terukur (SISA 2a). Dulu: 99.99 / 720 / true karangan.
  availabilityPct: number | null;
  mttrMinutes: number | null;
  mtbfHours: number | null;
  slaCompliant: boolean | null;
  sloCompliant: boolean | null;
  errorBudgetBurnRate: number | null;
  backupRecoveryTimeSec: number | null;
  failoverSuccess: boolean | null;
  highAvailabilityStatus: string | null;
}

interface CertificationReport {
  id: string;
  timestamp: string;
  // overallScore null + status NOT_MEASURED = belum ada kategori yang
  // terukur. Tampilkan "—" / "Belum terukur", jangan 0 atau angka karangan.
  overallScore: number | null;
  status: "PASS" | "FAIL" | "NOT_MEASURED";
  scores: {
    architecture: number | null;
    security: number | null;
    performance: number | null;
    scalability: number | null;
    reliability: number | null;
    documentation: number | null;
    maintainability: number | null;
  };
  validations: Record<string, ValidationScore>;
  metrics: PerfMetrics;
  securityState: SecurityStatus;
  reliabilityState: ReliabilityStatus;
  risks: Array<{
    id: string;
    title: string;
    severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
    description: string;
    remediation: string;
    // HONESTY (butir 5): "NOT_MEASURED" = risiko hipotetis, belum pernah
    // diukur — tampilkan sebagai "BELUM TERUKUR", bukan fakta.
    measurementStatus?: "NOT_MEASURED";
  }>;
}

interface MatrixItem {
  module: string;
  category: string;
  score: number | null;
  status: "PASS" | "FAIL" | "NOT_MEASURED";
  checkedBy: string;
}

export default function ProductionCertificationDashboard() {
  const [report, setReport] = useState<CertificationReport | null>(null);
  const [matrix, setMatrix] = useState<MatrixItem[]>([]);
  const [isCompiling, setIsCompiling] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeTab, setActiveTab] = useState<"scores" | "matrix" | "risks" | "c10">("scores");
  const [logs, setLogs] = useState<string[]>([]);

  const fetchCertificationData = async () => {
    try {
      const resReport = await fetch("/api/certification/overview");
      const jsonReport = await resReport.json();
      if (jsonReport.success) {
        setReport(jsonReport.data);
      }

      const resMatrix = await fetch("/api/certification/readiness");
      const jsonMatrix = await resMatrix.json();
      if (jsonMatrix.success) {
        setMatrix(jsonMatrix.data);
      }
    } catch (err) {
      console.error("Failed to load certification metrics:", err);
    }
  };

  useEffect(() => {
    fetchCertificationData();
  }, []);

  const triggerCertificationBuild = async () => {
    setIsCompiling(true);
    setLogs([]);
    
    // HONESTY: log kompilasi dulu mengarang pemeriksaan yang tidak
    // pernah terjadi ("Simulating high load: 1,000 tenants...",
    // "Testing multi-region Disaster Recovery failovers..."). Kini
    // hanya langkah generik: validator dijalankan, hasilnya dikumpulkan.
    const compilationLogs = [
      "Initializing Enterprise Platform Production Certification suite...",
      "Menjalankan validator sertifikasi...",
      "Mengumpulkan hasil validator...",
      "Menghitung skor dari validator yang terukur...",
      "Menyusun laporan sertifikasi..."
    ];

    for (let i = 0; i < compilationLogs.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 200));
      setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${compilationLogs[i]}`]);
    }

    try {
      const res = await fetch("/api/certification/certification", { method: "POST" });
      const json = await res.json();
      if (json.success) {
        setReport(json.data);
        const resMatrix = await fetch("/api/certification/readiness");
        const jsonMatrix = await resMatrix.json();
        if (jsonMatrix.success) {
          setMatrix(jsonMatrix.data);
        }
      }
    } catch (err) {
      console.error("Certification compilation error:", err);
    } finally {
      setIsCompiling(false);
    }
  };

  if (!report) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="w-8 h-8 animate-spin text-cyan-400" />
          <p className="font-mono text-xs">Assembling certification environment metrics...</p>
        </div>
      </div>
    );
  }

  const categoryScores = [
    { name: "Architecture", score: report.scores.architecture, icon: Layers, color: "from-blue-500 to-indigo-500" },
    { name: "Security & Trust", score: report.scores.security, icon: ShieldCheck, color: "from-emerald-500 to-teal-500" },
    { name: "SRE Performance", score: report.scores.performance, icon: Zap, color: "from-cyan-500 to-blue-500" },
    { name: "Scale & Capacity", score: report.scores.scalability, icon: Boxes, color: "from-indigo-500 to-purple-500" },
    { name: "DR & Reliability", score: report.scores.reliability, icon: Activity, color: "from-purple-500 to-pink-500" },
    { name: "System Docs", score: report.scores.documentation, icon: FileText, color: "from-slate-500 to-slate-700" }
  ];

  // Status kategori diturunkan jujur dari skor terukur: null =
  // NOT_MEASURED ("Belum terukur"), >= 90 = PASS, sisanya FAIL.
  const scoreState = (s: number | null): "PASS" | "FAIL" | "NOT_MEASURED" =>
    s == null ? "NOT_MEASURED" : s >= 90 ? "PASS" : "FAIL";

  const filteredMatrix = matrix.filter(item => {
    const matchesQuery = item.module.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.checkedBy.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    return matchesQuery && matchesCategory;
  });

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto p-2" id="prod-cert-dashboard">
      {/* Top Banner & Verdict */}
      <div className="bg-slate-900/40 border border-white/10 backdrop-blur-xl rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="flex items-center gap-5">
          <div className="p-4 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-2xl relative">
            <Award className="w-10 h-10 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">Sprint C9.10</span>
              <span className="text-slate-500 font-mono text-xs">ID: {report.id}</span>
            </div>
            <h1 className="text-xl font-bold text-white mt-1">Enterprise Production Certification</h1>
            <p className="text-slate-400 text-xs mt-1">
              Global compliance validation engine scoring system architectures, transaction isolations, security models, and microservices readiness.
            </p>
          </div>
        </div>

        <div className="flex flex-row md:flex-col items-center md:items-end gap-4 shrink-0 bg-slate-950/40 border border-white/10 px-6 py-4 rounded-2xl">
          <div className="text-center md:text-right">
            <span className="text-xs text-slate-400 block font-mono">OVERALL COMPLIANCE</span>
            <span className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
              {report.overallScore != null ? `${report.overallScore}%` : "—"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {report.status === "PASS" ? (
              <span className="flex items-center gap-1.5 py-1 px-3.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-bold font-mono">
                <CheckCircle2 className="w-3.5 h-3.5" />
                VERDICT: PASSED
              </span>
            ) : report.status === "NOT_MEASURED" ? (
              <span className="flex items-center gap-1.5 py-1 px-3.5 bg-slate-800/60 text-slate-400 border border-white/10 rounded-full text-xs font-bold font-mono">
                VERDICT: BELUM TERUKUR
              </span>
            ) : (
              <span className="flex items-center gap-1.5 py-1 px-3.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full text-xs font-bold font-mono">
                <XCircle className="w-3.5 h-3.5" />
                VERDICT: FAILED
              </span>
            )}
            
            <button
              onClick={triggerCertificationBuild}
              disabled={isCompiling}
              className="py-1 px-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${isCompiling ? "animate-spin" : ""}`} />
              {isCompiling ? "Running..." : "Certify"}
            </button>
          </div>
        </div>
      </div>

      {/* Terminal logs during compilation */}
      <AnimatePresence>
        {isCompiling && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-950 border border-white/10 rounded-2xl overflow-hidden font-mono text-[11px] text-cyan-400 shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-2.5 bg-white/5 border-b border-white/10">
              <span className="flex items-center gap-2 font-semibold">
                <Terminal className="w-3.5 h-3.5" />
                SRE Certification Compiler Pipeline
              </span>
              <span className="animate-pulse">● RUNNING</span>
            </div>
            <div className="p-4 max-h-48 overflow-y-auto flex flex-col gap-1 text-slate-300">
              {logs.map((log, idx) => (
                <div key={idx} className="leading-relaxed">
                  <span className="text-cyan-500">{log.split(" ")[0]}</span> {log.split(" ").slice(1).join(" ")}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation tabs */}
      <div className="flex items-center justify-between border-b border-white/10 pb-px">
        <div className="flex items-center gap-1">
          {(["scores", "matrix", "risks", "c10"] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-3 px-5 text-xs font-bold font-mono border-b-2 transition-all ${
                activeTab === tab 
                  ? "border-cyan-500 text-cyan-400 bg-white/5" 
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab === "scores" && "Core Scores"}
              {tab === "matrix" && "Readiness Matrix"}
              {tab === "risks" && `Risk Register (${report.risks.length})`}
              {tab === "c10" && "C10 Production Spec"}
            </button>
          ))}
        </div>
        <div className="text-[10px] text-slate-500 font-mono">
          Last Scan: {new Date(report.timestamp).toLocaleTimeString()}
        </div>
      </div>

      {/* Active Content Body */}
      <div className="flex-1">
        {activeTab === "scores" && (
          <div className="flex flex-col gap-6">
            {/* Category Score Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryScores.map(cat => {
                const Icon = cat.icon;
                return (
                  <div key={cat.name} className="bg-slate-900/30 border border-white/10 p-5 rounded-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:bg-cyan-500/10 transition-all duration-300"></div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-slate-950/60 border border-white/10 rounded-xl">
                          <Icon className="w-5 h-5 text-cyan-400" />
                        </div>
                        <span className="font-semibold text-slate-200 text-xs font-mono uppercase">{cat.name}</span>
                      </div>
                      <span className="text-xl font-black text-white font-mono">{cat.score != null ? `${cat.score}%` : "—"}</span>
                    </div>
                    
                    <div className="mt-4">
                      <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-cyan-400 to-blue-500" 
                          style={{ width: `${cat.score ?? 0}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[10px] text-slate-500">Metric evaluation compliance threshold 90%</span>
                      {scoreState(cat.score) === "NOT_MEASURED" ? (
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-800/60 px-1.5 py-0.5 rounded font-mono">Belum terukur</span>
                      ) : scoreState(cat.score) === "FAIL" ? (
                        <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded font-mono">FAIL</span>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-mono">PASS</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Performance and Security Metrics Block */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Telemetry Metrics */}
              <div className="bg-slate-900/20 border border-white/10 rounded-2xl p-5">
                <h3 className="font-bold text-sm text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2 mb-4">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  SRE Platform Performance Telemetry
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Daemon Boot Time", value: report.metrics.startupTimeMs != null ? `${report.metrics.startupTimeMs} ms` : "—", desc: "Node compilation lag" },
                    { label: "Heap Memory Base", value: report.metrics.memoryUsageMb != null ? `${report.metrics.memoryUsageMb} MB` : "—", desc: "Express container usage" },
                    { label: "Core CPU Idle", value: report.metrics.cpuUsagePct != null ? `${report.metrics.cpuUsagePct}%` : "—", desc: "Interval background cost" },
                    { label: "p95 API Latency", value: report.metrics.apiLatencyMs != null ? `${report.metrics.apiLatencyMs} ms` : "—", desc: "REST Gateway round-trip" },
                    { label: "Queue Load Limit", value: report.metrics.queueThroughputRps != null ? `${report.metrics.queueThroughputRps} RPS` : "—", desc: "In-memory message capacity" },
                    { label: "Brain Search Delay", value: report.metrics.knowledgeSearchLatencyMs != null ? `${report.metrics.knowledgeSearchLatencyMs} ms` : "—", desc: "Graph lookup latency" }
                  ].map(m => (
                    <div key={m.label} className="bg-slate-950/40 border border-white/5 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 font-mono uppercase block">{m.label}</span>
                      <span className="text-lg font-bold text-white block mt-0.5">{m.value}</span>
                      <span className="text-[9px] text-slate-500 mt-0.5 block">{m.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Zero Trust Isolation State */}
              <div className="bg-slate-900/20 border border-white/10 rounded-2xl p-5">
                <h3 className="font-bold text-sm text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2 mb-4">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Zero Trust & Tenant Isolation Ledger
                </h3>
                <div className="flex flex-col gap-2.5">
                  {[
                    { label: "Multi-Tenant Workspace Row Partitioning", state: report.securityState.tenantIsolation },
                    { label: "Enterprise SAML/OIDC Identity Federation", state: report.securityState.identityFederation },
                    { label: "Cryptographically Signed Audit Trails", state: report.securityState.auditTrail },
                    { label: "Role-Based Access Control (RBAC) Gates", state: report.securityState.rbac },
                    { label: "Attribute-Based Access Control (ABAC) Policies", state: report.securityState.abac }
                  ].map((s, idx) => {
                    // SISA 2a: "NOT_MEASURED" = belum ada pemeriksaan nyata —
                    // JANGAN tampil sebagai VERIFIED hijau. Tampilkan
                    // "Belum terukur" abu-abu; hanya VERIFIED yang hijau.
                    const unmeasured = s.state === "NOT_MEASURED";
                    const failed = s.state === "FAILED";
                    return (
                      <div key={idx} className="flex items-center justify-between bg-slate-950/30 border border-white/5 p-2.5 rounded-xl">
                        <span className="text-xs text-slate-300 font-mono">{s.label}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border font-mono uppercase ${
                          unmeasured
                            ? "bg-slate-800/60 text-slate-400 border-white/10"
                            : failed
                            ? "bg-rose-500/15 text-rose-400 border-rose-500/20"
                            : "bg-emerald-500/15 text-emerald-400 border-emerald-500/20"
                        }`}>
                          {unmeasured ? "Belum terukur" : s.state}
                        </span>
                      </div>
                    );
                  })}
                  {/* SISA 2a: keandalan belum terukur — tampilkan "—", bukan 99.99% / 720 jam karangan. */}
                  <div className="flex items-center justify-between bg-slate-950/30 border border-white/5 p-2.5 rounded-xl">
                    <span className="text-xs text-slate-300 font-mono">Availability (terukur)</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border font-mono uppercase bg-slate-800/60 text-slate-400 border-white/10">
                      {report.reliabilityState.availabilityPct != null ? `${report.reliabilityState.availabilityPct}%` : "Belum terukur"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between bg-slate-950/30 border border-white/5 p-2.5 rounded-xl">
                    <span className="text-xs text-slate-300 font-mono">MTBF (terukur)</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border font-mono uppercase bg-slate-800/60 text-slate-400 border-white/10">
                      {report.reliabilityState.mtbfHours != null ? `${report.reliabilityState.mtbfHours} jam` : "Belum terukur"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between bg-slate-950/30 border border-white/5 p-2.5 rounded-xl">
                    <span className="text-xs text-slate-300 font-mono">SLA Compliant (terukur)</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border font-mono uppercase bg-slate-800/60 text-slate-400 border-white/10">
                      {report.reliabilityState.slaCompliant == null ? "Belum terukur" : report.reliabilityState.slaCompliant ? "Ya" : "Tidak"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "matrix" && (
          <div className="bg-slate-900/20 border border-white/10 rounded-2xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h3 className="font-bold text-sm text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-cyan-400" />
                Validated Microservices Registry Matrix
              </h3>
              
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search modules..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="pl-8 pr-3 py-1 bg-slate-950 border border-white/10 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-cyan-500 font-mono w-44"
                  />
                </div>
                
                <select
                  value={selectedCategory}
                  onChange={e => setSelectedCategory(e.target.value)}
                  className="bg-slate-950 border border-white/10 rounded-xl px-2 py-1 text-xs text-slate-400 font-mono focus:outline-none focus:border-cyan-500"
                >
                  <option value="All">All Categories</option>
                  <option value="Architecture">Architecture</option>
                  <option value="Security">Security</option>
                  <option value="Performance">Performance</option>
                  <option value="Scalability">Scalability</option>
                  <option value="Reliability">Reliability</option>
                  <option value="Documentation">Documentation</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-950/40">
              <table className="w-full text-left border-collapse font-mono text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5 text-slate-400">
                    <th className="p-3.5">Verified Module</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5 text-center">Benchmark</th>
                    <th className="p-3.5 text-center">Compliance</th>
                    <th className="p-3.5">Compiler Auditor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {filteredMatrix.map((item, idx) => (
                    <tr key={idx} className="hover:bg-white/5 transition-all">
                      <td className="p-3.5 font-bold text-slate-200">{item.module}</td>
                      <td className="p-3.5">
                        <span className="py-0.5 px-2 bg-slate-900 border border-white/5 text-slate-400 text-[10px] rounded-full uppercase">
                          {item.category}
                        </span>
                      </td>
                      <td className="p-3.5 text-center font-bold text-cyan-400">{item.score != null ? `${item.score}%` : "—"}</td>
                      <td className="p-3.5 text-center">
                        {item.status === "NOT_MEASURED" ? (
                          <span className="py-0.5 px-2 bg-slate-800/60 text-slate-400 border border-white/10 rounded text-[10px] font-bold">
                            Belum terukur
                          </span>
                        ) : item.status === "FAIL" ? (
                          <span className="py-0.5 px-2 bg-rose-500/10 text-rose-400 border border-rose-500/15 rounded text-[10px] font-bold">
                            FAIL
                          </span>
                        ) : (
                          <span className="py-0.5 px-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 rounded text-[10px] font-bold">
                            PASS
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-slate-400 text-[11px]">{item.checkedBy}.ts</td>
                    </tr>
                  ))}
                  {filteredMatrix.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        No modules matched your search terms.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "risks" && (
          <div className="flex flex-col gap-4">
            <div className="bg-slate-900/20 border border-white/10 rounded-2xl p-5">
              <h3 className="font-bold text-sm text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Deployment Risk Register & Self-Remediation Logs
              </h3>
              <p className="text-slate-400 text-xs font-sans mb-4">
                The compilation platform auto-flags prospective optimization vectors and cloud scale anomalies.
              </p>
              
              <div className="flex flex-col gap-4">
                {report.risks.length === 0 && (
                  <p className="text-slate-500 text-xs font-mono p-2">Belum ada risiko tercatat.</p>
                )}
                {report.risks.map(risk => (
                  <div key={risk.id} className="bg-slate-950/40 border border-white/10 rounded-2xl p-5 flex gap-4">
                    <div className="p-2.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-xl h-fit">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-mono uppercase">{risk.severity} RISK</span>
                        <span className="text-[11px] text-slate-500 font-mono">{risk.id}</span>
                        {risk.measurementStatus === "NOT_MEASURED" && (
                          <span className="text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-600 px-2 py-0.5 rounded font-mono uppercase">Belum terukur</span>
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-slate-200 mt-2">{risk.title}</h4>
                      <p className="text-slate-400 text-xs mt-1 leading-relaxed">{risk.description}</p>
                      
                      <div className="mt-4 p-3 bg-cyan-500/5 border border-cyan-500/10 rounded-xl">
                        <span className="text-[10px] font-bold text-cyan-400 font-mono uppercase block">Remediation Script Action</span>
                        <p className="text-cyan-200 text-xs mt-1 font-mono">{risk.remediation}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "c10" && (
          <div className="bg-slate-900/20 border border-white/10 rounded-2xl p-6 flex flex-col gap-6">
            <div className="flex items-start justify-between">
              <div>
                {report.status === "PASS" && report.overallScore != null ? (
                  <span className="text-[10px] uppercase tracking-widest font-mono text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20">Certified Ready</span>
                ) : (
                  <span className="text-[10px] uppercase tracking-widest font-mono text-slate-400 bg-slate-800/60 px-2.5 py-1 rounded-full border border-white/10">Belum tersertifikasi</span>
                )}
                <h3 className="font-extrabold text-xl text-white mt-3">C10 — Production Release Implementation Blueprint</h3>
                <p className="text-slate-400 text-xs mt-1 font-sans">
                  {report.status === "PASS" && report.overallScore != null ? (
                    <>Skor keseluruhan terukur {report.overallScore}% (PASS). Rencana rilis di bawah ini adalah blueprint — bukan bukti gate C1–C9 sudah dilewati satu per satu.</>
                  ) : (
                    <>Belum ada skor terukur — tidak ada gate C1–C9 yang bisa dinyatakan lolos. Skor keseluruhan: —. Rencana rilis di bawah ini adalah blueprint, bukan sertifikasi.</>
                  )}
                </p>
              </div>
              <div className="p-3 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-xl hidden sm:block">
                <Server className="w-6 h-6" />
              </div>
            </div>

            <div className="h-px bg-white/10"></div>

            {/* Generated spec */}
            <div className="space-y-6 text-slate-300 font-sans text-xs">
              <div>
                <h4 className="font-bold text-sm text-slate-200 font-mono flex items-center gap-1.5 uppercase tracking-wide">
                  <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0" />
                  Phase 1 — Blue-Green Traffic Drain Sequence
                </h4>
                <p className="mt-1.5 text-slate-400 leading-relaxed pl-5">
                  Boot up a secondary active multi-region load-balancing pool under us-east1 and us-central1. Execute dynamic DNS Weight shifts to transfer live client requests with 0% query drop ratios. Maintain parallel logging buffers.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-sm text-slate-200 font-mono flex items-center gap-1.5 uppercase tracking-wide">
                  <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0" />
                  Phase 2 — Multi-Region Partition Locking & Snapshots
                </h4>
                <p className="mt-1.5 text-slate-400 leading-relaxed pl-5">
                  Initiate complete backup catalog snapshots on all tenant clusters. Perform atomic point-in-time recovery validations, locking read-only logs momentarily to ensure absolute database consistency during cluster migration loops.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-sm text-slate-200 font-mono flex items-center gap-1.5 uppercase tracking-wide">
                  <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0" />
                  Phase 3 — SRE Promoted Heartbeats & Alerts Activation
                </h4>
                <p className="mt-1.5 text-slate-400 leading-relaxed pl-5">
                  Activate production telemetry hooks on Prometheus clusters. Set alarms for p99 latencies &gt; 150ms and error budget depletion rates. Hook Slack and SMS alert dispatches for complete system transparency.
                </p>
              </div>

              <div className="p-4 bg-slate-950/60 border border-white/5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-slate-800/60 text-slate-400 border border-white/10 rounded-xl">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-white text-xs block">SaaS Release Certification Key</span>
                    <span className="text-[10px] text-slate-500 font-mono uppercase block mt-0.5">SHA-256: — (belum ada bukti sertifikasi)</span>
                  </div>
                </div>
                <div className="py-1 px-3.5 bg-slate-800/60 text-slate-400 border border-white/10 rounded-full text-xs font-bold font-mono text-center md:self-center">
                  BELUM ADA KUNCI RILIS
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
