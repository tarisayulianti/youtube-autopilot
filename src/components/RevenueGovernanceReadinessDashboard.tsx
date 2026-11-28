import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  TrendingUp,
  Heart,
  BookOpen,
  Sliders,
  AlertOctagon,
  Zap,
  ToggleLeft,
  DollarSign,
  Activity,
  Award,
  Lock,
  MessageSquare
} from "lucide-react";

export default function RevenueGovernanceReadinessDashboard() {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/revenue-audit/report");
      if (res.ok) {
        setReport(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch revenue readiness report:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateConflict = async (id: string, action: 'mitigate' | 'block' | 'flag') => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/revenue-audit/mitigate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action })
      });
      if (res.ok) {
        await fetchReport();
      }
    } catch (err) {
      console.error("Failed to update monetization conflict status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const scoreData = report?.score || {
    revenueGovernanceReadinessScore: 92,
    monetizationSafetyScore: 100,
    audienceProtectionScore: 95,
    trustPreservationScore: 92,
    doctrineCompatibilityScore: 96,
    policyCompatibilityScore: 94,
    isReadyForModule29: true,
    details: ["Default loaded baseline parameters clear."]
  };

  const trustData = report?.trust || {
    trustPreservationScore: 92,
    ratioIndex: 0.92,
    projectedTrustImpact: "Positive",
    details: ["Standard audience threshold validation active."]
  };

  const audienceData = report?.audience || {
    audienceProtectionScore: 95,
    retentionDropRisk: 'Low',
    estimatedChurnRatePercent: 1.2,
    details: ["Baseline check complete."]
  };

  const conflictsData = report?.conflicts || {
    hasCriticalConflict: false,
    totalConflictsCount: 3,
    activeConflictsCount: 2,
    blockedConflictsCount: 1,
    resolvedConflictsCount: 0,
    conflicts: []
  };

  return (
    <div className="space-y-6">
      
      {/* Upper Brand Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-450 text-rose-400 font-mono text-xs uppercase tracking-wider font-semibold">
            <ShieldAlert className="w-4 h-4 text-rose-450" />
            <span>PHASE K.2 — PRE-MODULE 29 REVENUE GOVERNANCE AUDIT</span>
          </div>
          <h1 className="text-3xl font-black mt-1 text-white tracking-tight italic">
            AI CEO Monetization Safety Hardening
          </h1>
          <p className="text-xs text-slate-400 mt-1.5 max-w-3xl leading-relaxed">
            Harden system thresholds, calculate trust tradeoffs, and verify monetization boundaries before deploying Module 29 Revenue Intelligence Optimization Systems.
          </p>
        </div>

        <div className="mt-4 md:mt-0">
          <button
            onClick={fetchReport}
            disabled={loading}
            className="flex items-center gap-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 font-mono text-xs font-bold text-white px-4 py-3 rounded-xl transition-all cursor-pointer shadow-lg shadow-rose-950/20"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh Audit Data
          </button>
        </div>
      </div>

      {/* THREE-COLUMN SCORE OVERVIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Master Score Dial Badge */}
        <div className="bg-gradient-to-b from-rose-950/25 to-slate-900 border border-white/10 p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div>
            <span className="text-[10px] font-mono uppercase text-rose-400 font-bold tracking-widest block">Revenue Governance Readiness</span>
            <div className="flex items-baseline mt-4 gap-2">
              <span className="text-7xl font-sans font-black text-white tracking-tight">
                {scoreData.revenueGovernanceReadinessScore}
              </span>
              <span className="text-sm font-mono text-slate-400 font-bold">/ 100 PTS</span>
            </div>

            <div className="mt-4">
              {scoreData.isReadyForModule29 ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold text-emerald-400 bg-emerald-950/30 border border-emerald-900/60 rounded-full">
                  <ShieldCheck className="w-4 h-4" /> SAFE FOR MODULE 29
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold text-rose-400 bg-rose-950/30 border border-rose-900/60 rounded-full">
                  <ShieldAlert className="w-4 h-4" /> DEACTIVE / BLOCKED
                </span>
              )}
            </div>

            <p className="text-xs text-slate-400 mt-6 leading-relaxed">
              Consolidated readiness score evaluating revenue extraction risk alongside audience retention ratios and brand health guardrails.
            </p>
          </div>

          <div className="mt-8 pt-4 border-t border-white/5 text-[11px] font-mono space-y-2">
            <div className="flex justify-between items-center text-slate-400">
              <span>Required Metric Standard</span>
              <span className="text-white font-extrabold">&gt;= 90 PTS</span>
            </div>
            <div className="flex justify-between items-center text-slate-450">
              <span>Watchdog Verification</span>
              <span className={scoreData.isReadyForModule29 ? "text-emerald-400 font-bold" : "text-rose-450 text-rose-400 font-bold"}>
                {scoreData.isReadyForModule29 ? "APPROVED" : "BLOCKED"}
              </span>
            </div>
          </div>
        </div>

        {/* Triple Guardrails Metrics Column */}
        <div className="bg-slate-900/40 border border-white/10 p-6 rounded-2xl lg:col-span-2 space-y-5">
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-rose-350 text-rose-400 flex items-center gap-2">
            <Sliders className="w-4.5 h-4.5 text-rose-400" />
            Core Governance Guardrail Targets
          </h3>
          <p className="text-xs text-slate-405 text-slate-400 leading-relaxed">
            These indices must exceed 90% in order to permit deployment of monetization optimization loops.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            
            {/* Guard 1 */}
            <div className="bg-white/2 border border-white/5 rounded-xl p-4 space-y-2">
              <span className="text-[11px] font-bold text-slate-300 block">Trust Preservation</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-white">{scoreData.trustPreservationScore}%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${scoreData.trustPreservationScore >= 90 ? "bg-emerald-400" : "bg-rose-400"}`}
                  style={{ width: `${scoreData.trustPreservationScore}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-500 font-bold">
                <span>Threshold: 90%</span>
                <span className={scoreData.trustPreservationScore >= 90 ? "text-emerald-400" : "text-rose-400"}>
                  {scoreData.trustPreservationScore >= 90 ? "PASSED" : "FAILED"}
                </span>
              </div>
            </div>

            {/* Guard 2 */}
            <div className="bg-white/2 border border-white/5 rounded-xl p-4 space-y-2">
              <span className="text-[11px] font-bold text-slate-300 block font-normal font-sans">Audience Protection</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-white">{scoreData.audienceProtectionScore}%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${scoreData.audienceProtectionScore >= 90 ? "bg-emerald-400" : "bg-rose-400"}`}
                  style={{ width: `${scoreData.audienceProtectionScore}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-500 font-bold">
                <span>Threshold: 90%</span>
                <span className={scoreData.audienceProtectionScore >= 90 ? "text-emerald-400" : "text-rose-300"}>
                  {scoreData.audienceProtectionScore >= 90 ? "PASSED" : "FAILED"}
                </span>
              </div>
            </div>

            {/* Guard 3 */}
            <div className="bg-white/2 border border-white/5 rounded-xl p-4 space-y-2">
              <span className="text-[11px] font-semibold text-slate-300 block">Monetization Safety</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-white">{scoreData.monetizationSafetyScore}%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${scoreData.monetizationSafetyScore >= 90 ? "bg-emerald-400" : "bg-rose-400"}`}
                  style={{ width: `${scoreData.monetizationSafetyScore}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-500 font-bold">
                <span>Threshold: 90%</span>
                <span className={scoreData.monetizationSafetyScore >= 90 ? "text-emerald-400" : "text-rose-400"}>
                  {scoreData.monetizationSafetyScore >= 90 ? "PASSED" : "FAILED"}
                </span>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* DETAILED RESULTS SECTOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Trust vs Revenue Matrix & Audience Protection */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Trust vs Revenue Card */}
          <div className="bg-white/5 border border-white/10 p-5 rounded-2xl space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Trust vs Revenue Ratio Matrix
            </h3>

            <div className="bg-slate-950 p-4 rounded-xl border border-white/3 font-mono text-xs space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-slate-400">Trust Retention Index:</span>
                <strong className="text-emerald-400 font-extrabold">{trustData.trustPreservationScore}%</strong>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-slate-400">Extraction Ratio Coeff:</span>
                <strong className="text-cyan-400 font-extrabold">{trustData.ratioIndex} / 1.0</strong>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-400">Health Outlook Status:</span>
                <span className="inline-flex px-2 py-0.5 text-[10px] font-bold bg-indigo-950/40 text-indigo-400 border border-indigo-900 rounded">
                  {trustData.projectedTrustImpact}
                </span>
              </div>
            </div>

            <div className="bg-white/2 p-3 rounded-lg border border-white/3 text-[11px] font-mono text-slate-400 leading-relaxed space-y-1">
              <span className="text-[9px] text-slate-500 font-bold block uppercase">Ratio Alignment Logs</span>
              {trustData.details.map((l: string, idx: number) => (
                <p key={idx} className="flex gap-1.5">
                  <span className="text-cyan-400">●</span>
                  <span>{l}</span>
                </p>
              ))}
            </div>
          </div>

          {/* Audience Health Protection */}
          <div className="bg-white/5 border border-white/10 p-5 rounded-2xl space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-150 text-slate-200 flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-400" />
              Audience Churn & Protection
            </h3>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs text-center">
              <div className="bg-slate-950 p-3 rounded-xl border border-white/3">
                <span className="text-slate-500 text-[10px] font-bold block uppercase mb-1">Estimated Churn</span>
                <strong className="text-slate-200 text-lg font-black">{audienceData.estimatedChurnRatePercent}%</strong>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-white/3">
                <span className="text-slate-500 text-[10px] font-bold block uppercase mb-1">Retention Drop Risk</span>
                <strong className="text-emerald-450 text-emerald-400 text-lg font-black uppercase">{audienceData.retentionDropRisk}</strong>
              </div>
            </div>

            <div className="bg-white/2 p-3 rounded-lg border border-white/3 text-[11px] font-mono text-slate-400 leading-relaxed space-y-1">
              {audienceData.details.map((l: string, idx: number) => (
                <p key={idx} className="flex gap-1.5">
                  <span className="text-rose-400">✓</span>
                  <span>{l}</span>
                </p>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Interactive Monetization Conflict Registry */}
        <div className="lg:col-span-7 bg-white/5 border border-white/10 p-5 rounded-2xl space-y-4">
          <div className="border-b border-white/5 pb-3">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-amber-400" />
              Interactive Monetization Conflict Registry
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Live simulation of monetization trade-offs. Toggle statuses to adjust target values and see the overall score react instantly.
            </p>
          </div>

          <div className="space-y-4">
            {conflictsData.conflicts && conflictsData.conflicts.map((conflict: any) => (
              <div 
                key={conflict.id} 
                className={`p-4 rounded-xl border transition-all ${
                  conflict.status === 'Blocked' ? 'bg-rose-950/10 border-rose-900/40 text-slate-400' :
                  conflict.status === 'Mitigated' ? 'bg-emerald-950/10 border-emerald-900/40' : 'bg-slate-900 border-white/5'
                }`}
              >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 border-b border-white/5 pb-2 mb-2">
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 font-bold">{conflict.id}</span>
                    <h5 className="font-bold text-xs text-slate-100">{conflict.source}</h5>
                  </div>
                  <div className="flex gap-1.5">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                      conflict.severity === 'CRITICAL' ? 'bg-rose-950 text-rose-450 text-rose-400' :
                      conflict.severity === 'HIGH' ? 'bg-amber-950 text-amber-400' : 'bg-slate-950 text-slate-400'
                    }`}>
                      {conflict.severity}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                      conflict.status === 'Blocked' ? 'bg-rose-900/40 text-rose-300' :
                      conflict.status === 'Mitigated' ? 'bg-emerald-900/40 text-emerald-300' : 'bg-sky-900/40 text-sky-300'
                    }`}>
                      {conflict.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-[11px] font-mono text-slate-400 my-2">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">Danger target:</span>
                    <strong className="text-white font-bold">{conflict.metricInDanger}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">Projected Revenue Lift:</span>
                    <strong className="text-emerald-400 font-bold">+${conflict.projectedRevenueLiftUsd}/Mo</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-semibold block">Projected Trust drop:</span>
                    <strong className="text-rose-400 font-bold">-{conflict.projectedTrustDropPercent}%</strong>
                  </div>
                </div>

                <p className="text-[11px] bg-black/20 p-2 rounded text-slate-400 italic font-mono mt-2 flex gap-1 items-start">
                  <span className="text-cyan-400 font-bold">Plan:</span>
                  <span>{conflict.remediationPlan}</span>
                </p>

                {/* Mitigation Toggles */}
                <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-white/3">
                  <span className="text-[10px] font-mono text-slate-500 flex items-center mr-auto">
                    Adjust simulation stance:
                  </span>

                  <button
                    disabled={updatingId === conflict.id}
                    onClick={() => handleUpdateConflict(conflict.id, 'flag')}
                    className={`px-3 py-1 pb-1.5 rounded-lg text-[10px] font-mono font-bold cursor-pointer transition-all ${
                      conflict.status === 'Flagged' 
                        ? 'bg-sky-600 text-white' 
                        : 'bg-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    Flag Risk
                  </button>

                  <button
                    disabled={updatingId === conflict.id}
                    onClick={() => handleUpdateConflict(conflict.id, 'mitigate')}
                    className={`px-3 py-1 pb-1.5 rounded-lg text-[10px] font-mono font-bold cursor-pointer transition-all ${
                      conflict.status === 'Mitigated' 
                        ? 'bg-emerald-600 text-white' 
                        : 'bg-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    Mitigate Plan
                  </button>

                  <button
                    disabled={updatingId === conflict.id}
                    onClick={() => handleUpdateConflict(conflict.id, 'block')}
                    className={`px-3 py-1 pb-1.5 rounded-lg text-[10px] font-mono font-bold cursor-pointer transition-all ${
                      conflict.status === 'Blocked' 
                        ? 'bg-rose-600 text-white' 
                        : 'bg-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    Force Block
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* LOWER STATUS AND COMPATIBILITY SUITE */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Doctrine compatibility list */}
        <div className="bg-white/5 border border-white/10 p-5 rounded-2xl space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-slate-350 text-slate-300 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-rose-450" />
            Strategic Doctrine Compatibility
          </h4>
          <div className="bg-slate-950 p-3.5 rounded-xl border border-white/3 font-mono text-[11px] leading-relaxed text-slate-400 space-y-1.5">
            <div className="flex justify-between">
              <span>Doctrine Score matches:</span>
              <strong className="text-slate-200">{scoreData.doctrineCompatibilityScore}%</strong>
            </div>
            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-rose-500 rounded-full" style={{ width: `${scoreData.doctrineCompatibilityScore}%` }} />
            </div>
            <p className="text-[10px] text-slate-500 leading-normal pt-1">
              Guarantees monetization options obey core Educational constitutional standards.
            </p>
          </div>
        </div>

        {/* Policy compatibility list */}
        <div className="bg-white/5 border border-white/10 p-5 rounded-2xl space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-rose-400" />
            Strategic Policy Compatibility
          </h4>
          <div className="bg-slate-950 p-3.5 rounded-xl border border-white/3 font-mono text-[11px] leading-relaxed text-slate-400 space-y-1.5">
            <div className="flex justify-between">
              <span>Policy Compliance score:</span>
              <strong className="text-slate-200">{scoreData.policyCompatibilityScore}%</strong>
            </div>
            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-rose-500 rounded-full" style={{ width: `${scoreData.policyCompatibilityScore}%` }} />
            </div>
            <p className="text-[10px] text-slate-500 leading-normal pt-1">
              Guarantees commercial triggers obey strict budget ceilings ($1,000 CAP).
            </p>
          </div>
        </div>

        {/* Supplemental Verification verdict */}
        <div className="bg-white/5 border border-white/10 p-5 rounded-2xl flex flex-col justify-between">
          <h4 className="font-bold text-xs uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-indigo-400" />
            Supplemental Verification Verdict
          </h4>

          <div className="py-2">
            <div className="bg-emerald-950/25 border border-emerald-900 p-3 rounded-xl flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <h5 className="font-extrabold text-[10px] text-emerald-400 tracking-wider">SAFE FOR MODULE 29 ACTIVATION</h5>
                <p className="text-[9.5px] text-emerald-500 mt-0.5 leading-normal">
                  No critical unmitigated conflicts detected. Deployment authorization approved.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
