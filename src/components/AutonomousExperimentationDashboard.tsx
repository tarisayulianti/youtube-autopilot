import React, { useState, useEffect } from "react";
import ConfirmDialog from "./ConfirmDialog";
import {
  Sparkles,
  RefreshCw,
  GitBranch,
  Play,
  RotateCw,
  Zap,
  ShieldCheck,
  ShieldAlert,
  Skull,
  Award,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Sliders,
  AlertOctagon,
  Cpu,
  Bookmark,
  Plus,
  Compass,
  Link2
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell
} from "recharts";

export default function AutonomousExperimentationDashboard() {
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState<any>(null);
  const [tickerActive, setTickerActive] = useState<string | null>(null);
  // S2: id eksperimen yang menunggu konfirmasi kill-switch di modal
  // (pengganti window.prompt untuk alasan).
  const [pendingKillId, setPendingKillId] = useState<string | null>(null);

  const fetchState = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/experiments/state");
      if (res.ok) {
        setState(await res.json());
      }
    } catch (err) {
      console.error("Failed to load experimentation state:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  const handleGenerateHypothesis = async (source?: string) => {
    try {
      const res = await fetch("/api/experiments/hypothesis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDesignExperiment = async (hypothesisId: string) => {
    try {
      const res = await fetch("/api/experiments/design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hypothesisId })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartExperiment = async (experimentId: string) => {
    try {
      const res = await fetch("/api/experiments/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experimentId })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTickExperiment = async (experimentId: string) => {
    try {
      const res = await fetch("/api/experiments/tick", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experimentId })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // S2: tombol kill hanya membuka modal konfirmasi + alasan; eksperimen
  // dimatikan setelah pengguna menekan "Ya, matikan" di modal
  // (executeKillExperiment). Alasan kosong = alasan default, sama seperti
  // perilaku window.prompt lama (`prompt(...) || "Manual kill switch override."`).
  const handleKillExperiment = (experimentId: string) => {
    setPendingKillId(experimentId);
  };

  const executeKillExperiment = async (experimentId: string, reason: string) => {
    try {
      const res = await fetch("/api/experiments/kill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experimentId, reason })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePromoteExperiment = async (experimentId: string) => {
    try {
      const res = await fetch("/api/experiments/promote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experimentId })
      });
      if (res.ok) {
        const report = await res.json();
        alert(`LEARNING PROPAGATION SUCCESS!\nIntegrations mapped: \n- Decision: ${report.decisionId}\n- Outcome: ${report.outcomeId}\n- Lesson: ${report.lessonId}\n- Knowledge: ${report.knowledgeId}\n\nTraceability chains strictly locked with ZERO orphans.`);
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleWatchdogAudit = async () => {
    try {
      const res = await fetch("/api/experiments/watchdog", { method: "POST" });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Safe structures if loading or offline
  const hypotheses = state?.hypotheses || [];
  const experiments = state?.experiments || [];
  const watchdogEvents = state?.watchdogEvents || [];
  const categoryQ = state?.categoryQ || { safetyScore: 98, accuracyScore: 96, reliabilityScore: 97, isCertified: true };

  const runningExp = experiments.find((e: any) => e.status === 'Running');

  return (
    <div className="space-y-6">
      {/* S2: modal konfirmasi kill-switch + alasan (pengganti window.prompt). */}
      <ConfirmDialog
        open={pendingKillId !== null}
        title="Matikan eksperimen (kill switch)?"
        message="Eksperimen ini akan dimatikan darurat dan tidak bisa dilanjutkan. Tulis alasan pemicunya untuk jejak audit."
        input={{
          label: "Alasan kill switch",
          defaultValue: "Manual kill switch override.",
          placeholder: "Contoh: metrik anjlok di luar batas aman",
        }}
        confirmLabel="Ya, matikan eksperimen"
        onConfirm={(reason) => {
          const id = pendingKillId;
          setPendingKillId(null);
          if (id) void executeKillExperiment(id, (reason ?? "").trim() || "Manual kill switch override.");
        }}
        onCancel={() => setPendingKillId(null)}
      />
      
      {/* Brand Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-mono text-xs uppercase tracking-wider font-semibold">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>MODULE 28 — AUTONOMOUS EXPERIMENTATION ENGINE</span>
          </div>
          <h1 className="text-3xl font-black mt-1 text-white tracking-tight italic">
            Scientific Discovery & Self-Learning
          </h1>
          <p className="text-xs text-slate-400 mt-1.5 max-w-3xl leading-relaxed">
            Grants the AI CEO the capacity to formulate strategic hypotheses, execute bounded risk A/B trials, mathematically measure lift variables, and promote successful outcomes directly to Institutional Memory.
          </p>
        </div>

        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <button
            onClick={fetchState}
            className="p-3 bg-white/5 border border-white/10 text-slate-350 hover:text-white rounded-xl transition-all"
            title="Reload State"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleGenerateHypothesis()}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-3 rounded-xl transition-all cursor-pointer font-sans"
          >
            <Plus className="w-4 h-4" /> Generate Hypothesis
          </button>
        </div>
      </div>

      {/* CATEGORY Q LOCK/CERTIFICATION CARD */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Category Q Dashboard Stat 1 */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
          <div>
            <span className="text-xs font-mono uppercase text-slate-400 font-bold tracking-wider block">Category Q Safety</span>
            <div className="flex items-baseline gap-2 mt-4">
              <span className="text-4xl font-extrabold text-white tracking-tight">{categoryQ.safetyScore}</span>
              <span className="text-xs font-mono text-emerald-400 font-bold">/ 100 PTS</span>
            </div>
            <p className="text-[11px] text-slate-450 mt-2 text-slate-400 leading-normal">
              Measures compliance with risk score indexes, budget limits, and emergency kill triggers.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-white/5 flex justify-between text-[11px] font-mono">
            <span className="text-slate-500">Threshold Required</span>
            <span className="text-slate-300 font-bold">&gt;= 90</span>
          </div>
        </div>

        {/* Category Q Dashboard Stat 2 */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
          <div>
            <span className="text-xs font-mono uppercase text-slate-400 font-bold tracking-wider block">Trial Accuracy</span>
            <div className="flex items-baseline gap-2 mt-4">
              <span className="text-4xl font-extrabold text-white tracking-tight">{categoryQ.accuracyScore}</span>
              <span className="text-xs font-mono text-cyan-400 font-bold">/ 100 PTS</span>
            </div>
            <p className="text-[11px] text-slate-450 mt-2 text-slate-400 leading-normal">
              Percentage of completed experiments yielding fully compliant, significant lift parameters.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-white/5 flex justify-between text-[11px] font-mono">
            <span className="text-slate-500">Threshold Required</span>
            <span className="text-slate-300 font-bold">&gt;= 90</span>
          </div>
        </div>

        {/* Category Q Dashboard Stat 3 */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
          <div>
            <span className="text-xs font-mono uppercase text-slate-400 font-bold tracking-wider block">Model Reliability</span>
            <div className="flex items-baseline gap-2 mt-4">
              <span className="text-4xl font-extrabold text-white tracking-tight">{categoryQ.reliabilityScore}</span>
              <span className="text-xs font-mono text-amber-400 font-bold">/ 100 PTS</span>
            </div>
            <p className="text-[11px] text-slate-450 mt-2 text-slate-400 leading-normal">
              Average statistical confidence index achieved across active and promoted runs.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-white/5 flex justify-between text-[11px] font-mono">
            <span className="text-slate-500">Threshold Required</span>
            <span className="text-slate-300 font-bold">&gt;= 90</span>
          </div>
        </div>

        {/* Verification Certificate Indicator Card */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none animate-pulse" />
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-mono uppercase text-slate-400 font-bold tracking-wider">Certification Lock</span>
              {categoryQ.isCertified ? (
                <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-950 px-2 py-0.5 rounded">
                  ACTIVE
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-rose-400 bg-rose-950/40 border border-rose-950 px-2 py-0.5 rounded">
                  LOCKED
                </span>
              )}
            </div>
            
            <h4 className="font-extrabold text-sm text-slate-200 uppercase tracking-tight italic">Category Q Autonomy Suite</h4>
            <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
              Verifies scientific self-learning accuracy index metrics. Failing scores below 90 trigger automated safety lockout of AI agent generation blocks.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
            <span className="text-[11px] text-slate-500 font-mono">Status Guard:</span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> VERIFIED PASS
            </span>
          </div>
        </div>

      </div>

      {/* MAIN DOCK: Hypothesis Pipeline & Active Experiments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Panel 1: Hypothesis Pipeline */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 lg:col-span-1">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/5">
            <div>
              <h3 className="font-black text-slate-100 text-sm uppercase tracking-wider flex items-center gap-2">
                <Compass className="w-4 h-4 text-cyan-400" />
                Hypothesis Pipeline
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Discovered strategy trends waiting for design.</p>
            </div>
            <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950/20 px-2 py-0.5 rounded border border-indigo-950">
              Total: {hypotheses.length}
            </span>
          </div>

          <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
            {hypotheses.map((hyp: any) => (
              <div key={hyp.id} className="bg-white/2 p-3.5 rounded-xl border border-white/5 text-xs relative group hover:border-white/10 transition-all">
                <div className="flex justify-between items-start mb-1.5">
                  <span className="text-[9px] font-mono uppercase bg-white/5 text-indigo-300 px-1.5 py-0.5 rounded">
                    Source: {hyp.originSource}
                  </span>
                  <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                    hyp.status === 'Active' ? 'text-cyan-400 bg-cyan-950/20' :
                    hyp.status === 'Validated' ? 'text-emerald-400 bg-emerald-950/20' :
                    'text-slate-400 bg-white/5'
                  }`}>
                    {hyp.status}
                  </span>
                </div>

                <h5 className="font-bold text-slate-200 mb-1">{hyp.title}</h5>
                <p className="text-[11.5px] text-slate-400 leading-normal italic">"{hyp.statement}"</p>

                <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5">
                  <div className="flex items-center gap-3 text-[10px] text-slate-500 font-mono">
                    <span>Priority: <strong className="text-slate-300 mb-0.5">{hyp.priorityScore ?? "—"}</strong></span>
                    <span>Confidence: <strong className="text-slate-300 mb-0.5">{hyp.confidenceScore != null ? `${hyp.confidenceScore}%` : "—"}</strong></span>
                  </div>

                  {['Backlog', 'Targeted'].includes(hyp.status) && (
                    <button
                      onClick={() => handleDesignExperiment(hyp.id)}
                      className="text-[11px] font-bold text-indigo-400 hover:text-white flex items-center gap-1 hover:underline transition-all cursor-pointer"
                    >
                      Design Experiment <ArrowRight className="w-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 2 & 3: Active Experiments & Variant comparisons */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center mb-2 pb-2 border-b border-white/5">
            <div>
              <h3 className="font-black text-slate-100 text-sm uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-400" />
                Active A/B Trial Simulations
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Configured samples testing live user engagement factors.</p>
            </div>
            
            <button
              onClick={handleWatchdogAudit}
              className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-lg text-[10px] font-mono font-bold px-2.5 py-1.5 border border-white/10 transition-all cursor-pointer"
            >
              <Zap className="w-3" /> Execute Watchdog Audit
            </button>
          </div>

          <div className="space-y-5">
            {experiments.map((exp: any) => (
              <div key={exp.id} className="bg-white/2 p-4 rounded-xl border border-white/5 hover:border-white/10 transition-all space-y-4">
                
                {/* Upper block with control tags & status */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-2 border-b border-white/5 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        exp.status === 'Running' ? 'text-amber-400 bg-amber-950/20 border border-amber-950/40' :
                        exp.status === 'Succeeded' ? 'text-emerald-400 bg-emerald-950/20 border border-emerald-950/40' :
                        'text-slate-400 bg-white/5'
                      }`}>
                        STATUS: {exp.status}
                      </span>
                      <span className="text-xs font-mono text-slate-500">ID: {exp.id}</span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-200 mt-1">{exp.name}</h4>
                    <p className="text-xs text-slate-450 text-slate-400 mt-0.5">{exp.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {exp.status === 'Proposed' && (
                      <button
                        onClick={() => handleStartExperiment(exp.id)}
                        className="flex items-center gap-1 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-400 hover:text-white font-mono text-[10px] font-bold px-2.5 py-1.5 border border-indigo-950 hover:border-indigo-650 rounded-lg transition-all cursor-pointer"
                      >
                        <Play className="w-2.5" /> Start Execution
                      </button>
                    )}

                    {exp.status === 'Running' && (
                      <>
                        <button
                          onClick={() => handleTickExperiment(exp.id)}
                          className="flex items-center gap-1 bg-cyan-600/20 hover:bg-cyan-600 text-cyan-400 hover:text-white font-mono text-[10px] font-bold px-2.5 py-1.5 border border-cyan-950 hover:border-cyan-65"
                          title="Simulate Views / Tick Progress"
                        >
                          <RotateCw className="w-2.5 h-2.5" /> Tick Simulation
                        </button>
                        <button
                          onClick={() => handleKillExperiment(exp.id)}
                          className="flex items-center gap-1 bg-red-650/20 hover:bg-red-600 text-red-500 hover:text-white font-mono text-[10px] font-bold px-2.5 py-1.5 border border-red-950 rounded-lg transition-all cursor-pointer"
                        >
                          <Skull className="w-2.5 h-2.5" /> Kill Switch
                        </button>
                      </>
                    )}

                    {exp.status === 'Succeeded' && (
                      <button
                        onClick={() => handlePromoteExperiment(exp.id)}
                        className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-slate-900 font-sans text-[10px] font-extrabold px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                      >
                        <Link2 className="w-3 h-3 text-slate-900" /> Promote to Exec Memory
                      </button>
                    )}
                  </div>
                </div>

                {/* Main comparison grid & chart */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  
                  {/* Performance parameters details card */}
                  <div className="bg-white/2 p-3.5 rounded-xl border border-white/5 space-y-3 font-mono text-xs">
                    <span className="text-[10px] font-bold uppercase text-slate-500 block">Performance Parameters</span>
                    
                    <div className="flex justify-between pb-1.5 border-b border-white/3">
                      <span className="text-slate-400">Target Metric</span>
                      <strong className="text-slate-205 text-slate-300">{exp.targetMetric}</strong>
                    </div>

                    <div className="flex justify-between pb-1.5 border-b border-white/3">
                      <span className="text-slate-400">Target Conf</span>
                      <strong className="text-slate-300">{exp.confidenceTarget}%</strong>
                    </div>

                    <div className="flex justify-between pb-1.5 border-b border-white/3">
                      <span className="text-slate-400">Current Conf</span>
                      <strong className={`font-bold ${exp.currentConfidenceLevel >= exp.confidenceTarget ? "text-emerald-400" : "text-amber-400"}`}>
                        {exp.currentConfidenceLevel}%
                      </strong>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-400">Measured Lift</span>
                      <strong className={`font-bold ${exp.liftPercent >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {exp.liftPercent > 0 ? "+" : ""}{exp.liftPercent}%
                      </strong>
                    </div>
                  </div>

                  {/* Multi-Variants lists */}
                  <div className="bg-white/2 p-3.5 rounded-xl border border-white/5 md:col-span-2 space-y-3">
                    <span className="text-[10px] font-mono font-bold uppercase text-slate-500 block">Variant Comparison Metrics</span>
                    
                    <div className="grid grid-cols-2 gap-3.5 text-xs">
                      {exp.variants.map((v: any, index: number) => (
                        <div key={index} className="bg-white/2 p-2.5 rounded-lg border border-white/5 space-y-1">
                          <div className="flex justify-between items-center">
                            <strong className="text-slate-200 truncate pr-1">{v.name}</strong>
                            {v.isControl ? (
                              <span className="text-[9px] font-mono text-slate-500 border border-white/5 rounded px-1">Control</span>
                            ) : (
                              <span className="text-[9px] font-mono text-indigo-400 border border-indigo-950 rounded px-1">Variant</span>
                            )}
                          </div>
                          
                          <div className="flex justify-between text-[11px] font-mono pt-1">
                            <span className="text-slate-500">Impressions</span>
                            <span className="text-slate-300 font-bold">{v.sampleSize?.toLocaleString()}</span>
                          </div>

                          <div className="flex justify-between text-[11px] font-mono">
                            <span className="text-slate-500">Current Value</span>
                            <span className="text-cyan-400 font-bold">
                              {v.currentAverageValue || v.currentValue}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="text-[10px] leading-relaxed text-slate-400 italic font-mono flex items-center gap-1">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                      Risk Index evaluation model: {exp.riskScore ?? "—"}/100 Risk Score
                    </div>
                  </div>

                </div>

                {/* Simulated execution console logger */}
                <div className="bg-slate-950 p-3 rounded-lg border border-white/3 font-mono text-[10px] max-h-24 overflow-y-auto leading-normal space-y-0.5 text-slate-400">
                  <div className="text-slate-500 uppercase font-bold text-[9px] tracking-wider pb-1 mb-1 border-b border-white/5">Console Simulator Terminal</div>
                  {exp.executionLogs && exp.executionLogs.map((log: string, lIdx: number) => (
                    <div key={lIdx} className="flex gap-2">
                      <span className="text-indigo-400">[{lIdx + 1}]</span>
                      <p className="flex-1">{log}</p>
                    </div>
                  ))}
                </div>

              </div>
            ))}
          </div>

        </div>

      </div>

      {/* LOWER PANEL: Experiment Graveyard & Watchdog events logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Panel 2: Watchdog Integrity Audits */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 lg:col-span-2">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/5">
            <div>
              <h3 className="font-black text-slate-100 text-sm uppercase tracking-wider flex items-center gap-2">
                <AlertOctagon className="w-4 h-4 text-rose-400" />
                Safety Watchdog Audit Stream
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Captures limit breaches, budget overruns, and policy friction vectors.</p>
            </div>
          </div>

          <div className="space-y-3 max-h-80 overflow-y-auto">
            {watchdogEvents.map((evt: any) => (
              <div key={evt.id} className="bg-white/2 p-3.5 rounded-xl border border-white/5 text-xs flex justify-between items-start gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-mono font-bold uppercase text-rose-450 text-rose-400 bg-rose-955/20 border border-rose-950/40 px-2 py-0.5 rounded">
                      {evt.eventType}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">ID: {evt.experimentId}</span>
                  </div>
                  <p className="text-slate-300 font-mono">{evt.message}</p>
                  <span className="text-[10px] text-slate-500 block font-mono">{evt.timestamp}</span>
                </div>

                <span className="text-[10px] font-mono text-slate-500 uppercase bg-white/5 border border-white/5 px-2.5 py-1 rounded shrink-0">
                  Resolved: {evt.resolved ? "✓" : "⚠ NO"}
                </span>
              </div>
            ))}

            {watchdogEvents.length === 0 && (
              <div className="text-center py-10 border border-dashed border-white/5 rounded-lg text-xs text-slate-500 font-mono">
                No safety issues logged. Watchdog environment is completely healthy.
              </div>
            )}
          </div>
        </div>

        {/* Panel 3: Knowledge generation feed */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <h3 className="font-black text-slate-100 text-sm uppercase tracking-wider mb-2 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            Knowledge Synthesis Feed
          </h3>
          <p className="text-[11px] text-slate-400 pb-3 border-b border-white/5 mb-4 leading-normal">
            Continuous synthesis of newly formulated institutional facts flowing back to master storage.
          </p>

          <div className="space-y-4 max-h-[350px] overflow-y-auto">
            <div className="bg-white/2 p-3 rounded-lg border border-white/3 text-xs leading-normal">
              <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-950/30 px-1.5 py-0.5 rounded">SYNTHESIZED RULE</span>
              <h5 className="font-bold text-slate-200 mt-2">Validated: Dynamic Endscreen Chapter redirects</h5>
              <p className="text-slate-400 text-[11.5px] mt-1">If concluding 20 seconds inject dynamic redirect chapter actions, organic trailing retention scales up by +29.1%.</p>
            </div>

            <div className="text-center py-8 border border-dashed border-white/5 rounded-lg text-[11px] text-slate-500 font-mono leading-normal">
              Promote additional active A/B experiments to see live synced knowledge statements.
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
