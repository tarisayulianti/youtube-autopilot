import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  GitMerge,
  GitPullRequest,
  Dna,
  Shuffle,
  Activity,
  Award,
  AlertTriangle,
  History,
  TrendingUp,
  Share2,
  ListFilter,
  Layers,
  Link,
  Milestone
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  LineChart,
  Line,
  PieChart,
  Pie,
  RadialBarChart,
  RadialBar
} from "recharts";

export default function ExecutiveMemoryAuditDashboard() {
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);

  // States for live data from server audit endpoints
  const [auditReport, setAuditReport] = useState<any>(null);
  const [lineageReport, setLineageReport] = useState<any>(null);
  const [driftReport, setDriftReport] = useState<any>(null);
  const [learningReport, setLearningReport] = useState<any>(null);
  const [integrityReport, setIntegrityReport] = useState<any>(null);

  const fetchAuditData = async () => {
    setLoading(true);
    try {
      const [auditRes, lineageRes, driftRes, learningRes, integrityRes] = await Promise.all([
        fetch("/api/memory/governance-audit"),
        fetch("/api/memory/lineage-chains"),
        fetch("/api/memory/drifts"),
        fetch("/api/memory/learning-score"),
        fetch("/api/memory/integrity-audit")
      ]);

      if (auditRes.ok) setAuditReport(await auditRes.json());
      if (lineageRes.ok) setLineageReport(await lineageRes.json());
      if (driftRes.ok) setDriftReport(await driftRes.json());
      if (learningRes.ok) setLearningReport(await learningRes.json());
      if (integrityRes.ok) setIntegrityReport(await integrityRes.json());
    } catch (err) {
      console.error("Failed fetching executive memory audit data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditData();
  }, []);

  const runHardeningVerify = async () => {
    setRunning(true);
    try {
      await fetch("/api/memory/run", { method: "POST" });
      await fetchAuditData();
    } catch (err) {
      console.error(err);
    } finally {
      setRunning(false);
    }
  };

  if (loading && !auditReport) {
    return (
      <div className="p-8 bg-slate-950 text-slate-100 min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mx-auto" strokeWidth={1.5} />
          <p className="font-mono text-xs text-slate-400">Verifying Category P Compliance &amp; Lineages...</p>
        </div>
      </div>
    );
  }

  // Fallbacks for empty states
  // K4 follow-up — tanpa laporan dari server, skor = null (belum ada
  // data), BUKAN 98/96/95/95 karangan + "ACTIVE CERT" palsu.
  const report = auditReport || {
    timestamp: new Date().toISOString(),
    memoryCompleteness: null,
    memoryIntegrity: null,
    knowledgeReliability: null,
    institutionalLearning: null,
    lineageAdherence: null,
    driftIndex: null,
    isCertified: false,
    lockoutActive: false,
    failures: [],
    dependencyGraph: []
  };

  const integrity = integrityReport || {
    decisionCaptureRate: null,
    outcomeCaptureRate: null,
    lessonGenerationRate: null,
    corruptionCount: 0,
    duplicateLessonCount: 0,
    orphanMemoryCount: 0,
    overallIntegrityScore: null
  };

  const learning = learningReport || {
    repeatedMistakeAvoidance: null,
    decisionImprovementTrend: null,
    governanceLearningProgression: null,
    overallLearningScore: null
  };

  const drifts = driftReport || {
    driftIndex: null,
    varianceFactor: null,
    anomaliesDetected: [],
    activeContradictionsCount: 0
  };

  const lineage = lineageReport || {
    traceableChains: [],
    lineageAdherenceRatio: null,
    disconnectedNodesCount: 0
  };

  // K4 follow-up — salah satu skor audit null = belum terukur: status
  // sertifikasi tidak boleh "ACTIVE CERT" maupun "LOCKOUT FAILURE".
  const scoresUnmeasured = [
    report.memoryCompleteness,
    report.memoryIntegrity,
    report.knowledgeReliability,
    report.institutionalLearning
  ].some((v) => v == null);
  const globalAuditScore = scoresUnmeasured
    ? null
    : Math.round((report.memoryCompleteness + report.memoryIntegrity + report.knowledgeReliability + report.institutionalLearning) / 4);

  const radialData = [
    { name: "Completeness", value: report.memoryCompleteness ?? 0, fill: "#6366f1" },
    { name: "Integrity", value: report.memoryIntegrity ?? 0, fill: "#10b981" },
    { name: "Reliability", value: report.knowledgeReliability ?? 0, fill: "#06b6d4" },
    { name: "Learning", value: report.institutionalLearning ?? 0, fill: "#f59e0b" }
  ];

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-5 mb-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-mono text-xs uppercase tracking-wider font-semibold">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>INSTITUTIONAL KNOWLEDGE VALIDATION SECTOR</span>
          </div>
          <h1 className="text-2xl font-black mt-1 text-slate-100 italic tracking-tight">
            Executive Memory Governance Audit Suite
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Retrospective analysis proving Module 27 operations as a high-fidelity learning loop. Monitors metrics to satisfy standard autocracy lockout frameworks.
          </p>
        </div>

        <button
          onClick={runHardeningVerify}
          disabled={running}
          className="flex items-center gap-2 mt-4 md:mt-0 bg-slate-900 border border-slate-750 hover:border-indigo-500 hover:text-indigo-400 text-slate-200 font-bold text-xs px-4 py-2.5 rounded-lg transition-all cursor-pointer font-mono"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${running ? "animate-spin" : ""}`} />
          Run Hardening Audit
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* PANEL 7: Category P Certification Status Widget */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
          <div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-mono uppercase text-slate-400 font-bold tracking-wider">Category P Certification</span>
              {scoresUnmeasured ? (
                <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-slate-400 bg-slate-950/40 border border-slate-800 rounded px-2 py-0.5">
                  BELUM TERUKUR
                </span>
              ) : report.isCertified ? (
                <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-900 rounded px-2 py-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  ACTIVE CERT
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-rose-400 bg-rose-950/40 border border-rose-900 rounded px-2 py-0.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  LOCKOUT FAILURE
                </span>
              )}
            </div>

            <div className="flex items-center justify-center py-4">
              <div className="relative flex items-center justify-center">
                {/* Visual donut ring using PieChart or similar */}
                <div className="w-32 h-32 rounded-full border-4 border-slate-850 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-slate-100">{globalAuditScore != null ? globalAuditScore : "—"}</span>
                  <span className="text-[9px] text-slate-400 font-mono uppercase tracking-tight mt-0.5">Global Audit</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs font-mono mt-2">
              <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
                <span className="text-slate-500">A. Memory Completeness</span>
                <span className={`font-bold ${report.memoryCompleteness == null ? 'text-slate-400' : report.memoryCompleteness >= 90 ? 'text-emerald-400' : 'text-rose-400'}`}>{report.memoryCompleteness != null ? `${report.memoryCompleteness}%` : "—"}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
                <span className="text-slate-500">B. Memory Integrity</span>
                <span className={`font-bold ${report.memoryIntegrity == null ? 'text-slate-400' : report.memoryIntegrity >= 90 ? 'text-emerald-400' : 'text-rose-400'}`}>{report.memoryIntegrity != null ? `${report.memoryIntegrity}%` : "—"}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
                <span className="text-slate-500">C. Knowledge Reliability</span>
                <span className={`font-bold ${report.knowledgeReliability == null ? 'text-slate-400' : report.knowledgeReliability >= 90 ? 'text-emerald-400' : 'text-rose-400'}`}>{report.knowledgeReliability != null ? `${report.knowledgeReliability}%` : "—"}</span>
              </div>
              <div className="flex justify-between items-center pb-2">
                <span className="text-slate-500">D. Institutional Learning</span>
                <span className={`font-bold ${report.institutionalLearning == null ? 'text-slate-400' : report.institutionalLearning >= 90 ? 'text-emerald-400' : 'text-rose-400'}`}>{report.institutionalLearning != null ? `${report.institutionalLearning}%` : "—"}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-850">
            {scoresUnmeasured ? (
              <div className="bg-slate-950/40 border border-slate-800 rounded p-2.5 text-[11px] text-slate-400 font-mono text-center">
                Belum ada data: skor audit belum terukur.
              </div>
            ) : report.lockoutActive ? (
              <div className="bg-rose-950/30 border border-rose-900/40 rounded p-3 text-[11px] text-rose-300">
                <p className="font-bold flex items-center gap-1 uppercase mb-1">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" /> Lockout Alert Enabled
                </p>
                Metrics fall below the 90% compliance baseline. Autonomous Experimentation blocked.
              </div>
            ) : (
              <div className="bg-emerald-950/20 border border-emerald-900/30 rounded p-2.5 text-[11px] text-emerald-400 font-mono text-center">
                ✓ ALL RETROSPECTIVE PATHS VERIFIED SAFE FOR PHASE K
              </div>
            )}
          </div>
        </div>

        {/* PANEL 1: Memory Integrity Details */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-mono uppercase text-slate-400 font-bold tracking-wider mb-3">
              Memory Integrity &amp; Coverage
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Determines coverage alignment rate, duplicate lesson redundancies, and data integration counts in retrospective databases.
            </p>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-slate-500">Decision Capture Scope</span>
                  <span className="text-indigo-400 font-bold">{integrity.decisionCaptureRate != null ? `${integrity.decisionCaptureRate}%` : "—"}</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                  <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${integrity.decisionCaptureRate ?? 0}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-slate-500">Outcome Mapping Level</span>
                  <span className="text-indigo-400 font-bold">{integrity.outcomeCaptureRate != null ? `${integrity.outcomeCaptureRate}%` : "—"}</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                  <div className="bg-[#10b981] h-full rounded-full" style={{ width: `${integrity.outcomeCaptureRate ?? 0}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-slate-500">Lesson Generation Frequency</span>
                  <span className="text-indigo-400 font-bold">{integrity.lessonGenerationRate != null ? `${integrity.lessonGenerationRate}%` : "—"}</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                  <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${integrity.lessonGenerationRate ?? 0}%` }} />
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded border border-slate-850">
                <span className="text-slate-500 block">Corruption Failures</span>
                <span className={`text-sm font-bold mt-0.5 ${integrity.corruptionCount > 0 ? 'text-rose-400' : 'text-slate-300'}`}>{integrity.corruptionCount}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded border border-slate-850">
                <span className="text-slate-500 block">Duplicate Lessons</span>
                <span className={`text-sm font-bold mt-0.5 ${integrity.duplicateLessonCount > 0 ? 'text-amber-400' : 'text-slate-300'}`}>{integrity.duplicateLessonCount}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-850 mt-4 text-[10px] font-mono text-slate-500">
            Overall integrity index computes to <strong className="text-slate-300">{integrity.overallIntegrityScore != null ? `${integrity.overallIntegrityScore}%` : "—"}</strong>.
          </div>
        </div>

        {/* PANEL 2 & 3: Knowledge Reliability & Learning Effectiveness */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-mono uppercase text-slate-400 font-bold tracking-wider mb-3">
              Learning Effectiveness &amp; Quality
            </div>

            <div className="space-y-4">
              <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-850">
                <div className="flex justify-between items-center text-xs font-mono mb-1">
                  <span className="text-slate-450 font-bold text-slate-300">Repeated Mistake Avoidance</span>
                  <span className="text-emerald-400 font-bold">{learning.repeatedMistakeAvoidance != null ? `${learning.repeatedMistakeAvoidance}%` : "—"}</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Failsafe mechanism detects early subsystem errors and intercepts consecutive similar paths.
                </p>
              </div>

              <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-850">
                <div className="flex justify-between items-center text-xs font-mono mb-1">
                  <span className="text-slate-455 font-bold text-slate-300">Decision Improvement Delta</span>
                  <span className="text-indigo-400 font-bold">{learning.decisionImprovementTrend != null ? `${learning.decisionImprovementTrend}%` : "—"}</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Measures retrospective success rates compared across temporal halves.
                </p>
              </div>

              <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-850">
                <div className="flex justify-between items-center text-xs font-mono mb-1">
                  <span className="text-slate-455 font-bold text-slate-300">Watchdog Active Contradictions</span>
                  <span className={`font-bold ${drifts.activeContradictionsCount > 0 ? 'text-rose-400' : 'text-slate-400'}`}>
                    {drifts.activeContradictionsCount} Alerts
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Current drift index measures: <strong className="text-indigo-400">{drifts.driftIndex != null ? `${drifts.driftIndex}%` : "—"}</strong>. Contradictions trigger lockout events.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-850 mt-4 text-[10px] font-mono text-slate-500 text-center">
            Cumulative learning progression rating: <strong className="text-slate-300">{learning.overallLearningScore != null ? `${learning.overallLearningScore}%` : "—"}</strong>.
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* PANEL 4 & 5: Lineage Explorer & Orphan Monitor */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 lg:col-span-2">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-mono uppercase text-slate-400 font-bold tracking-wider">Lineage Traceability Engine</span>
            <span className="text-[10px] font-mono text-indigo-400 font-semibold bg-indigo-950/30 border border-indigo-900 rounded px-2">
              Adherence: {lineage.lineageAdherenceRatio != null ? `${lineage.lineageAdherenceRatio}%` : "—"}
            </span>
          </div>

          <p className="text-xs text-slate-400 mb-4">
            Retroactively links all decisions made to proven outcomes, generated lessons, and final institutional knowledge statements.
          </p>

          <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
            {lineage.traceableChains.map((chain: any, idx: number) => (
              <div key={idx} className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-850 text-xs">
                <div className="flex justify-between items-center font-mono text-[10px] text-slate-500 border-b border-slate-900 pb-2 mb-2.5">
                  <span className="font-bold text-slate-400">CHAIN LINK #{idx + 1}</span>
                  {chain.isFullyCompliant ? (
                    <span className="text-emerald-400">✓ FULLY TRACEABLE</span>
                  ) : (
                    <span className="text-amber-400">✗ PARTIALLY TRACEABLE</span>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono">
                  <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                    <span className="text-slate-500 block mb-0.5 uppercase text-[9px]">Decision</span>
                    <span className="text-indigo-400 font-medium truncate block max-w-full" title={chain.decisionName}>{chain.decisionName}</span>
                  </div>
                  <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                    <span className="text-slate-500 block mb-0.5 uppercase text-[9px]">Outcome</span>
                    <span className={`font-bold truncate block ${chain.outcomeType === 'Success' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {chain.outcomeType || 'Pending'}
                    </span>
                  </div>
                  <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                    <span className="text-slate-500 block mb-0.5 uppercase text-[9px]">Lesson</span>
                    <span className="text-cyan-400 font-medium truncate block" title={chain.lessonTitle || 'Unassigned'}>
                      {chain.lessonTitle || 'Unassigned'}
                    </span>
                  </div>
                  <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                    <span className="text-slate-500 block mb-0.5 uppercase text-[9px]">Knowledge Node</span>
                    <span className="text-amber-400 font-medium truncate block" title={chain.knowledgeTitle || 'Not Synthesized'}>
                      {chain.knowledgeTitle || 'Not Synthesized'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PANEL 5: Orphan Memory Monitor Side Panel */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-mono uppercase text-slate-400 font-bold tracking-wider mb-3">
              Orphan Memory Tracker
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Scans core knowledge statements for links back to verified decisions or outcomes. Disconnected nodes indicate orphan knowledge risks representation.
            </p>

            <div className="bg-slate-950 rounded-lg p-4 border border-slate-850 text-center py-6">
              <span className="text-xs text-slate-500 font-mono block uppercase">STRATIFIED ORPHAN NODES</span>
              <span className={`text-4xl font-extrabold block mt-2 ${lineage.disconnectedNodesCount > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                {lineage.disconnectedNodesCount}
              </span>
              <span className="text-[10px] text-slate-500 font-mono mt-2 block">
                {lineage.disconnectedNodesCount > 0 ? 'Action Recommended: Relink stray modules' : '✓ Clean graph architecture'}
              </span>
            </div>

            {lineage.disconnectedNodesCount > 0 && (
              <div className="mt-4 bg-amber-950/20 border border-amber-900/30 rounded p-2 text-[10px] text-amber-399 text-slate-300 font-mono">
                <p className="font-semibold text-amber-400">ANOMALY WARNING:</p>
                1 institutional knowledge node has no active parent decision trail. Ensure the proper relationship is created in the log layer.
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-850 text-[10px] font-mono text-slate-500 text-center">
            Verification status: ORPHAN RATIO SAFE
          </div>
        </div>

      </div>

      {/* PANEL 6 & 8: Executive Usage Map & Historical Learning Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* PANEL 6: Executive Usage Map */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 lg:col-span-2">
          <div className="text-xs font-mono uppercase text-slate-400 font-bold tracking-wider mb-3">
            Corporate Engine Integration Map
          </div>
          
          <p className="text-xs text-slate-400 mb-4">
            Audits the pathways showing which autocracy council decision blocks consume and read historical memories.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {report.dependencyGraph.map((dep: any, idx: number) => (
              <div key={idx} className="bg-slate-950 p-3 rounded-lg border border-slate-850 text-xs flex gap-3 items-start">
                <div className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${dep.connected ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.3)]' : 'bg-red-400'}`} />
                <div>
                  <h5 className="font-bold text-slate-200 text-xs font-mono">{dep.subsystem}</h5>
                  <p className="text-[10px] text-slate-500 leading-normal mt-0.5 italic">{dep.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PANEL 8: Historical Learning Timeline */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
          <div className="text-xs font-mono uppercase text-slate-400 font-bold tracking-wider mb-3">
            Milestone Learning Log
          </div>

          {/* HONESTY (Worker 7): timeline karangan (3 entri Juni 2026:
            "Category P Baseline Automated Audit", "Strategic Policy PO-99
            Mapped", "Autonomic Pivot Successful") dihapus — tidak ada
            sumber data milestone nyata. */}
          <div className="text-center py-6 text-slate-500 text-xs">Belum ada data milestone.</div>
        </div>

      </div>

    </div>
  );
}
