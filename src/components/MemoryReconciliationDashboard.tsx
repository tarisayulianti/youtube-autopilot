import React, { useState, useEffect } from 'react';
import {
  Brain,
  Cpu,
  Database,
  Layers,
  LineChart,
  RefreshCw,
  Search,
  Zap,
  Activity,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  TrendingDown,
  ShieldCheck,
  Compass,
  ArrowRight,
  GitBranch,
  Play,
  Share2,
  FileText,
  ShieldAlert,
  Scale,
  RefreshCw as ResetIcon
} from 'lucide-react';

interface ComparisonUnit {
  targetMemoryId: string;
  verdict: 'MATCHED' | 'PARTIAL_MATCH' | 'CONFLICT' | 'MEMORY_DRIFT';
  confidenceScore: number;
  unmappedStreamEventIds: string[];
  description: string;
}

interface TruthConsensusReport {
  streamAccuracyAlignment: number;
  memoryFidelityScore: number;
  divergenceIndex: number;
  overallTruthScore: number;
  consensusState: 'RESOLUTE_TRUTH' | 'VIRTUAL_ALIGNMENT' | 'MINOR_DIVERGENCY' | 'SCHISM_RISK';
}

interface DriftAnomaly {
  anomalyId: string;
  anomalyType: 'DISTORTION' | 'OVER_COMPRESSION_LOSS' | 'MISSING_CRITICAL_EVENT';
  targetModule: string;
  description: string;
  severity: 'WARNING' | 'CRITICAL';
  suggestedAction: string;
}

interface LineageReport {
  targetMemoryId: string;
  hasTraceLinks: boolean;
  sourceLinkCount: number;
  isOrphan: boolean;
  status: 'VALIDATED' | 'ORPHAN_DETECTED' | 'UNRESOLVED_REFERENCE';
}

interface CorrectiveAction {
  targetMemoryId: string;
  decision: 'RECONCILED' | 'REQUIRES_ADJUSTMENT' | 'ROLLBACK_MEMORY_UNIT' | 'STREAM_PRIORITY_OVERRIDE';
  reason: string;
  reconciliationInstruction: string;
}

interface WatchdogStatus {
  isRawStreamAuthoritative: boolean;
  isFalseMemoryTakeoverPrevented: boolean;
  compressionBiasDetected: boolean;
  watchdogActionActive: boolean;
  mitigationStatement: string;
}

interface ReconciliationReport {
  timestamp: string;
  comparisons: ComparisonUnit[];
  consensusMetrics: TruthConsensusReport;
  driftAnomalies: DriftAnomaly[];
  lineageReports: LineageReport[];
  correctiveActions: CorrectiveAction[];
  watchdogStatus: WatchdogStatus;
  reconciliationCycleStatus: string;
}

export default function MemoryReconciliationDashboard() {
  const [report, setReport] = useState<ReconciliationReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [runResult, setRunResult] = useState<any | null>(null);
  const [filterVerdict, setFilterVerdict] = useState<string>('ALL');

  const fetchReconciliationReport = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch('/api/self-optimization/memory-reconciliation/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        setError(null);
      } else {
        setError('Failed to fetch memory reconciliation report.');
      }
    } catch (err) {
      console.error(err);
      setError('Loss of stream connection to Governance Reconciliation Engine (M.15).');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleManualRun = async (autoCorrect: boolean = false) => {
    setIsRunning(true);
    try {
      const res = await fetch('/api/self-optimization/memory-reconciliation/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoCorrect })
      });
      if (res.ok) {
        const result = await res.json();
        setRunResult(result);
        await fetchReconciliationReport(true);
        setTimeout(() => {
          setRunResult(null);
        }, 6000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRunning(false);
    }
  };

  useEffect(() => {
    fetchReconciliationReport();
  }, []);

  if (loading && !report) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400 space-y-4">
        <RefreshCw className="h-10 w-10 animate-spin text-violet-400" />
        <div className="space-y-1 text-center">
          <p className="text-xs font-mono tracking-widest uppercase text-violet-300">
            COMPILING TRUTH RECONCILIATION BLUEPRINTS...
          </p>
          <p className="text-[11px] text-slate-500">Cross-referencing stream sequences with compressed models (M.15)</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-12 bg-rose-950/20 border border-rose-900/30 rounded-2xl text-center space-y-4 max-w-xl mx-auto my-8">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold text-slate-100 font-display">Truth Alignment Blocked</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{error || 'Unable to cross-audit consensus layers.'}</p>
        <button
          onClick={() => fetchReconciliationReport()}
          className="px-5 py-2.5 bg-violet-600 hover:bg-violet-500 transition text-white font-semibold rounded-xl text-xs uppercase tracking-wider font-mono cursor-pointer"
        >
          Retry Calibration Stream
        </button>
      </div>
    );
  }

  const {
    comparisons,
    consensusMetrics,
    driftAnomalies,
    lineageReports,
    correctiveActions,
    watchdogStatus,
    reconciliationCycleStatus
  } = report;

  const filteredComparisons = filterVerdict === 'ALL'
    ? comparisons
    : comparisons.filter(c => c.verdict === filterVerdict);

  return (
    <div className="space-y-8 animate-fadeIn text-slate-100">
      
      {/* HEADER BANNER WITH AUDIT STATUS */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 h-48 w-48 bg-violet-500/5 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/3 bottom-0 h-32 w-32 bg-emerald-500/5 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-500/10 text-violet-400 border border-violet-500/20 rounded-full text-xs font-mono font-bold tracking-wider">
              <Scale className="h-3.5 w-3.5" />
              PHASE M.15 — GOVERNANCE MEMORY RECONCILIATION ENGINE
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
              AI CEO Truth Alignment Center
            </h1>
            <p className="text-slate-400 text-sm max-w-3xl leading-relaxed">
              Acts as the ultimate validator between real-time events (M.13 Stream) and compressed model indices (M.14 Memory). Detects semantic bias, calculates system alignment truth scores, blocks false memory takeover, and suggests corrective steps safely.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => handleManualRun(false)}
              disabled={isRunning}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 text-slate-300 border border-slate-700 rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer transition flex items-center gap-2"
            >
              <FileText className="h-4 w-4" /> Run Audit Only
            </button>
            <button
              onClick={() => handleManualRun(true)}
              disabled={isRunning}
              className="px-4 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer transition flex items-center gap-2 shadow-lg shadow-violet-900/20"
            >
              {isRunning ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" /> Aligning...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" /> Reconcile & Verify
                </>
              )}
            </button>
          </div>
        </div>

        {/* RECONCILIATION RESULT FLASH */}
        {runResult && (
          <div className="mt-5 p-4 bg-violet-950/40 border border-violet-900/40 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fadeIn text-xs text-violet-300 font-mono">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" />
              <span>
                <b>[RECONCILIATION SUCCESS]</b> Job <b className="text-white">{runResult.jobId}</b>. Status: <b className="text-white">{runResult.executionMode}</b>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-slate-400">
              <span>Truth Score: <b className="text-violet-300">{runResult.impactMetrics.overallTruthScore}%</b></span>
              <span>Divergence: <b className="text-rose-400">{runResult.impactMetrics.divergenceIndex}%</b></span>
              <span>Conflicts: <b className="text-amber-400">{runResult.impactMetrics.conflictCount}</b></span>
              <span>Orphans: <b className="text-amber-400">{runResult.impactMetrics.orphanMemoryNodesCount}</b></span>
              <span>Watchdog Action: <b className="text-emerald-400">{runResult.impactMetrics.watchdogMitigationApplied ? 'YES' : 'NO'}</b></span>
            </div>
          </div>
        )}
      </div>

      {/* CORE ALIGNMENT METRICS: TRUTH SCORE GAUGE, DRIFT INDEX & CONFLICT STATUS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* TRUTH SCORE GAUGE */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between h-[230px] relative overflow-hidden">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Consensus Indicator</span>
              <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold font-mono tracking-wider ${
                consensusMetrics.overallTruthScore > 90 ? 'bg-emerald-950/30 text-emerald-400' : 'bg-amber-950/20 text-amber-400'
              }`}>
                {consensusMetrics.consensusState}
              </span>
            </div>
            <h3 className="text-sm font-bold text-slate-200">System Truth Score Gauge</h3>
          </div>

          <div className="flex items-center justify-center py-4 relative">
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <span className="text-5xl font-mono font-black text-violet-400">
                {consensusMetrics.overallTruthScore}%
              </span>
              <span className="text-[10px] text-slate-500 font-mono tracking-wide uppercase mt-1">alignment fidelity</span>
            </div>
            {/* SVG Arc Progress ring */}
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="54"
                stroke="#1e293b"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r="54"
                stroke="#8b5cf6"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray="339.29"
                strokeDashoffset={339.29 - (339.29 * consensusMetrics.overallTruthScore) / 100}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
          </div>

          <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 border-t border-slate-850 pt-3">
            <span>Stream Ref: <b className="text-slate-300">{consensusMetrics.streamAccuracyAlignment}%</b></span>
            <span>Memory Ref: <b className="text-slate-300">{consensusMetrics.memoryFidelityScore}%</b></span>
          </div>
        </div>

        {/* DRIFT DIVERGENCE GRAPH PANEL */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between h-[230px]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Compaction Drift Matrix</span>
            <h3 className="text-sm font-bold text-slate-200">Drift Divergence Index</h3>
          </div>

          {/* Simple custom graphic visualizer for drift */}
          <div className="py-2.5 space-y-3">
            <div className="flex items-end justify-between gap-1 h-14 bg-slate-950 p-2 rounded-xl border border-slate-850 relative">
              <div className="absolute top-1 left-2 text-[8px] font-mono text-slate-500">DRIFT DRIFT OVER SAMPLING WINDOWS</div>
              <div className="w-1/6 bg-violet-500/20 h-4 rounded-sm" />
              <div className="w-1/6 bg-violet-500/30 h-6 rounded-sm" />
              <div className="w-1/6 bg-violet-500/40 h-8 rounded-sm" />
              <div className="w-1/6 bg-violet-500/50 h-5 rounded-sm" />
              <div className="w-1/6 bg-rose-500/60 h-10 rounded-sm animate-pulse" />
              <div className="w-1/6 bg-rose-500/80 h-12 rounded-sm" style={{ height: `${Math.max(10, consensusMetrics.divergenceIndex)}%` }} />
            </div>

            <div className="flex justify-between items-center text-[11px] font-mono">
              <span className="text-slate-500">Divergence Index:</span>
              <span className={`font-black ${consensusMetrics.divergenceIndex > 25 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`}>
                {consensusMetrics.divergenceIndex}%
              </span>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 leading-normal border-t border-slate-850 pt-3">
            Tracks mathematical difference between raw signals and compressed abstractions. High indices trigger watchdog protection.
          </div>
        </div>

        {/* GOVERNANCE TRUTH WATCHDOG STATUS */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between h-[230px]">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Bias Protection</span>
              <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded font-mono ${
                watchdogStatus.watchdogActionActive ? 'bg-rose-950/40 text-rose-400 animate-pulse' : 'bg-emerald-950/30 text-emerald-400'
              }`}>
                {watchdogStatus.watchdogActionActive ? 'ACTIVE SHIELD' : 'SECURE'}
              </span>
            </div>
            <h3 className="text-sm font-bold text-slate-200">Governance Truth Watchdog</h3>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 text-[11px] leading-relaxed text-slate-400 font-mono space-y-1.5">
            <div className="flex justify-between text-[10px]">
              <span>Stream Sovereign:</span>
              <span className={watchdogStatus.isRawStreamAuthoritative ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                {watchdogStatus.isRawStreamAuthoritative ? 'FORCED TRUE' : 'NORMAL'}
              </span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span>Memory Bias Check:</span>
              <span className={watchdogStatus.compressionBiasDetected ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                {watchdogStatus.compressionBiasDetected ? 'DETECTED' : 'CLEAR'}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 leading-snug pt-1 border-t border-slate-900">
              {watchdogStatus.mitigationStatement}
            </p>
          </div>

          <p className="text-[10px] text-slate-500 leading-normal border-t border-slate-850 pt-2">
            Ensures that compressed layers do not introduce artificial data halos or bias.
          </p>
        </div>

      </div>

      {/* STREAM VS COMPRESSED MEMORY COMPARISON GRID */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Layers className="h-4.5 w-4.5 text-violet-400" />
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Stream vs Memory Comparison Grid</h3>
          </div>

          {/* Filtering tabs */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 text-[10px] font-mono">
            {['ALL', 'MATCHED', 'PARTIAL_MATCH', 'CONFLICT', 'MEMORY_DRIFT'].map(verdict => (
              <button
                key={verdict}
                onClick={() => setFilterVerdict(verdict)}
                className={`px-2.5 py-1.5 rounded-lg uppercase tracking-wider cursor-pointer transition ${
                  filterVerdict === verdict
                    ? 'bg-violet-500/15 text-violet-400 font-bold border border-violet-500/20'
                    : 'text-slate-500 hover:text-slate-350'
                }`}
              >
                {verdict.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-850 text-slate-500 font-mono">
                <th className="py-2.5 px-3">Target Memory ID</th>
                <th className="py-2.5 px-3">Alignment Verdict</th>
                <th className="py-2.5 px-3 text-center">Fidelity Score</th>
                <th className="py-2.5 px-3">Trace Slippage Events</th>
                <th className="py-2.5 px-3">Structural Audit Observation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {filteredComparisons.map((item, idx) => {
                const isConflict = item.verdict === 'CONFLICT';
                const isDrift = item.verdict === 'MEMORY_DRIFT';
                const isPartial = item.verdict === 'PARTIAL_MATCH';

                return (
                  <tr key={idx} className="hover:bg-slate-950/30 transition text-slate-300">
                    <td className="py-3 px-3 font-mono font-bold text-slate-200">{item.targetMemoryId}</td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-bold font-mono ${
                        isConflict ? 'bg-rose-950/30 text-rose-400' : isDrift ? 'bg-amber-950/25 text-amber-400' : isPartial ? 'bg-slate-900 text-slate-400' : 'bg-emerald-950/25 text-emerald-400'
                      }`}>
                        {isConflict ? <ShieldAlert className="h-3 w-3" /> : null}
                        {item.verdict}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold text-violet-400">{item.confidenceScore}%</td>
                    <td className="py-3 px-3">
                      {item.unmappedStreamEventIds.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {item.unmappedStreamEventIds.map((id, idIdx) => (
                            <span key={idIdx} className="px-1.5 py-0.5 bg-slate-950 border border-slate-850 text-[9px] font-mono text-slate-500 rounded">
                              {id}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-500 font-mono text-[10px]">— perfect coherence</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-400 font-sans leading-relaxed">{item.description}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* LINEAGE INTEGRITY TREE & CONFLICT DETECTION PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* LINEAGE INTEGRITY TREE */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4.5 w-4.5 text-violet-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Lineage Integrity Tree</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500">Orphan node and traceability checker</span>
          </div>

          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {lineageReports.map((node, idx) => {
              const isOrphan = node.isOrphan;
              
              return (
                <div key={idx} className="p-3 bg-slate-950/45 border border-slate-850 rounded-xl flex items-center justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="font-mono text-[9px] text-slate-500 font-extrabold uppercase">MEMORY LINK TARGET</span>
                    <h5 className="font-bold text-slate-200 font-mono">{node.targetMemoryId}</h5>
                    <p className="text-slate-500 text-[10px] font-mono flex items-center gap-1">
                      Source Links Trace Count: <b className="text-slate-350">{node.sourceLinkCount}</b>
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                      node.status === 'VALIDATED' ? 'bg-emerald-950/30 text-emerald-400' : 'bg-rose-950/30 text-rose-400'
                    }`}>
                      {node.status}
                    </span>
                    {isOrphan && (
                      <span className="block text-[8px] text-rose-400 font-mono font-extrabold uppercase mt-1 animate-pulse">
                        ⚠️ ORPHAN NODE DETECTED
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CONFLICT DETECTION PANEL */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4.5 w-4.5 text-rose-500" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Conflict Detection Panel</h3>
            </div>
            <span className="text-[10px] font-mono text-rose-400 font-bold">Continuous Anomaly Audit</span>
          </div>

          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {driftAnomalies.map((anomaly, idx) => {
              const isCritical = anomaly.severity === 'CRITICAL';
              
              return (
                <div key={idx} className={`p-4 rounded-xl border flex flex-col justify-between gap-3 text-xs ${
                  isCritical ? 'bg-rose-950/15 border-rose-900/25' : 'bg-amber-950/10 border-amber-900/20'
                }`}>
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-mono font-extrabold text-slate-450 uppercase">{anomaly.anomalyId}</span>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold ${
                        isCritical ? 'bg-rose-950/30 text-rose-400 animate-pulse' : 'bg-amber-950/20 text-amber-400'
                      }`}>
                        {anomaly.severity}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-250 font-mono">{anomaly.anomalyType.replace('_', ' ')}</h4>
                    <p className="text-slate-400 leading-relaxed text-[11px]">{anomaly.description}</p>
                  </div>

                  <div className="p-2.5 bg-slate-950 border border-slate-850 rounded text-[10px] font-mono text-amber-300">
                    <b className="text-amber-500 uppercase block mb-1">Suggested Reconciliation:</b>
                    {anomaly.suggestedAction}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* SUGGESTED MEMORY CORRECTION LIST */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4.5 w-4.5 text-violet-400" />
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Suggested Memory Correction List</h3>
          </div>
          <span className="text-[10px] font-mono text-slate-500">Executive reconciliation actions</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {correctiveActions.map((action, idx) => {
            const isOverride = action.decision === 'STREAM_PRIORITY_OVERRIDE';
            const isRollback = action.decision === 'ROLLBACK_MEMORY_UNIT';

            return (
              <div key={idx} className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase">TARGET RESOURCE</span>
                      <h5 className="font-bold text-slate-200 font-mono text-xs">{action.targetMemoryId}</h5>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                      isOverride ? 'bg-rose-950/30 text-rose-400' : isRollback ? 'bg-purple-950/30 text-purple-400' : 'bg-emerald-950/30 text-emerald-400'
                    }`}>
                      {action.decision}
                    </span>
                  </div>

                  <p className="text-slate-450 text-[11px] leading-relaxed pt-1">{action.reason}</p>
                </div>

                <div className="pt-2.5 border-t border-slate-900">
                  <span className="text-[9px] font-mono text-violet-400 uppercase font-bold block mb-1">Instruction Details:</span>
                  <p className="text-[10px] text-slate-350 font-mono leading-relaxed bg-slate-900/40 p-2 rounded border border-slate-850/60">
                    {action.reconciliationInstruction}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
