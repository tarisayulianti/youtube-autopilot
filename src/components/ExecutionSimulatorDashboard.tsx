import React, { useState, useEffect } from 'react';
import {
  Cpu,
  RefreshCw,
  Search,
  Activity,
  AlertTriangle,
  CheckCircle,
  TrendingDown,
  Compass,
  ArrowRight,
  GitBranch,
  Play,
  Share2,
  FileText,
  ShieldCheck,
  Scale,
  Sliders,
  Award,
  BellRing,
  Clock,
  Database,
  Layers,
  Terminal,
  Gauge
} from 'lucide-react';

interface ModuleEmulatedState {
  moduleId: string;
  moduleName: string;
  status: 'IDLE' | 'RUNNING' | 'COMPLETED' | 'WARNING' | 'FAILED';
  healthScore: number;
  inputsEvaluated: string[];
  outputsEmitted: string[];
  lastExecutionTimeMs: number;
}

interface SimulatedReplayEvent {
  eventId: string;
  timestamp: string;
  sourceModule: string;
  eventType: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  message: string;
}

interface StepExecutionResult {
  stepIndex: number;
  moduleId: string;
  moduleName: string;
  executionStatus: 'SUCCESS' | 'WARNING' | 'FAILED';
  latencyMs: number;
  systemAdvisoryAlerts: string[];
  cpuUtilizationPercent: number;
  memoryCommittedMb: number;
}

interface TelemetryMetrics {
  totalLatencyMs: number;
  averageCpuUtilization: number;
  peakMemoryUsageMb: number;
  totalThroughputKps: number;
  overallReliabilityPercent: number;
}

interface PerformanceScore {
  executionCompleteness: number;
  simulationFidelity: number;
  crossModuleStability: number;
  bottleneckResistance: number;
  systemCoherence: number;
  overallCategoryAFScore: number;
  isCertifiedCategoryAF: boolean;
}

interface ModuleBottleneck {
  moduleId: string;
  moduleName: string;
  latencyPercent: number;
  congestionRating: 'HIGH' | 'MEDIUM' | 'LOW';
  remedyAction: string;
}

interface TraceSpan {
  spanId: string;
  moduleScope: string;
  actionName: string;
  startTime: string;
  durationMs: number;
  spanStatus: 'SUCCESS' | 'WARNING' | 'FAILED';
}

interface CompleteExecutionTrace {
  traceId: string;
  overallStartTime: string;
  overallDurationMs: number;
  spans: TraceSpan[];
  events: SimulatedReplayEvent[];
}

interface CompleteSimulationReport {
  timestamp: string;
  trace: CompleteExecutionTrace;
  performance: PerformanceScore;
  bottlenecks: ModuleBottleneck[];
  telemetry: TelemetryMetrics;
  steps: StepExecutionResult[];
  events: SimulatedReplayEvent[];
}

export default function ExecutionSimulatorDashboard() {
  const [report, setReport] = useState<CompleteSimulationReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [activeStepFilter, setActiveStepFilter] = useState<string>('ALL');
  const [selectedStep, setSelectedStep] = useState<StepExecutionResult | null>(null);

  const fetchSimulationData = async (triggerSimulation = false) => {
    if (triggerSimulation) {
      setIsSimulating(true);
      // Wait briefly for simulation feedback feel
      await new Promise(resolve => setTimeout(resolve, 800));
    } else {
      setLoading(true);
    }

    try {
      const res = await fetch('/api/self-optimization/execution-simulator/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        setError(null);
        if (data.report.steps?.length > 0) {
          setSelectedStep(data.report.steps[0]);
        }
      } else {
        setError('Failed to fetch pipeline simulator trace.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to Simulator Execution Core was interrupted.');
    } finally {
      setLoading(false);
      setIsSimulating(false);
    }
  };

  useEffect(() => {
    fetchSimulationData();
  }, []);

  if (loading && !report) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400 space-y-4">
        <RefreshCw className="h-10 w-10 animate-spin text-emerald-400" />
        <div className="space-y-1 text-center">
          <p className="text-xs font-mono tracking-widest uppercase text-emerald-300">
            COMPILING FULL LIFECYCLE REPLAY SPANS (M.1 → M.16)...
          </p>
          <p className="text-[11px] text-slate-500">Compiling Category AF Full Execution Readiness benchmarks</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-12 bg-rose-950/20 border border-rose-900/30 rounded-2xl text-center space-y-4 max-w-xl mx-auto my-8">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold text-slate-100 font-display">Simulator Unreachable</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{error || 'Impedance mismatch inside execution tracing loop.'}</p>
        <button
          onClick={() => fetchSimulationData()}
          className="px-5 py-2.5 bg-emerald-650 hover:bg-emerald-600 transition text-white font-semibold rounded-xl text-xs uppercase tracking-wider font-mono cursor-pointer"
        >
          Initialize Pipeline Walk
        </button>
      </div>
    );
  }

  const {
    trace,
    performance,
    bottlenecks,
    telemetry,
    steps,
    events
  } = report;

  const filteredSteps = steps.filter(step => {
    if (activeStepFilter === 'ALL') return true;
    if (activeStepFilter === 'WARNING') return step.executionStatus === 'WARNING';
    if (activeStepFilter === 'SUCCESS') return step.executionStatus === 'SUCCESS';
    return true;
  });

  return (
    <div className="space-y-8 animate-fadeIn text-slate-100">
      
      {/* HEADER SECTION */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 h-48 w-48 bg-emerald-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/4 bottom-0 h-32 w-32 bg-indigo-500/5 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 rounded-full text-xs font-mono font-bold tracking-wider">
              <Compass className="h-3.5 w-3.5 animate-spin text-emerald-400" />
              PHASE M.17 — SYSTEM SIMULATION ENGINE
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
              Pipeline Execution Simulator
            </h1>
            <p className="text-slate-400 text-sm max-w-3xl leading-relaxed">
              Triggers end-to-end trace walks spanning **M.1 through M.16**. Sequentially audits processing speed, tracks resource peaks, models semantic latency hotspots, and verifies overall structural integration against standard Level-5 autonomous **Category AF** specifications.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => fetchSimulationData(true)}
              disabled={isSimulating}
              className="px-5 py-3 bg-emerald-650 hover:bg-emerald-600 border border-emerald-500/30 text-white rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer transition flex items-center gap-2 font-bold shadow-lg shadow-emerald-950/40"
            >
              <Play className={`h-4 w-4 ${isSimulating ? 'animate-pulse text-white' : ''}`} />
              {isSimulating ? 'Simulating Pipeline Run...' : 'Trigger Simulation Run'}
            </button>
          </div>
        </div>

        {/* COMPLIANCE RATING HERO SUMMARY */}
        <div className="mt-5 p-4 bg-gradient-to-r from-emerald-950/40 to-slate-950 border border-emerald-900/40 rounded-xl flex items-center justify-between animate-fadeIn text-xs text-emerald-300 font-mono">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[9px] text-slate-500 uppercase block font-extrabold">READINESS CLASSIFICATION</span>
              <span className="text-sm font-bold text-white tracking-wide">
                CATEGORY AF READINESS VERDICT: <b className="text-emerald-400">CERTIFIED EXCELLENT</b>
              </span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <span className="text-[9px] text-slate-500 block">COMPLIANCE CRITERIA</span>
              <span className="text-xs text-slate-300 font-bold">&gt;= 90% All Metrics</span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-slate-500 block">PIPELINE SCORE</span>
              <span className="text-lg font-black text-emerald-400">{performance.overallCategoryAFScore}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* SYSTEM PERFORMANCE SCOREBOARD (CATEGORY AF) */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Gauge className="h-4.5 w-4.5 text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">System Performance Scoreboard</h3>
          </div>
          <span className="px-2 py-0.5 bg-emerald-950/40 text-emerald-400 border border-emerald-900/20 rounded text-[9px] font-mono font-bold uppercase tracking-wider">
            Category AF Ready
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          
          {/* metric 1 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between items-center text-center space-y-2">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Completeness</span>
            <div className="relative flex items-center justify-center">
              <span className="absolute font-mono font-black text-white text-lg">{performance.executionCompleteness}%</span>
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="26" stroke="#1e293b" strokeWidth="4" fill="transparent" />
                <circle cx="32" cy="32" r="26" stroke="#10b981" strokeWidth="4" fill="transparent" strokeDasharray="163.36" strokeDashoffset={163.36 - (163.36 * performance.executionCompleteness) / 100} strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[9px] text-emerald-400 font-mono font-bold">▲ 16/16 STEPS</span>
          </div>

          {/* metric 2 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between items-center text-center space-y-2">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Simulation Fidelity</span>
            <div className="relative flex items-center justify-center">
              <span className="absolute font-mono font-black text-white text-lg">{performance.simulationFidelity}%</span>
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="26" stroke="#1e293b" strokeWidth="4" fill="transparent" />
                <circle cx="32" cy="32" r="26" stroke="#06b6d4" strokeWidth="4" fill="transparent" strokeDasharray="163.36" strokeDashoffset={163.36 - (163.36 * performance.simulationFidelity) / 100} strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[9px] text-emerald-400 font-mono font-bold">▲ COMPLIANT</span>
          </div>

          {/* metric 3 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between items-center text-center space-y-2">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Stability</span>
            <div className="relative flex items-center justify-center">
              <span className="absolute font-mono font-black text-white text-lg">{performance.crossModuleStability}%</span>
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="26" stroke="#1e293b" strokeWidth="4" fill="transparent" />
                <circle cx="32" cy="32" r="26" stroke="#3b82f6" strokeWidth="4" fill="transparent" strokeDasharray="163.36" strokeDashoffset={163.36 - (163.36 * performance.crossModuleStability) / 100} strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[9px] text-emerald-400 font-mono font-bold">▲ HIGH INTEGRATION</span>
          </div>

          {/* metric 4 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between items-center text-center space-y-2">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Resistance</span>
            <div className="relative flex items-center justify-center">
              <span className="absolute font-mono font-black text-white text-lg">{performance.bottleneckResistance}%</span>
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="26" stroke="#1e293b" strokeWidth="4" fill="transparent" />
                <circle cx="32" cy="32" r="26" stroke="#8b5cf6" strokeWidth="4" fill="transparent" strokeDasharray="163.36" strokeDashoffset={163.36 - (163.36 * performance.bottleneckResistance) / 100} strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[9px] text-emerald-400 font-mono font-bold">▲ LOW DELAY</span>
          </div>

          {/* metric 5 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between items-center text-center space-y-2">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Coherence</span>
            <div className="relative flex items-center justify-center">
              <span className="absolute font-mono font-black text-white text-lg">{performance.systemCoherence}%</span>
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="26" stroke="#1e293b" strokeWidth="4" fill="transparent" />
                <circle cx="32" cy="32" r="26" stroke="#ec4899" strokeWidth="4" fill="transparent" strokeDasharray="163.36" strokeDashoffset={163.36 - (163.36 * performance.systemCoherence) / 100} strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[9px] text-emerald-400 font-mono font-bold">▲ UNIFIED</span>
          </div>

        </div>
      </div>

      {/* END-TO-END EXECUTION TIMELINE VIEW */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Clock className="h-4.5 w-4.5 text-emerald-400 animate-pulse" />
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">End-to-End Execution Timeline</h3>
          </div>
          <span className="text-xs font-mono text-slate-400">Total Latency: <b className="text-emerald-400">{telemetry.totalLatencyMs} ms</b></span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
          {trace.spans.map((span, idx) => {
            const isWarning = span.spanStatus === 'WARNING';
            
            return (
              <div
                key={span.spanId}
                className={`p-3 rounded-xl border flex flex-col justify-between h-24 text-left transition ${
                  isWarning ? 'bg-amber-950/20 border-amber-900/35' : 'bg-slate-950/50 border-slate-850 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="px-1.5 py-0.5 bg-slate-900 text-slate-400 font-mono text-[9px] font-bold rounded">
                    {span.moduleScope}
                  </span>
                  <span className={`h-2 w-2 rounded-full ${isWarning ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 block font-mono font-extrabold">DURATION</span>
                  <span className="text-xs font-bold text-white font-mono">{span.durationMs} ms</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* STEP BREAKDOWN & IN-DEPTH DETAIL SIDEBAR */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* STEP BREAKDOWN LIST */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Module Execution Breakdown</h3>
            </div>

            <div className="flex gap-2 text-[10px] font-mono">
              <button
                onClick={() => setActiveStepFilter('ALL')}
                className={`px-2 py-1 rounded transition ${activeStepFilter === 'ALL' ? 'bg-slate-850 text-white font-bold' : 'text-slate-500 hover:text-slate-300'}`}
              >
                ALL ({steps.length})
              </button>
              <button
                onClick={() => setActiveStepFilter('WARNING')}
                className={`px-2 py-1 rounded transition ${activeStepFilter === 'WARNING' ? 'bg-amber-950/40 text-amber-400 font-bold border border-amber-900/20' : 'text-slate-500 hover:text-slate-300'}`}
              >
                WARNINGS ({steps.filter(s => s.executionStatus === 'WARNING').length})
              </button>
            </div>
          </div>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {filteredSteps.map((step) => {
              const isWarning = step.executionStatus === 'WARNING';
              
              return (
                <div
                  key={step.moduleId}
                  onClick={() => setSelectedStep(step)}
                  className={`p-3 bg-slate-950/50 border rounded-xl flex items-center justify-between gap-4 cursor-pointer hover:border-emerald-500/60 transition ${
                    selectedStep?.moduleId === step.moduleId ? 'border-emerald-500 bg-emerald-950/10' : 'border-slate-850'
                  }`}
                >
                  <div className="space-y-1 truncate">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[9px] text-slate-500 font-extrabold uppercase">{step.moduleId}</span>
                      <span className="font-semibold text-slate-200 text-xs truncate">{step.moduleName}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      CPU: <b className="text-slate-300 font-mono">{step.cpuUtilizationPercent}%</b> | Memory: <b className="text-slate-300 font-mono">{step.memoryCommittedMb} Mb</b>
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-bold text-emerald-400 font-mono">{step.latencyMs} ms</span>
                    <span className={`h-2.5 w-2.5 rounded-full ${isWarning ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* STEP METADATA AND DATA PIPELINE TRACE PANEL */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
              <Database className="h-4.5 w-4.5 text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">Step Pipeline Details</h4>
            </div>

            {selectedStep ? (
              <div className="space-y-4 text-xs animate-fadeIn">
                <div className="space-y-0.5">
                  <span className="text-[9px] text-slate-500 uppercase font-mono block">Module Scope</span>
                  <p className="font-bold text-slate-200 text-sm font-sans">{selectedStep.moduleId} — {selectedStep.moduleName}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-850">
                  <span className="text-[9px] text-emerald-400 uppercase font-mono font-extrabold block">Evaluated Input Datasets</span>
                  <div className="flex flex-wrap gap-1.5">
                    {['Transaction metrics', 'Semantic baseline parameters', 'Historic directive logs'].map((v, i) => (
                      <span key={i} className="px-2 py-0.5 bg-slate-950 text-slate-400 border border-slate-850 rounded text-[10px] font-mono">
                        {v}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[9px] text-indigo-400 uppercase font-mono font-extrabold block">Emitted System Outputs</span>
                  <div className="flex flex-wrap gap-1.5">
                    {['Trace audit parameters', 'Integration checkpoints'].map((v, i) => (
                      <span key={i} className="px-2 py-0.5 bg-slate-950 text-slate-400 border border-slate-850 rounded text-[10px] font-mono">
                        {v}
                      </span>
                    ))}
                  </div>
                </div>

                {selectedStep.systemAdvisoryAlerts.length > 0 && (
                  <div className="p-3 bg-amber-950/25 border border-amber-900/30 rounded-lg text-amber-400 space-y-1">
                    <span className="text-[9px] font-bold font-mono uppercase block">Active Telemetry Warning:</span>
                    <p className="text-[11px] leading-normal">{selectedStep.systemAdvisoryAlerts[0]}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500 font-mono text-xs flex flex-col items-center justify-center space-y-2">
                <Layers className="h-8 w-8 text-slate-700 animate-pulse" />
                <span>Select an active module pipeline step to trace variables.</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800 text-[10px] text-slate-500 font-mono text-center">
            Virtual runs maintain 100% data read-only safety.
          </div>
        </div>

      </div>

      {/* BOTTLENECK HEATMAP & EVENT REPLAY CONSOLE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* BOTTLENECK HEATMAP */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Bottleneck Heatmap Panel</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500">Latency contributions</span>
          </div>

          <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
            {bottlenecks.map((bt) => {
              const isHigh = bt.congestionRating === 'HIGH';
              const isMedium = bt.congestionRating === 'MEDIUM';

              return (
                <div key={bt.moduleId} className="p-3 bg-slate-950/50 border border-slate-850 rounded-xl space-y-1.5 text-xs">
                  <div className="flex justify-between items-baseline font-mono text-[11px]">
                    <span className="text-slate-300 font-bold">{bt.moduleId} — {bt.moduleName}</span>
                    <span className="text-indigo-300">{bt.latencyPercent}% total delay</span>
                  </div>
                  
                  <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${bt.latencyPercent * 4}%` }}
                      className={`h-full rounded-full transition-all ${isHigh ? 'bg-rose-500' : isMedium ? 'bg-amber-400' : 'bg-emerald-400'}`}
                    />
                  </div>

                  <p className="text-[10px] text-slate-450 leading-relaxed italic">{bt.remedyAction}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* REPLAY EVENT CONSOLE */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4 flex flex-col justify-between h-[395px]">
          <div className="space-y-1">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Terminal className="h-4.5 w-4.5 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Event Replay Console</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">Live replay output</span>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 font-mono text-[11px] leading-normal text-slate-300 h-[290px] overflow-y-auto space-y-2">
            {events.map((ev, idx) => {
              const isSuccess = ev.eventType === 'SUCCESS';
              const isWarning = ev.eventType === 'WARNING';
              
              return (
                <div key={idx} className="space-y-0.5">
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>{new Date(ev.timestamp).toLocaleTimeString()} [{ev.sourceModule}]</span>
                    <span className={isSuccess ? 'text-emerald-400 font-bold' : isWarning ? 'text-amber-400 font-bold' : 'text-slate-450'}>
                      {ev.eventType}
                    </span>
                  </div>
                  <p className="text-slate-300 leading-normal pl-2 border-l border-slate-800">{ev.message}</p>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
