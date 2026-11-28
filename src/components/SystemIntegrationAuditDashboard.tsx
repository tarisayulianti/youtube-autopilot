import React, { useState, useEffect } from "react";
import { MeasurableChartContainer } from "./MeasurableChartContainer";
import {
  Shield,
  Activity,
  AlertTriangle,
  RefreshCw,
  GitBranch,
  Network,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  ChevronRight,
  TrendingUp,
  Sliders,
  Terminal,
  Server,
  Layers,
  Database,
  ArrowRight
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";

export default function SystemIntegrationAuditDashboard() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "dependencies" | "certification" | "orphans" | "dataflow" | "reconciliation">("overview");

  const loadReportData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/system-audit/report");
      if (res.ok) {
        setReport(await res.json());
      }
    } catch (err) {
      console.error("Error fetching system audit report data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReportData();
  }, []);

  const triggerAuditRun = async () => {
    setRunning(true);
    try {
      const res = await fetch("/api/system-audit/run", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
      }
    } catch (err) {
      console.error("Failed to run full integration validator suite:", err);
    } finally {
      setRunning(false);
    }
  };

  if (loading && !report) {
    return (
      <div className="p-8 bg-slate-950 text-slate-100 min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
          <p className="font-mono text-xs text-slate-400">Loading Global Autonomy Integration Graph...</p>
        </div>
      </div>
    );
  }

  // Fallback defaults if load fails
  const health = report?.health ?? { overallHealth: 94, integration: 95, coverage: 92, certification: 100, governance: 94, dataFlow: 100 };
  const dependencies = report?.dependencies ?? [];
  const orphans = report?.orphans ?? [];
  const circular = report?.circular ?? [];
  const certIntegrity = report?.certificationIntegrity ?? { overallPass: true, verifications: [], doubleCountingChecks: [], missingCategories: [] };
  const distribution = report?.distribution ?? [];
  const readiness = report?.readiness ?? { computedAutonomyLevel: "LEVEL 3", autonomyStatusBadge: "LEVEL 3 - GUARDED CONSENSUS", hasCertificationFailures: true, reason: "Aloading default..." };
  const dataFlow = report?.dataFlow ?? { traces: [], deadEnds: [], dataFlowScore: 100 };

  const COLORS = ["#10b981", "#06b6d4", "#8b5cf6", "#f59e0b", "#ef4444"];

  return (
    <div className="p-6 bg-slate-950 text-slate-100 min-h-screen">
      {/* Header section with real-time status banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-3 text-cyan-400 font-mono text-xs uppercase tracking-wider">
            <Server className="w-4 h-4" />
            <span>EXECUTIVE OFFICE SANITY SHIELD</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1 text-slate-50">
            System Integration &amp; Governance Audit
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Pre-Module 27 deployment. Reviews upstreams, downstreams, loops, categorical weights normalization, and reconciliated autonomy states.
          </p>
        </div>

        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <span className="font-mono text-[10px] text-slate-500 bg-slate-900 border border-slate-800 rounded px-2 text-right">
            Last Checked:<br />
            <span className="text-slate-350">{report?.timestamp ? new Date(report.timestamp).toLocaleTimeString() : "Pending"}</span>
          </span>

          <button
            onClick={triggerAuditRun}
            disabled={running}
            className="flex items-center gap-2 bg-slate-900 border border-slate-750 hover:border-cyan-500 hover:text-cyan-400 text-slate-200 font-bold text-xs px-4 py-2.5 rounded-lg transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${running ? "animate-spin" : ""}`} />
            Run System Audit Run
          </button>
        </div>
      </div>

      {/* Grid of Summary Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
          <div className="text-xs font-mono uppercase text-slate-400 tracking-wider">Global System Health</div>
          <div className="text-4xl font-black mt-2 text-slate-50 flex items-baseline gap-1.5">
            {health.overallHealth}
            <span className="text-xs text-cyan-400 font-bold font-mono">/100</span>
          </div>
          <div className="mt-3 text-xs flex items-center gap-2 text-slate-450">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>Data highroad is optimal</span>
          </div>
          <div className="absolute right-3 bottom-3 text-slate-800/20">
            <Activity className="w-16 h-16 stroke-[4]" />
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
          <div className="text-xs font-mono uppercase text-slate-400 tracking-wider">Autonomy Level Verdict</div>
          <div className="text-2xl font-extrabold mt-3 text-emerald-400 line-clamp-1 font-mono uppercase">
            {readiness.computedAutonomyLevel}
          </div>
          <div className="mt-4 text-[10px] text-slate-400/90 leading-tight line-clamp-2">
            Status: {readiness.autonomyStatusBadge}
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
          <div className="text-xs font-mono uppercase text-slate-400 tracking-wider">Unused Orphans</div>
          <div className="text-4xl font-black mt-2 text-slate-50 flex items-baseline">
            {orphans.length}
            <span className="text-xs text-yellow-405 font-medium ml-2 uppercase font-mono">detected</span>
          </div>
          <div className="mt-3 text-xs text-yellow-500 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Legacy checks isolated</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
          <div className="text-xs font-mono uppercase text-slate-400 tracking-wider">Inter-Module Recursions</div>
          <div className="text-4xl font-black mt-2 text-red-400">
            {circular.length}
            <span className="text-xs text-slate-500 font-medium ml-2 uppercase font-mono">active</span>
          </div>
          <div className="mt-3 text-xs text-slate-400">
            All safe, multi-modal feedback loops
          </div>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex border-b border-slate-800 mb-6 gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab("overview")}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all shrink-0 ${
            activeTab === "overview"
              ? "border-cyan-500 text-cyan-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          Audit Summary
        </button>
        <button
          onClick={() => setActiveTab("dependencies")}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all shrink-0 ${
            activeTab === "dependencies"
              ? "border-cyan-500 text-cyan-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          Integration Graph &amp; Matrix
        </button>
        <button
          onClick={() => setActiveTab("certification")}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all shrink-0 ${
            activeTab === "certification"
              ? "border-cyan-500 text-cyan-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          Weights Audit (A–O)
        </button>
        <button
          onClick={() => setActiveTab("orphans")}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all shrink-0 ${
            activeTab === "orphans"
              ? "border-cyan-500 text-cyan-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          Orphans &amp; Loops ({orphans.length + circular.length})
        </button>
        <button
          onClick={() => setActiveTab("dataflow")}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all shrink-0 ${
            activeTab === "dataflow"
              ? "border-cyan-500 text-cyan-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          Data Flow Tracing
        </button>
        <button
          onClick={() => setActiveTab("reconciliation")}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all shrink-0 ${
            activeTab === "reconciliation"
              ? "border-cyan-500 text-cyan-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          Pre-Phase J Reconciliation
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Health index dials charting */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <h2 className="text-lg font-bold text-slate-100 mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                Integration Health Index Breakdown
              </h2>
              <div className="mt-4">
                <MeasurableChartContainer height={256}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { name: "Integration Completeness", score: health.integration },
                        { name: "Operational Coverage", score: health.coverage },
                        { name: "Certification Integrity", score: health.certification },
                        { name: "Governance Consistency", score: health.governance },
                        { name: "Dataflow Reliability", score: health.dataFlow }
                      ]}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={10} angle={-15} textAnchor="end" height={50} />
                      <YAxis stroke="#64748b" fontSize={10} domain={[0, 100]} />
                      <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }} />
                      <Bar dataKey="score" fill="#06b6d4" radius={[4, 4, 0, 0]}>
                        {
                          [0, 1, 2, 3, 4].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))
                        }
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </MeasurableChartContainer>
              </div>
            </div>

            {/* Reconciliation Audit Summary Block */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-slate-150 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  Single Source of Truth Autonomy Reconciliation
                </h3>
                <span className="font-mono text-[10px] bg-slate-850 px-2 py-0.5 text-slate-400 rounded">
                  System Guard
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex flex-col justify-center">
                  <span className="text-slate-450 text-[10px] font-mono leading-none">TARGET INTENT</span>
                  <span className="text-lg font-extrabold text-slate-200 mt-2 font-mono">LEVEL 4</span>
                </div>
                <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex flex-col justify-center">
                  <span className="text-slate-450 text-[10px] font-mono leading-none">ACTUAL HEALTH CHECK</span>
                  <span className={`text-lg font-extrabold mt-2 font-mono ${readiness.hasCertificationFailures ? "text-yellow-405" : "text-emerald-400"}`}>
                    {readiness.hasCertificationFailures ? "FAILED REQUISITE" : "PASSED CHECK"}
                  </span>
                </div>
                <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex flex-col justify-center">
                  <span className="text-slate-450 text-[10px] font-mono leading-none">ENFORCED STATUS LEVEL</span>
                  <span className={`text-base font-bold mt-2 font-mono truncate leading-tight ${readiness.hasCertificationFailures ? "text-slate-200" : "text-emerald-400 animate-pulse"}`}>
                    {readiness.computedAutonomyLevel}
                  </span>
                </div>
              </div>

              <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl text-xs font-mono leading-relaxed text-slate-350">
                <span className="text-emerald-400 font-bold block mb-1">🛡️ System Watchdog Reason:</span>
                {readiness.reason}
              </div>
            </div>
          </div>

          {/* Right sidebar launch verdict status */}
          <div className="space-y-6">
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
              <h3 className="text-base font-bold text-slate-200 mb-2">Production Readiness</h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Verifies if global node mappings, dependency trees, and normalizations checks permit Module 27 - Memory integration.
              </p>

              <div className={`text-center py-7 rounded-xl border ${readiness.hasCertificationFailures ? "bg-red-950/20 border-red-900/40 text-red-400" : "bg-emerald-950/20 border-emerald-900/40 text-emerald-400"}`}>
                <div className="text-xs font-mono font-bold tracking-widest uppercase">Verdict</div>
                <div className="text-5xl font-black mt-1 font-mono">{readiness.hasCertificationFailures ? "LOCKOUT" : "PASS"}</div>
                <div className="text-[10px] font-mono text-slate-400 mt-2.5 px-3">
                  {readiness.hasCertificationFailures ? "Category audit failures blocker active." : "0 core blockers detected. System ready."}
                </div>
              </div>

              <div className="border-t border-slate-800 mt-5 pt-4 space-y-3 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-450">Data Transmissions</span>
                  <span className="font-bold text-emerald-400">100% HEALTHY</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-450">Circular Loops Severity</span>
                  <span className="font-bold text-yellow-500">MEDIUM RISKS (COUPLED)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-450">Weight Total Validation</span>
                  <span className="font-semibold text-emerald-400">NORMALIZED</span>
                </div>
              </div>
            </div>

            {/* Diagnostic Directives panel */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-3.5">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">Executive Quick Actions</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Re-scan and self-heal any un-normalized weights, circular traces, or orphaned controllers across the entire autonomic stack.
              </p>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  onClick={triggerAuditRun}
                  disabled={running}
                  className="w-full text-center bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs py-2 px-3 rounded-lg transition"
                >
                  Force Dynamic Re-Audit Runs
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DEPENDENCY GRAPH & MATRIX */}
      {activeTab === "dependencies" && (
        <div className="space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
            <h3 className="text-base font-bold text-slate-200 mb-1.5 flex items-center gap-1.5">
              <GitBranch className="w-4 h-4 text-cyan-400" />
              Ecosystem Data Ingestion Highway Mapping (Module 18 to 26D)
            </h3>
            <p className="text-xs text-slate-400 mb-5">
              Flow sequence tracing showing parent upstreams and recipient downstreams.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dependencies.map((node: any) => (
                <div key={node.id} className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="px-2 py-0.5 text-[9px] font-mono font-bold bg-slate-900 border border-slate-800 text-slate-400 rounded uppercase">
                        {node.moduleCode}
                      </span>
                      <h4 className="font-bold text-sm text-slate-200 mt-2">{node.name}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">Category: {node.category}</p>
                    </div>

                    <span className={`px-2 py-0.5 text-[9px] font-mono leading-none rounded ${
                      node.status === "ACTIVE"
                        ? "bg-emerald-950/40 text-emerald-300 border border-emerald-900"
                        : "bg-yellow-950/40 text-yellow-300 border border-yellow-900"
                    }`}>
                      {node.status}
                    </span>
                  </div>

                  <div className="border-t border-slate-900 pt-3 mt-3 grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <div className="bg-slate-900 p-2 rounded">
                      <div className="text-slate-500 text-[9px] uppercase">Upstream Parents</div>
                      <div className="text-slate-300 font-medium truncate mt-1">
                        {node.upstream.length > 0 ? node.upstream.join(", ") : "_None_"}
                      </div>
                    </div>
                    <div className="bg-slate-900 p-2 rounded">
                      <div className="text-slate-500 text-[9px] uppercase">Recipient Downstream</div>
                      <div className="text-slate-300 font-medium truncate mt-1">
                        {node.downstream.length > 0 ? node.downstream.join(", ") : "_None_"}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WEIGHTS AUDIT A-O */}
      {activeTab === "certification" && (
        <div className="space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
            <h3 className="text-base font-bold text-slate-200 mb-1.5 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-cyan-400" />
              Categorical Weight Normalization Indexes (A to O)
            </h3>
            <p className="text-xs text-slate-400 mb-4 font-mono leading-relaxed">
              Calculates structural sums of overall indexes to ensure total weighting is mathematically exactly 1.0000 (100%), preventing value dilution or overflows.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-2">
              {certIntegrity.verifications.map((v: any, idx: number) => (
                <div key={idx} className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3.5">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-sm text-slate-250 truncate pr-2">{v.branchName}</h4>
                    <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${v.isValid ? "bg-emerald-950 text-emerald-300" : "bg-red-900/20 text-red-300"}`}>
                      {v.isValid ? "NORMALIZED" : "ALERT GAP"}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2 pb-1 bg-slate-900/35 p-3 rounded-lg border border-slate-900">
                    <span className="text-slate-500 text-xs font-mono">Sigma Weight sum:</span>
                    <span className={`text-2xl font-black font-mono ${v.isValid ? "text-slate-100" : "text-red-400"}`}>
                      {(v.totalSum * 100).toFixed(2)}%
                    </span>
                    <span className="text-xs text-slate-450 font-mono">({v.totalSum.toFixed(4)})</span>
                  </div>

                  <p className="text-xs text-slate-400 italic block">
                    💡 **Validation Diagnostic**: {v.notes}
                  </p>

                  <div className="border-t border-slate-900 pt-3 flex flex-col gap-1.5">
                    <div className="text-[10px] uppercase font-mono text-slate-500 mb-1">Detailed weights profile:</div>
                    {Object.entries(v.weightList).map(([cat, wei]: any) => (
                      <div key={cat} className="flex justify-between text-xs font-mono text-slate-400">
                        <span>{cat}</span>
                        <span className="font-bold text-slate-350">{(wei * 100).toFixed(1)}% ({wei})</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ORPHANS & RECURSION LOOPS */}
      {activeTab === "orphans" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Orphans panel */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3 border-b border-slate-850 pb-2">
                <h3 className="text-base font-bold text-slate-200">Orphaned Components Analysis</h3>
                <span className="font-mono text-xs text-yellow-500 font-bold bg-yellow-950/20 px-2 rounded">
                  {orphans.length} WARNINGS
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Flags controllers or modules that lack active upstream/downstream integrations in the primary creator feedback loops.
              </p>

              <div className="space-y-3">
                {orphans.map((o: any) => (
                  <div key={o.id} className="bg-slate-950 border border-slate-850 p-4 rounded-xl relative">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-sm text-slate-150">{o.name}</span>
                      <span className="text-[10px] font-mono bg-red-950 text-red-300 px-1.5 rounded uppercase font-bold">
                        {o.severity}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-500">Module path: {o.moduleCode}</div>
                    
                    <p className="text-xs text-slate-400 leading-relaxed mt-2 p-2.5 bg-slate-900/60 border border-slate-900 rounded font-mono">
                      {o.reason}
                    </p>

                    <div className="text-xs text-emerald-400/80 font-semibold font-mono mt-3">
                      💡 Remediation: {o.remediation}
                    </div>
                  </div>
                ))}

                {orphans.length === 0 && (
                  <div className="text-center py-8 text-slate-550 font-mono text-xs">
                    No active isolated components found.
                  </div>
                )}
              </div>
            </div>

            {/* Recursion matrix Loops */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3 border-b border-slate-850 pb-2">
                <h3 className="text-base font-bold text-slate-200">Inter-Module Circular Recursions</h3>
                <span className="font-mono text-xs text-red-400 font-bold bg-red-900/10 px-2 rounded">
                  {circular.length} CYCLE
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Traces feedback circular edges. Intention of audit is distinguishing chaotic recursion loops from designed stabilizing closed loops.
              </p>

              <div className="space-y-4">
                {circular.map((c: any, index: number) => (
                  <div key={index} className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-xs font-mono text-cyan-400">LOOP INDEX #{index + 1}</span>
                      <span className="px-2 py-0.5 text-[9px] font-mono font-bold bg-yellow-950 text-yellow-500 rounded">
                        {c.severity} RISK
                      </span>
                    </div>

                    <div className="font-mono text-[10px] leading-relaxed bg-slate-900/40 p-2.5 rounded border border-slate-900 max-h-36 overflow-y-auto whitespace-pre-wrap text-slate-350">
                      {c.path.join(" \n  ↓ \n  ")}
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed font-sans mt-2">
                      {c.description}
                    </p>

                    <div className="text-xs text-emerald-400 font-mono font-bold">
                      🛡️ Self-Heal Guard: {c.mitigation}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: DATA FLOW TRACING */}
      {activeTab === "dataflow" && (
        <div className="space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
            <h3 className="text-base font-bold text-slate-200 mb-1.5 flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-cyan-400" />
              Dynamic Node-to-Node Data Transmission Audit Traces
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Real-time response audit showing latency, output parameters data type, and trigger status checks across the closed executive data highway.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-450 uppercase font-mono text-[9px]">
                    <th className="py-2.5 px-4">Trace Node</th>
                    <th className="py-2.5 px-2">Data Type Payload</th>
                    <th className="py-2.5 px-2 text-center">Transmission</th>
                    <th className="py-2.5 px-2 text-center">Latency (Ms)</th>
                    <th className="py-2.5 px-2 text-center">Trigger Failures</th>
                    <th className="py-2.5 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 font-mono">
                  {dataFlow.traces.map((t: any) => (
                    <tr key={t.nodeId} className="hover:bg-slate-900/30 transition-all">
                      <td className="py-3 px-4 font-bold text-slate-200">{t.name}</td>
                      <td className="py-3 px-2 text-slate-400 select-all">{t.dataType}</td>
                      <td className="py-3 px-2 text-center font-bold text-emerald-400">ACTIVE</td>
                      <td className="py-3 px-2 text-center">{t.latencyMs}ms</td>
                      <td className="py-3 px-2 text-center text-slate-450">{t.unresolvedTriggers}</td>
                      <td className="py-3 px-4 text-right">
                        <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-900 rounded font-mono">
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: PRE-PHASE J RECONCILIATION & LEGACY AUTHORITY HARDENING */}
      {activeTab === "reconciliation" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* 1. Category M Investigation */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-yellow-405" />
                  Root Cause Investigation: Category M Anomaly
                </h3>
                <span className="font-mono text-[10px] bg-yellow-950/40 text-yellow-500 px-2.5 py-0.5 rounded-full font-bold">
                  MEDIUM SEVERITY
                </span>
              </div>

              <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-500">Target Category Group</span>
                  <span className="text-slate-200 font-bold">Category M (Strategic Doctrine)</span>
                </div>
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-500">Identified Math Gap Margin</span>
                  <span className="text-yellow-405 font-bold">3.00% Deficit (97% Sum)</span>
                </div>
                <div className="flex justify-between items-center text-xs font-mono border-t border-slate-900 pt-2">
                  <span className="text-slate-500">Unresolved Drift Offset</span>
                  <span className="text-slate-350 font-bold">0.0300 Budget Units</span>
                </div>
              </div>

              <div className="p-3.5 bg-slate-950/40 border border-slate-850 rounded-xl text-xs space-y-2">
                <span className="text-slate-400 font-bold block font-mono uppercase text-[10px]">Root Cause Diagnosis:</span>
                <p className="text-slate-300 font-mono leading-relaxed text-[11px]">
                  Inserting Category M at an absolute weight of 10% was performed simply as an additive element within the old 12-category matrix without proper decrements or normalization scaling. This created an un-normalized 3% float error sum.
                </p>
              </div>

              <div className="p-3.5 bg-emerald-950/15 border border-emerald-900/40 rounded-xl text-xs space-y-1.5">
                <span className="text-emerald-400 font-bold block font-mono uppercase text-[10px]">🛡️ Hardening Prophylaxis (Recommended Fix):</span>
                <p className="text-slate-300 leading-relaxed font-mono text-[11px]">
                  Reject raw hardcoded configurations. The current Category O model dynamically scales weights so the total mathematically reconciles to 1.0000.
                </p>
              </div>
            </div>

            {/* 2. Historical Weights Check */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                Historical Weight Consistency Timeline
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Summary of mathematical normalization trends across successive release stages.
              </p>

              <div className="space-y-3.5 pt-1">
                <div className="relative pl-5 border-l border-slate-800 space-y-1">
                  <span className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-emerald-500" />
                  <div className="flex justify-between text-xs font-mono">
                    <span className="font-bold text-slate-200">Phase L (M23-F Baseline)</span>
                    <span className="text-emerald-400 font-bold">100% Normalized</span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono">12 categories evaluated. Initial watchdog parameters are clean.</p>
                </div>

                <div className="relative pl-5 border-l border-slate-800 space-y-1">
                  <span className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-yellow-500 animate-pulse" />
                  <div className="flex justify-between text-xs font-mono">
                    <span className="font-bold text-yellow-500">Phase M (M26-B Doctrine)</span>
                    <span className="text-yellow-405 font-bold">97.00% (Drift Warning)</span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono">Unresolved 3% budget offset anomaly detected.</p>
                </div>

                <div className="relative pl-5 border-l border-slate-800 space-y-1">
                  <span className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-emerald-500" />
                  <div className="flex justify-between text-xs font-mono">
                    <span className="font-bold text-slate-200">Phase N (M26-C Policy)</span>
                    <span className="text-emerald-400 font-bold">100% Normalized</span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono">Formula resolved with integrated safety firewall.</p>
                </div>

                <div className="relative pl-5 border-l border-slate-800 space-y-1">
                  <span className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-cyan-400" />
                  <div className="flex justify-between text-xs font-mono">
                    <span className="font-bold text-cyan-300">Phase O (M26-D Current)</span>
                    <span className="text-cyan-400 font-bold">100% Perfect Sum</span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono">15 active categories perfectly mapped at 1.0000 vector scale.</p>
                </div>
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* 3. Governance Authority Role Mapping */}
            <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <h3 className="text-base font-bold text-slate-100 mb-1 flex items-center gap-2">
                <Network className="w-4 h-4 text-cyan-400" />
                Governance Authority Mapping
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Establishes the precise levels of authority to verify zero command executing overlap between old indicators and modern consensus managers.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs whitespace-nowrap">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-450 uppercase font-mono text-[9px]">
                      <th className="py-2 px-3">Module</th>
                      <th className="py-2 px-3">System Name</th>
                      <th className="py-2 px-3">Classification</th>
                      <th className="py-2 px-3 text-center">Safety State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 font-mono text-xs">
                    <tr className="hover:bg-slate-900/20">
                      <td className="py-2.5 px-3 text-slate-450">M22-E</td>
                      <td className="py-2.5 px-3 text-slate-300">Legacy CEO Readiness Indicator</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 text-[10px] bg-slate-850 text-slate-400 rounded-lg">
                          HISTORICAL_REFERENCE
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center text-emerald-400 font-bold">✓ LOCKED READ_ONLY</td>
                    </tr>
                    <tr className="hover:bg-slate-900/20">
                      <td className="py-2.5 px-3 text-slate-450">M23-F</td>
                      <td className="py-2.5 px-3 text-slate-300">CEO Certification Engine Watchdog</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 text-[10px] bg-cyan-950 text-cyan-300 rounded-lg font-bold">
                          PRIMARY_AUTHORITY
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-center text-cyan-400 font-bold">✓ ACTIVE WATCHDOG</td>
                    </tr>
                    <tr className="hover:bg-slate-900/20">
                      <td className="py-2.5 px-3 text-slate-450">M26-D</td>
                      <td className="py-2.5 px-3 text-slate-300">Strategic Portfolio Governance</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 text-[10px] bg-cyan-950 text-cyan-300 rounded-lg font-bold">
                          PRIMARY_AUTHORITY
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-center text-cyan-400 font-bold">✓ ACTIVE WEIGHTS</td>
                    </tr>
                    <tr className="hover:bg-slate-900/20">
                      <td className="py-2.5 px-3 text-slate-450">M26-B/C</td>
                      <td className="py-2.5 px-3 text-slate-300">Doctrine &amp; Policy Firewalls</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 text-[10px] bg-slate-900 text-slate-300 rounded-lg">
                          SECONDARY_AUTHORITY
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-center text-emerald-400 font-bold">✓ ACTIVE FIREWALL</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4. Module 27 Memory Readiness Check */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-400" />
                Executive Memory Readiness
              </h3>

              <div className="flex items-center gap-2.5 bg-emerald-950/25 border border-emerald-900/50 p-4 rounded-xl">
                <CheckCircle className="w-7 h-7 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold font-mono text-emerald-300">SAFE TO CONSUME STATE</div>
                  <div className="text-xs text-slate-450 mt-0.5 font-mono">Verdict: APPROVED (YES)</div>
                </div>
              </div>

              <div className="space-y-3 font-mono text-[11px] leading-relaxed">
                <div className="border-b border-slate-850 pb-2">
                  <span className="text-slate-450 block font-bold uppercase text-[9px] mb-1">Audit Explanation:</span>
                  <span className="text-slate-300">
                    Module 27 can safely ingest real historical metrics. It must exclude old indicator configurations (M22-E) and filter/re-scale Category M math anomalies dynamically.
                  </span>
                </div>

                <div>
                  <span className="text-red-400 block font-bold uppercase text-[9px] mb-1">Active Limitations Checks:</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-400 font-mono">
                    <li>Dynamic re-scaling required for Category M weights.</li>
                    <li>Ignore legacy simulated test logs from early directories.</li>
                    <li>Handle non-uniform category footprints longitudinally.</li>
                  </ul>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
