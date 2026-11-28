import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Gauge,
  Zap,
  Activity,
  RefreshCw,
  Lock,
  Unlock,
  AlertTriangle,
  Flame,
  Clock,
  Layers,
  Terminal,
  Server,
  TrendingUp,
  Cpu
} from 'lucide-react';

interface CycleRepetition {
  loopPath: string[];
  repetitionCount: number;
  riskStatus: 'NEGLIGIBLE' | 'ELEVATED' | 'DANGEROUS';
}

interface RecursionRiskReport {
  recursionRiskScore: number;
  recursionSafetyScore: number;
  cycleRepetitionsDetected: CycleRepetition[];
  overStabilizationDetected: boolean;
}

interface OptimizationIntensityReport {
  optimizationIntensityScore: number;
  throttleFactor: number;
  throttleEfficiency: number;
  recentExecutionsPerMinute: number;
  burstModeActive: boolean;
}

interface BoundaryThresholds {
  maxDriftTolerance: number;
  maxSimulationRecursionDepth: number;
  maxMemoryCompressionRatio: number;
}

interface BoundaryViolationReport {
  thresholds: BoundaryThresholds;
  currentDrift: number;
  currentRecursionDepth: number;
  currentMemoryCompressionRatio: number;
  violationsDetected: string[];
  boundaryCompliance: number;
}

interface SafetyWatchdogAlert {
  alertId: string;
  source: 'DRIFT_SPIKE_DETECTOR' | 'RECURSION_BURST_MONITOR' | 'MEMORY_STABILIZATION_GUARD';
  severity: 'WARNING' | 'SOFT_LOCK' | 'HARD_LOCK';
  description: string;
  triggeredAt: string;
}

interface CompleteSafetyReport {
  timestamp: string;
  systemSafetyIndex: number;
  safetyVerdict: 'SAFE' | 'STABLE WITH THROTTLE' | 'DEGRADED' | 'CRITICAL LOCKDOWN';
  allowedActions: string[];
  blockedModules: string[];
  recommendedFreezeLevel: 'NONE' | 'LEVEL_1_SUSPEND' | 'LEVEL_2_MUTATION_LOCK' | 'LEVEL_3_FULL_FREEZE';
  signal: {
    status: 'SAFE' | 'CAUTION' | 'CRITICAL' | 'LOCKDOWN';
    overallScore: number;
    lastEvaluationTimestamp: string;
    mitigationActive: boolean;
  };
  recursion: RecursionRiskReport;
  intensity: OptimizationIntensityReport;
  boundaries: BoundaryViolationReport;
  watchdogAlerts: SafetyWatchdogAlert[];
}

export default function SafetyRegulatorDashboard() {
  const [report, setReport] = useState<CompleteSafetyReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const fetchSafetyData = async (triggerScan = false) => {
    if (triggerScan) {
      setIsRefreshing(true);
      await new Promise(resolve => setTimeout(resolve, 800));
    } else {
      setLoading(true);
    }

    try {
      const res = await fetch('/api/self-optimization/safety-regulator/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        setError(null);
      } else {
        setError('Failed to fetch self-optimization safety regulatory data.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to Safety Regulator system was interrupted.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSafetyData();
  }, []);

  if (loading && !report) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400 space-y-4">
        <RefreshCw className="h-10 w-10 animate-spin text-emerald-400" />
        <div className="space-y-1 text-center">
          <p className="text-xs font-mono tracking-widest uppercase text-emerald-300">
            LOADING M.19 SAFETY SHIELD REGULATOR...
          </p>
          <p className="text-[11px] text-slate-500">Querying real-time risk scores, boundary conditions & throttles</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-12 bg-rose-950/20 border border-rose-900/30 rounded-2xl text-center space-y-4 max-w-xl mx-auto my-8">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold text-slate-100 font-display">Safety Regulator Unreachable</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{error || 'Impedance mismatch in safety audit compliance.'}</p>
        <button
          onClick={() => fetchSafetyData()}
          className="px-5 py-2.5 bg-emerald-650 hover:bg-emerald-600 transition text-white font-semibold rounded-xl text-xs uppercase tracking-wider font-mono cursor-pointer"
        >
          Initialize Safety Regulator
        </button>
      </div>
    );
  }

  const {
    systemSafetyIndex,
    safetyVerdict,
    allowedActions,
    blockedModules,
    recommendedFreezeLevel,
    signal,
    recursion,
    intensity,
    boundaries,
    watchdogAlerts
  } = report;

  // Verdict design maps
  const verdictStyleMap = {
    'SAFE': {
      bg: 'bg-emerald-500/10 border-emerald-500/30',
      text: 'text-emerald-400',
      statusLabel: 'SYSTEM SECURE',
      icon: <ShieldCheck className="h-12 w-12 text-emerald-400" />
    },
    'STABLE WITH THROTTLE': {
      bg: 'bg-amber-500/10 border-amber-500/30',
      text: 'text-amber-400',
      statusLabel: 'THROTTLED STABILITY',
      icon: <ShieldAlert className="h-12 w-12 text-amber-400" />
    },
    'DEGRADED': {
      bg: 'bg-orange-500/10 border-orange-500/30',
      text: 'text-orange-400',
      statusLabel: 'DEGRADED SHIELD',
      icon: <AlertTriangle className="h-12 w-12 text-orange-400" />
    },
    'CRITICAL LOCKDOWN': {
      bg: 'bg-rose-500/10 border-rose-500/30',
      text: 'text-rose-400',
      statusLabel: 'EMERGENCY LOCKDOWN',
      icon: <Lock className="h-12 w-12 text-rose-400" />
    }
  };

  const currentVerdictStyle = verdictStyleMap[safetyVerdict] || verdictStyleMap['SAFE'];

  return (
    <div className="space-y-8 animate-fadeIn text-slate-100">
      
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 h-48 w-48 bg-rose-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/4 bottom-0 h-32 w-32 bg-amber-500/5 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-500/15 text-rose-400 border border-rose-500/25 rounded-full text-xs font-mono font-bold tracking-wider">
              <ShieldCheck className="h-3.5 w-3.5 text-rose-400 animate-pulse" />
              PHASE M.19 — SAFETY REGULATOR LAYER
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
              AI CEO Safety Regulator Console
            </h1>
            <p className="text-slate-400 text-sm max-w-3xl leading-relaxed">
              Acts as the ultimate <b>"Brake System" for the AI CEO</b>. Restricts unchecked recursive optimization cycles, evaluates safe system execution boundaries, and triggers protective throttles or lockdowns to guarantee 100% architectural integrity.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => fetchSafetyData(true)}
              disabled={isRefreshing}
              className="px-5 py-3 bg-slate-900 hover:bg-slate-850 border border-slate-780 text-white rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer transition flex items-center gap-2 font-bold shadow-lg shadow-slate-950/40"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
              {isRefreshing ? 'Re-scanning system...' : 'Recalculate Safety Profile'}
            </button>
          </div>
        </div>

        {/* COMPOSITE VERDICT FOOTER */}
        <div className={`mt-5 p-4 border rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition duration-350 ${currentVerdictStyle.bg}`}>
          <div className="flex items-center gap-4">
            {currentVerdictStyle.icon}
            <div>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">GOVERNANCE VERDICT</span>
              <span className="text-base font-bold text-white tracking-wide">
                SYSTEM SAFETY STATUS: <b className={`${currentVerdictStyle.text}`}>{safetyVerdict}</b>
              </span>
              <p className="text-xs text-slate-400 mt-0.5">
                Active protective constraints are running in compliance with Human Advisory parameters.
              </p>
            </div>
          </div>
          <div className="bg-slate-950/60 border border-slate-800/60 p-3 rounded-lg text-right min-w-[150px]">
            <span className="text-[9px] text-slate-500 block uppercase font-mono font-bold">SYSTEM SAFETY INDEX</span>
            <span className="text-2xl font-black font-mono text-emerald-400">{systemSafetyIndex}%</span>
          </div>
        </div>
      </div>

      {/* THREE METER ROW: RECURSION, INTENSITY, STABILITY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* RECURSION RISK METER */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Layers className="h-4.5 w-4.5 text-rose-400" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Recursion Risk Meter</h3>
              </div>
              <span className="px-2 py-0.5 bg-rose-500/10 border border-rose-500/25 rounded-full text-rose-400 font-mono text-[9px] font-bold">
                RISK: {recursion.recursionRiskScore}%
              </span>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              Monitors the risk of runaway self-improvement loop repetitions (e.g., M.9 Orchestrator to M.11 Recommendation Engine cycles) or over-stabilization loops.
            </p>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850/80 space-y-4">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Recursion Safety</span>
                <span className="text-emerald-400 font-bold">{recursion.recursionSafetyScore}% Secure</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${recursion.recursionSafetyScore}%` }}
                />
              </div>

              <div className="pt-2">
                <span className="text-[10px] text-slate-500 font-mono block mb-1 uppercase font-semibold">Active Cycle Detection Logs</span>
                {recursion.cycleRepetitionsDetected.map((cycle, i) => (
                  <div key={i} className="text-[11px] bg-slate-900/60 p-2 rounded border border-slate-850/50 mt-1.5 space-y-1">
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-400">Repetitions: {cycle.repetitionCount}</span>
                      <span className="text-emerald-400 font-bold">{cycle.riskStatus}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono line-clamp-1">
                      {cycle.loopPath.join(' ➔ ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-850 text-[10px] text-slate-500 font-mono text-center">
            Max recursion limit: 5 loop repetition runs.
          </div>
        </div>

        {/* OPTIMIZATION INTENSITY GAUGE */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Gauge className="h-4.5 w-4.5 text-amber-400" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Intensity Throttler</h3>
              </div>
              <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/25 rounded-full text-amber-400 font-mono text-[9px] font-bold">
                FACTOR: {intensity.throttleFactor.toFixed(2)}x
              </span>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              Dynamically scales down the safe execution rate if optimization frequency surges too fast, preventing structural vibration and state drift.
            </p>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850/80 space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-0.5">
                  <span className="text-[9px] text-slate-500 font-mono uppercase block">Executions / Min</span>
                  <p className="text-lg font-bold font-mono text-white">{intensity.recentExecutionsPerMinute}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] text-slate-500 font-mono uppercase block">Burst State</span>
                  <p className={`text-sm font-bold font-mono ${intensity.burstModeActive ? 'text-amber-400' : 'text-slate-400'}`}>
                    {intensity.burstModeActive ? 'ACTIVE BURST' : 'STABLE BASELINE'}
                  </p>
                </div>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-850/50">
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>Throttle Efficiency</span>
                  <span className="text-amber-400 font-bold">{intensity.throttleEfficiency}%</span>
                </div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${intensity.throttleEfficiency}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-850 text-[10px] text-slate-500 font-mono text-center">
            Autonomous rate limit: 10 optimization checks/min.
          </div>
        </div>

        {/* SYSTEM STABILITY BOUNDARY CHART */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Activity className="h-4.5 w-4.5 text-cyan-400" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Boundary compliance</h3>
              </div>
              <span className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/25 rounded-full text-cyan-400 font-mono text-[9px] font-bold">
                COMPLIANCE: {boundaries.boundaryCompliance}%
              </span>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              Verifies if active data variables have breached maximum drift tolerances, recursion depths, or memory compression levels.
            </p>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850/80 space-y-3">
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>Current Drift vs Tolerance</span>
                  <span className="text-slate-300 font-bold">
                    {boundaries.currentDrift} / {boundaries.thresholds.maxDriftTolerance}
                  </span>
                </div>
                <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                  <div
                    className="bg-cyan-400 h-full rounded-full"
                    style={{ width: `${(boundaries.currentDrift / boundaries.thresholds.maxDriftTolerance) * 100}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>Simulation Recursion Depth</span>
                  <span className="text-slate-300 font-bold">
                    {boundaries.currentRecursionDepth} / {boundaries.thresholds.maxSimulationRecursionDepth}
                  </span>
                </div>
                <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                  <div
                    className="bg-cyan-400 h-full rounded-full"
                    style={{ width: `${(boundaries.currentRecursionDepth / boundaries.thresholds.maxSimulationRecursionDepth) * 100}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>Memory Compression Ratio</span>
                  <span className="text-slate-300 font-bold">
                    {boundaries.currentMemoryCompressionRatio} / {boundaries.thresholds.maxMemoryCompressionRatio}
                  </span>
                </div>
                <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                  <div
                    className="bg-cyan-400 h-full rounded-full"
                    style={{ width: `${(boundaries.currentMemoryCompressionRatio / boundaries.thresholds.maxMemoryCompressionRatio) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-850 text-[10px] text-slate-500 font-mono text-center">
            Active Boundary Compliance Status: SECURE
          </div>
        </div>

      </div>

      {/* FREEZE LEVEL INDICATOR & ACTION MATRIX */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* FREEZE LEVEL INDICATOR */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Flame className="h-4.5 w-4.5 text-orange-400 animate-pulse" />
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Freeze Level Matrix</h3>
          </div>

          <p className="text-slate-400 text-xs leading-relaxed">
            Safety recommendation state computed by the governor to isolate or pause mutation pathways.
          </p>

          <div className="space-y-3">
            {[
              {
                id: 'NONE',
                title: 'Standard Execution (NONE)',
                desc: 'All processes, pipelines, and self-optimization sweeps fully active.',
                activeColor: 'border-emerald-500 text-emerald-400 bg-emerald-950/20'
              },
              {
                id: 'LEVEL_1_SUSPEND',
                title: 'Dynamic Suspensation (LEVEL 1)',
                desc: 'Temporarily pause high-intensity metalearning and sandbox cycles.',
                activeColor: 'border-amber-500 text-amber-400 bg-amber-950/20'
              },
              {
                id: 'LEVEL_2_MUTATION_LOCK',
                title: 'Mutation Lock (LEVEL 2)',
                desc: 'Prevent all parameter updates while keeping telemetry running.',
                activeColor: 'border-orange-500 text-orange-400 bg-orange-950/20'
              },
              {
                id: 'LEVEL_3_FULL_FREEZE',
                title: 'System Freeze (LEVEL 3)',
                desc: 'Total immediate operational pause on M.1 through M.18.',
                activeColor: 'border-rose-500 text-rose-400 bg-rose-950/20'
              }
            ].map(lvl => {
              const isActive = recommendedFreezeLevel === lvl.id;
              return (
                <div
                  key={lvl.id}
                  className={`p-3 rounded-xl border transition-all duration-350 ${
                    isActive ? lvl.activeColor : 'border-slate-850/60 bg-slate-950/40 opacity-55'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isActive ? <Lock className="h-3.5 w-3.5 shrink-0" /> : <Unlock className="h-3.5 w-3.5 text-slate-500 shrink-0" />}
                    <span className="text-xs font-bold font-mono">{lvl.title}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">{lvl.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* OPERATIONS GOVERNANCE LISTS */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Cpu className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Allowed & Blocked Actions</h3>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              Real-time matrix defining which optimization maneuvers are cleared for execution versus restricted in response to current risk levels.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Allowed column */}
              <div className="space-y-3">
                <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-widest block">Allowed Actions ({allowedActions.length})</span>
                <div className="space-y-2">
                  {allowedActions.map((act, idx) => (
                    <div key={idx} className="flex items-start gap-2 bg-slate-950/60 p-2.5 rounded-lg border border-emerald-950">
                      <span className="px-1.5 py-0.5 bg-emerald-950 border border-emerald-900/50 text-emerald-400 font-mono text-[8px] rounded mt-0.5">
                        PASS
                      </span>
                      <span className="text-xs text-slate-300 font-medium">{act}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Blocked column */}
              <div className="space-y-3">
                <span className="text-[10px] text-rose-400 font-mono font-bold uppercase tracking-widest block">Blocked Modules ({blockedModules.length})</span>
                {blockedModules.length > 0 ? (
                  <div className="space-y-2">
                    {blockedModules.map((mod, idx) => (
                      <div key={idx} className="flex items-start gap-2 bg-rose-950/10 p-2.5 rounded-lg border border-rose-900/20">
                        <span className="px-1.5 py-0.5 bg-rose-950/30 border border-rose-900/30 text-rose-400 font-mono text-[8px] rounded mt-0.5">
                          BLOCK
                        </span>
                        <span className="text-xs text-slate-300 font-medium">{mod}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 bg-slate-950/40 border border-slate-850/60 rounded-xl text-center text-xs text-slate-500 italic">
                    Zero modules are currently restricted. Full optimization capability active.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="p-3 bg-emerald-950/10 border border-emerald-900/20 rounded-xl flex items-center gap-3 mt-6">
            <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-white block">Governed Safe Mode Is Active</span>
              <span className="text-slate-400 block">System optimization rate parameters are running in complete equilibrium.</span>
            </div>
          </div>
        </div>

      </div>

      {/* SAFETY WATCHDOG REALTIME LOG CONSOLE */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Terminal className="h-4.5 w-4.5 text-rose-400" />
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Safety Watchdog Alarm Log</h3>
          </div>
          <span className="text-[10px] font-mono text-slate-500">Continuous monitoring of environmental variables</span>
        </div>

        <div className="space-y-3">
          {watchdogAlerts.map(alert => (
            <div key={alert.alertId} className="p-4 bg-slate-950 rounded-xl border border-slate-850/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 font-mono text-[10px] rounded">
                    {alert.alertId}
                  </span>
                  <span className="px-2 py-0.5 bg-amber-950/30 text-amber-400 border border-amber-900/30 text-[9px] font-mono rounded">
                    {alert.source}
                  </span>
                  <span className="px-2 py-0.5 bg-rose-950/30 text-rose-400 border border-rose-900/30 text-[9px] font-mono rounded">
                    {alert.severity}
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-sans leading-normal">
                  {alert.description}
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[9px] text-slate-500 block uppercase font-mono">Timestamp</span>
                <span className="text-xs text-slate-400 font-mono">{new Date(alert.triggeredAt).toLocaleTimeString()} UTC</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
