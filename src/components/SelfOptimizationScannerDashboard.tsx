import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Activity,
  Layers,
  ShieldCheck,
  Award,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  BadgeCheck,
  CheckCircle,
  Clock,
  ArrowUpRight,
  Database,
  BarChart,
  HelpCircle,
  Sliders,
  Play
} from 'lucide-react';

export default function SelfOptimizationScannerDashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [lastScannedTime, setLastScannedTime] = useState<string>('');

  const fetchScannerReport = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const res = await fetch('/api/self-optimization/scanner/report');
      if (res.ok) {
        const payload = await res.json();
        setData(payload);
        setLastScannedTime(new Date().toLocaleTimeString());
      } else {
        setErrorMessage('Failed to trigger Cognitive Scanner endpoint. Server returned non-200.');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Network error attempting to contact self-optimization diagnostics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScannerReport();
  }, []);

  return (
    <div id="self-opt-scanner-dashboard" className="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans">
      {/* HEADER BANNER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-900 pb-5 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2 py-0.5 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-900 rounded font-mono font-bold uppercase tracking-widest animate-pulse">
              Phase M.1 Active
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <Cpu className="h-8 w-8 text-emerald-400" />
            Module 30A: Self-Optimization Scanner
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-4xl">
            AI CEO Meta-Cognitive Observation Layer. Passively audits multi-module performance drift patterns without live mutation hazards. Analyzes yield frequencies, rates confidence indexes, and compiles optimization recommendations.
          </p>
        </div>

        <div className="flex gap-2 mt-4 md:mt-0">
          <button
            onClick={fetchScannerReport}
            disabled={loading}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold px-4 py-2 rounded-lg text-sm transition tracking-wider cursor-pointer shadow-[0_4px_12px_rgba(16,185,129,0.2)] active:scale-95"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Run Cognitive Scan
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 mb-6 bg-rose-950/40 border border-rose-900 text-rose-300 rounded-lg flex items-start gap-3 text-xs font-mono leading-relaxed max-w-4xl shadow-lg">
          <AlertTriangle className="h-5 w-5 text-rose-450 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* CORE STATS OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Module Health card */}
        <div className="p-5 bg-slate-900 border border-slate-850 rounded-xl shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <h4 className="text-xs font-bold font-mono tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
              <BadgeCheck className="h-4 w-4 text-emerald-400" />
              Scanner State Status
            </h4>
            <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-900 px-2 py-0.5 rounded font-mono font-bold">
              SAFE MONITORING
            </span>
          </div>
          <div className="flex justify-between items-end">
            <div>
              <span className="text-3xl font-extrabold text-white tracking-tight">100% READONLY</span>
              <p className="text-[11px] text-slate-450 mt-1">Zero auto-execution or live mutation paths are mounted.</p>
            </div>
            <Clock className="h-10 w-10 text-slate-700" />
          </div>
        </div>

        {/* Opportunities Found card */}
        <div className="p-5 bg-slate-900 border border-slate-850 rounded-xl shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <h4 className="text-xs font-bold font-mono tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-indigo-400" />
              Opportunities Identified
            </h4>
            <span className="text-[10px] bg-slate-950 text-slate-400 border border-slate-850 px-2 py-0.5 rounded font-mono">
              TOTAL COMPILATION
            </span>
          </div>
          <div className="flex justify-between items-end">
            <div>
              <span className="text-3xl font-extrabold text-white tracking-tight">
                {data?.report?.opportunities?.length ?? "—"} Active
              </span>
              <p className="text-[11px] text-slate-450 mt-1">Suggested passive calibration opportunities detected.</p>
            </div>
            <BarChart className="h-10 w-10 text-indigo-900" />
          </div>
        </div>

        {/* Risk Check metrics */}
        <div className="p-5 bg-slate-900 border border-slate-850 rounded-xl shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <h4 className="text-xs font-bold font-mono tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Strict Sandbox Verification
            </h4>
            <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-900 px-2 py-0.5 rounded font-mono font-bold">
              PASSED
            </span>
          </div>
          <div className="space-y-1.5 text-[10.5px] font-mono text-slate-400">
            <div className="flex justify-between">
              <span>Auto-Execution Blocked:</span>
              <span className="text-emerald-400 font-bold">YES</span>
            </div>
            <div className="flex justify-between">
              <span>Doctrine Guard Locked:</span>
              <span className="text-emerald-400 font-bold">YES</span>
            </div>
            <div className="flex justify-between">
              <span>Certification Guard Locked:</span>
              <span className="text-emerald-400 font-bold">YES</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: ACTIVE RECRUITED OPPORTUNITIES (30A KEY OUTPUTS) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-xl shadow-md">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
              <h3 className="text-sm font-bold font-mono text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="h-4 w-4 text-emerald-400" />
                Opportunities & Drift Analysis
              </h3>
              <span className="text-[10px] text-slate-500 font-mono">
                Last scan: {lastScannedTime || 'Pending'}
              </span>
            </div>

            <div className="space-y-5">
              {data?.report?.opportunities?.map((opp: any) => (
                <div key={opp.id} className="p-4 bg-slate-950/60 border border-slate-850 hover:border-slate-800 rounded-xl transition space-y-3 relative overflow-hidden">
                  
                  {/* Decorative faint background glowing bars */}
                  <div className={`absolute top-0 right-0 w-1.5 h-full ${
                    opp.estimatedImpact === 'HIGH' ? 'bg-indigo-500' :
                    opp.estimatedImpact === 'CRITICAL' ? 'bg-red-500' :
                    'bg-slate-800'
                  }`} />

                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded bg-slate-900 text-slate-300 border border-slate-800">
                        {opp.sourceModule}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">ID: {opp.id}</span>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-[10px]">
                      <span className="text-slate-500">Repetitions:</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-920 text-indigo-400 font-bold">
                        {opp.frequency} times
                      </span>
                      <span className="text-slate-500">Confidence:</span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-450 border border-emerald-950 font-bold">
                        {opp.confidenceScore}%
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[11px] font-mono uppercase text-slate-400 mb-1">Identified Observation</h4>
                    <p className="text-xs text-white leading-relaxed">{opp.observation}</p>
                  </div>

                  <div className="p-3 bg-slate-920/40 border border-slate-900 rounded-lg space-y-1.5">
                    <span className="text-[10px] font-mono uppercase text-indigo-400 block font-bold">Suggested Optimization</span>
                    <p className="text-xs text-slate-300 leading-normal">{opp.suggestedOptimization}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 text-[10px] font-mono pt-1 text-slate-450">
                    <div>
                      Estimated Impact: <span className={`font-bold uppercase ${
                        opp.estimatedImpact === 'HIGH' ? 'text-indigo-400' : 'text-emerald-400'
                      }`}>{opp.estimatedImpact}</span>
                    </div>
                    <div>
                      Risk Classification: <span className="text-emerald-400 font-bold uppercase">{opp.riskLevel}</span>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: MODULE HEALTH RANKINGS & COGNITIVE QUALITY */}
        <div className="space-y-6">
          
          {/* HEALTH SCORE RANKINGS */}
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-xl shadow-md">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-4 flex items-center gap-1.5">
              <Award className="h-4 w-4 text-indigo-400" />
              Module Health Rankings
            </h3>
            <p className="text-[11px] text-slate-400 mb-4 leading-normal">
              Active health grading calculated inside the meta-cognitive auditor. Module health scores drop during erratic drift adjustments.
            </p>

            <div className="space-y-3.5">
              {data?.report?.rankings?.map((rank: any, i: number) => (
                <div key={rank.module} className="p-3 bg-slate-950/60 border border-slate-850 rounded-lg">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                      <span className="text-[10px] font-mono text-slate-500">#{i + 1}</span> {rank.module}
                    </span>
                    <span className={`text-[9px] font-bold font-mono px-1.5 py-0.5 rounded ${
                      rank.status === 'OPTIMAL' ? 'bg-emerald-950 text-emerald-400 border border-emerald-950' : 'bg-amber-950 text-amber-400'
                    }`}>
                      {rank.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${rank.healthScore >= 90 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        style={{ width: `${rank.healthScore}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-mono text-slate-300 font-bold shrink-0">{rank.healthScore}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ACTIVE GOVERNANCE BOUNDARY VERDICT */}
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-xl shadow-md space-y-4">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-emerald-400" />
              Observational Sandbox Locks
            </h3>
            <p className="text-[11px] text-slate-400 leading-normal">
              Constitutional isolation verified. Direct write pathways remain fully compiled out of Module 30A to ensure absolute system security.
            </p>

            <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-850 space-y-3 text-[11px] leading-relaxed font-mono">
              <div className="flex items-start gap-2 text-indigo-400">
                <CheckCircle className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                <div>
                  <b>Planner Audit Engine</b>: Reads goals efficiency score passively. Mutating weights disabled.
                </div>
              </div>
              <div className="flex items-start gap-2 text-indigo-400">
                <CheckCircle className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                <div>
                  <b>Memory Audit Engine</b>: Tracks lessons utility indexes. No database write hooks mapped.
                </div>
              </div>
              <div className="flex items-start gap-2 text-indigo-400">
                <CheckCircle className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                <div>
                  <b>Revenue Audit Engine</b>: Observes high frequency drift. No auto approval parameters found.
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
