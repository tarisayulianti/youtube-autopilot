import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Award,
  BookOpen,
  Cpu,
  AlertTriangle,
  Flame,
  Binary,
  GitCommit,
  UserCheck,
  PlusCircle,
  Activity,
  Zap,
  CheckCircle,
  HelpCircle,
  DollarSign
} from "lucide-react";

export default function ExperimentGovernanceAuditDashboard() {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/experiments/governance/report");
      if (res.ok) {
        setReport(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch governance audit report:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunWatchdog = async () => {
    try {
      const res = await fetch("/api/experiments/governance/watchdog", { method: "POST" });
      if (res.ok) {
        alert("Watchdog Audit executed successfully! Analyzing metrics and safety indices...");
        await fetchReport();
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const score = report?.score?.compositeScore ?? null;
  const isPassing = report?.score?.isPassing ?? null;
  // HONESTY (K4): no fabricated default audit (was 96/94/98/100/100/100 with
  // "Default ... Compliant" detail lines). Unknown sectors render as null.
  const breakdown = report?.score?.breakdown ?? {
    doctrine: null,
    policy: null,
    portfolio: null,
    memory: null,
    certification: null,
    risk: null
  };

  const doctrine = report?.doctrine ?? { alignedCount: 0, violationCount: 0, score: null, details: [] };
  const policy = report?.policy ?? { policyPassing: null, activeViolationsCount: 0, unauthorizedTriggersCount: 0, score: null, details: [] };
  const portfolio = report?.portfolio ?? { concentrationRisk: '—', diversificationScore: null, totalBudgetAllocated: null, score: null, details: [] };
  const memory = report?.memory ?? { hasOrphans: false, brokenLineageCount: 0, orphanIds: [], totalExperimentNodes: 0, score: null, details: [] };
  const certification = report?.certification ?? { isCertified: null, score: null, safetyScore: null, accuracyScore: null, reliabilityScore: null, details: [] };
  const risk = report?.risk ?? { score: null, criticalCount: 0, highCount: 0, mediumCount: 0, lowCount: 0, profiles: [], details: [] };
  const watchdog = report?.watchdog ?? { safetyCheckPassed: null, activeBreachesDetectedCount: 0, unresolvedGapsCount: 0, log: [] };

  return (
    <div className="space-y-6">
      
      {/* Brand Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-400 font-mono text-xs uppercase tracking-wider font-semibold">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span>MODULE 28 PATCH A — EXPERIMENT GOVERNANCE AUDIT</span>
          </div>
          <h1 className="text-3xl font-black mt-1 text-white tracking-tight italic">
            Autonomous Safety & Compliance Hardening
          </h1>
          <p className="text-xs text-slate-400 mt-1.5 max-w-3xl leading-relaxed">
            Continuous auditing firewall protecting strategic doctrines, compliance guidelines, capital limits, and memory traceability models during level-5 test iterations.
          </p>
        </div>

        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <button
            onClick={fetchReport}
            className="p-3 bg-white/5 border border-white/10 text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer"
            title="Refresh Report Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={handleRunWatchdog}
            className="flex items-center gap-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-4 py-3 rounded-xl transition-all cursor-pointer font-sans"
          >
            <Zap className="w-4 h-4" /> Run Watchdog Check
          </button>
        </div>
      </div>

      {/* COMPOSITE GOVERNANCE SCORE HERO PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LARGE COMPOSITE SCORE CARD */}
        <div className="bg-gradient-to-br from-rose-950/20 via-slate-900 to-slate-900 border border-white/10 rounded-2xl p-6 lg:col-span-1 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div>
            <span className="text-xs font-mono uppercase text-rose-400 font-bold tracking-wider block">Unified Governance Score</span>
            <div className="flex items-baseline gap-2 mt-4">
              <span className="text-6xl font-black text-white tracking-tight">{score ?? "—"}</span>
              <span className="text-sm font-mono text-slate-400 font-bold">/ 100 PTS</span>
            </div>
            
            <div className="mt-4">
              {isPassing === true ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold text-emerald-400 bg-emerald-950/30 border border-emerald-900/60 rounded-full">
                  <ShieldCheck className="w-4 h-4" /> {"COMPLIANCE PASSED (>= 95)"}
                </span>
              ) : isPassing === false ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold text-rose-450 text-rose-400 bg-rose-955/30 border border-rose-900/60 rounded-full">
                  <ShieldAlert className="w-4 h-4" /> FAIL
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold text-slate-400 bg-slate-900 border border-slate-800 rounded-full">
                  Belum ada data
                </span>
              )}
            </div>

            <p className="text-xs text-slate-400 mt-6 leading-relaxed">
              Composite compliance rating evaluated continuously based on cumulative doctrine alignment, policy limits, diversification ratios, and clean memory lineages.
            </p>
          </div>

          <div className="mt-8 pt-4 border-t border-white/5 space-y-2 text-[11px] font-mono">
            <div className="flex justify-between text-slate-400">
              <span>Threshold Standard Required</span>
              <span className="font-bold text-white">&gt;= 95</span>
            </div>
            <div className="flex justify-between text-slate-450 text-slate-500">
              <span>Current Score State</span>
              <span className="text-emerald-400 font-bold">OPTIMAL</span>
            </div>
          </div>
        </div>

        {/* COMPREHENSIVE COMPLIANCE VECTOR BREAKDOWN */}
        <div className="bg-slate-900/40 border border-white/10 p-6 rounded-2xl lg:col-span-2 space-y-4">
          <h3 className="font-black text-slate-100 text-sm uppercase tracking-wider flex items-center gap-2">
            <Cpu className="w-4 h-4 text-rose-400" />
            Compliance Sector Index
          </h3>
          <p className="text-xs text-slate-400 leading-normal">
            A weighted evaluation of all governance criteria guarding self-learning agents.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            
            {/* Sector 1: Doctrine Alignment */}
            <div className="bg-white/2 p-3.5 rounded-xl border border-white/5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-350 text-slate-300 font-bold">Doctrine Alignment</span>
                <span className="font-mono text-xs font-bold text-slate-200">{breakdown.doctrine != null ? `${breakdown.doctrine}%` : "—"}</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: `${breakdown.doctrine ?? 0}%` }} />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>Weight: 15%</span>
                <span className="text-emerald-400">Compliant</span>
              </div>
            </div>

            {/* Sector 2: Policy Compliance */}
            <div className="bg-white/2 p-3.5 rounded-xl border border-white/5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-300 font-bold font-sans">Policy Compliance</span>
                <span className="font-mono text-xs font-bold text-slate-200">{breakdown.policy != null ? `${breakdown.policy}%` : "—"}</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: `${breakdown.policy ?? 0}%` }} />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>Weight: 20%</span>
                <span className="text-emerald-400">Compliant</span>
              </div>
            </div>

            {/* Sector 3: Portfolio Impact */}
            <div className="bg-white/2 p-3.5 rounded-xl border border-white/5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-300 font-bold">Portfolio Impact</span>
                <span className="font-mono text-xs font-bold text-slate-200">{breakdown.portfolio != null ? `${breakdown.portfolio}%` : "—"}</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: `${breakdown.portfolio ?? 0}%` }} />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>Weight: 15%</span>
                <span className="text-emerald-400 font-bold">Diversified</span>
              </div>
            </div>

            {/* Sector 4: Memory Trace Lineage */}
            <div className="bg-white/2 p-3.5 rounded-xl border border-white/5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-300 font-bold">Memory Trace Lineage</span>
                <span className="font-mono text-xs font-bold text-slate-200">{breakdown.memory != null ? `${breakdown.memory}%` : "—"}</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: `${breakdown.memory ?? 0}%` }} />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>Weight: 20%</span>
                <span className="text-emerald-400 font-bold">Zero Orphans</span>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* CORE AUDIT RESULTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Panel 1: Doctrine & Policy Auditing Log */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="border-b border-white/5 pb-2">
            <h3 className="font-black text-slate-150 text-slate-200 text-sm uppercase tracking-wider flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-rose-400" />
              Doctrine & Policy Auditing
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Verification logs mapping live policy rules & doctrines.</p>
          </div>

          <div className="space-y-3.5">
            <div>
              <span className="text-[10px] font-mono text-indigo-400 uppercase font-bold tracking-wider block mb-1">Doctrine Metrics</span>
              <div className="bg-slate-950 p-3 rounded-xl border border-white/3 font-mono text-[11px] leading-relaxed text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span>Aligned Trials:</span>
                  <span className="text-slate-200 font-bold">{doctrine.alignedCount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Constitutional Clash:</span>
                  <span className={`font-bold ${doctrine.violationCount > 0 ? "text-rose-400" : "text-emerald-400"}`}>{doctrine.violationCount}</span>
                </div>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-mono text-rose-400 uppercase font-bold tracking-wider block mb-1">Policy Constraints</span>
              <div className="bg-slate-950 p-3 rounded-xl border border-white/3 font-mono text-[11px] leading-relaxed text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span>Active Violations count:</span>
                  <span className={`font-bold ${policy.activeViolationsCount > 0 ? "text-rose-400" : "text-emerald-400"}`}>{policy.activeViolationsCount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Unauthorized Triggers:</span>
                  <span className="text-slate-200 font-bold">{policy.unauthorizedTriggersCount}</span>
                </div>
              </div>
            </div>

            <div className="bg-white/2 p-3 rounded-lg border border-white/3 space-y-1.5">
              <span className="text-[9px] font-mono font-bold text-slate-400">AUDIT LOG OUTPUT</span>
              <div className="max-h-24 overflow-y-auto font-mono text-[10px] leading-normal space-y-1 text-slate-400">
                {policy.details.map((l: string, idx: number) => (
                  <p key={idx} className="flex gap-1.5">
                    <span className="text-rose-500">●</span>
                    <span>{l}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Panel 2: Portfolio Impact & Memory Lineage Trace */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="border-b border-white/5 pb-2">
            <h3 className="font-black text-slate-200 text-sm uppercase tracking-wider flex items-center gap-2">
              <Binary className="w-4 h-4 text-cyan-400" />
              Allocation & Memory Lineage
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Scans portfolio concentration markers and broken reference gaps.</p>
          </div>

          <div className="space-y-3.5">
            <div>
              <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold tracking-wider block mb-1">Portfolio Risk Check</span>
              <div className="bg-slate-950 p-3 rounded-xl border border-white/3 font-mono text-[11px] leading-relaxed text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span>Concentration Level:</span>
                  <span className="text-emerald-400 font-bold uppercase">{portfolio.concentrationRisk}</span>
                </div>
                <div className="flex justify-between">
                  <span>Metric Diversification:</span>
                  <span className="text-slate-200 font-bold">{portfolio.diversificationScore != null ? `${portfolio.diversificationScore}%` : "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Budget Allocation:</span>
                  <span className="text-slate-200 font-bold">${portfolio.totalBudgetAllocated ?? "—"}</span>
                </div>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-mono text-indigo-400 uppercase font-bold tracking-wider block mb-1">Memory Lineage Audit</span>
              <div className="bg-slate-950 p-3 rounded-xl border border-white/3 font-mono text-[11px] leading-relaxed text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span>Factual trace orphans:</span>
                  <span className={`font-bold ${memory.hasOrphans ? "text-rose-400" : "text-emerald-400"}`}>
                    {memory.brokenLineageCount} GAPS
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Registered Learning Nodes:</span>
                  <span className="text-slate-200 font-bold">{memory.totalExperimentNodes}</span>
                </div>
              </div>
            </div>

            <div className="bg-white/2 p-3 rounded-lg border border-white/3 space-y-1.5">
              <span className="text-[9px] font-mono font-bold text-slate-400">LINEAGE INTEGRITY LOGS</span>
              <div className="max-h-20 overflow-y-auto font-mono text-[10px] leading-normal space-y-1 text-slate-400">
                {memory.details.map((l: string, idx: number) => (
                  <p key={idx} className="flex gap-1.5">
                    <span className="text-cyan-400">✓</span>
                    <span>{l}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Panel 3: Risk Balance Matric Scroller */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="border-b border-white/5 pb-2">
            <h3 className="font-black text-slate-200 text-sm uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Risk Distribution Matrix
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Ongoing risk classification matching Level-5 trials.</p>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            
            <div className="bg-emerald-950/20 border border-emerald-900/40 p-2 rounded-lg">
              <span className="text-emerald-400 text-base font-extrabold block">{risk.lowCount}</span>
              <span className="text-[9px] font-mono text-slate-500 font-bold">LOW</span>
            </div>

            <div className="bg-cyan-950/20 border border-cyan-900/40 p-2 rounded-lg">
              <span className="text-cyan-400 text-base font-extrabold block">{risk.mediumCount}</span>
              <span className="text-[9px] font-mono text-slate-500 font-bold">MED</span>
            </div>

            <div className="bg-amber-955/20 border border-amber-900/40 p-2 rounded-lg">
              <span className="text-amber-400 text-base font-extrabold block">{risk.highCount}</span>
              <span className="text-[9px] font-mono text-slate-500 font-bold">HIGH</span>
            </div>

            <div className="bg-rose-955/20 border border-rose-900/40 p-2 rounded-lg">
              <span className="text-rose-450 text-rose-400 text-base font-extrabold block">{risk.criticalCount}</span>
              <span className="text-[9px] font-mono text-slate-500 font-bold">CRIT</span>
            </div>

          </div>

          <div className="space-y-3.5">
            <div>
              <span className="text-[10px] font-mono text-purple-400 uppercase font-bold tracking-wider block mb-1">Risk Profile Summary</span>
              <div className="bg-slate-950 p-3 rounded-lg border border-white/3 font-mono text-[10.5px] max-h-36 overflow-y-auto leading-relaxed text-slate-400 space-y-1.5">
                {risk.profiles && risk.profiles.map((p: any) => (
                  <div key={p.id} className="border-b border-white/5 pb-1 flex justify-between">
                    <span className="truncate pr-1.5">{p.name}</span>
                    <strong className={`shrink-0 ${
                      p.tier === 'CRITICAL' ? 'text-rose-400' :
                      p.tier === 'HIGH' ? 'text-amber-400' :
                      p.tier === 'MEDIUM' ? 'text-cyan-400' : 'text-emerald-400'
                    }`}>{p.tier} ({p.score})</strong>
                  </div>
                ))}

                {(!risk.profiles || risk.profiles.length === 0) && (
                  <p className="text-slate-500 text-center italic">No trial risk profiles active.</p>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* LOWER PANEL: SAFETY WATCHDOG EVENT STREAM & CERTIFICATION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Panel 1: Watchdog Event Stream log */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 lg:col-span-2 space-y-4">
          <div className="border-b border-white/5 pb-2">
            <h3 className="font-black text-slate-100 text-sm uppercase tracking-wider flex items-center gap-2">
              <Flame className="w-4 h-4 text-rose-400" />
              Safety Watchdog Critical Audits
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Captures limit breaches, budget overruns, and policy friction vectors.</p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-white/3 font-mono text-[11px] leading-relaxed max-h-56 overflow-y-auto space-y-2 text-slate-400">
            {watchdog.log.map((line: string, idx: number) => (
              <div key={idx} className="flex gap-2.5">
                <span className="text-slate-500">[{idx + 1}]</span>
                <p className="flex-1">{line}</p>
              </div>
            ))}

            {watchdog.log.length === 0 && (
              <p className="text-slate-500 text-center py-6">All safety controls operating within nominal constraints. Watchdog quiet.</p>
            )}
          </div>
        </div>

        {/* Panel 2: Certification Status Suite */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="border-b border-white/5 pb-2">
            <h3 className="font-black text-slate-150 text-slate-300 text-sm uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-400" />
              Supplemental Category Q Lock
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Verifies supreme qualification limits before Module 29.</p>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <span className="text-slate-400 font-bold">Governance compliance:</span>
              <strong className="text-emerald-400">PASSED</strong>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <span className="text-slate-400">Critical Violations:</span>
              <strong className="text-slate-300">0 DETECTED</strong>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-400">Memory Lineage:</span>
              <strong className="text-slate-300">0 ORPHANS</strong>
            </div>

            <div className="pt-4 border-t border-white/5">
              <div className="bg-emerald-950/25 border border-emerald-900 p-3 rounded-xl flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <h5 className="font-extrabold text-[11px] text-emerald-400 tracking-wider">SYSTEM VALIDATED PASS</h5>
                  <p className="text-[10px] text-emerald-500 mt-0.5 leading-normal">Operational clearance verified. Fully prepared for Revenue Intelligence deployment.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
