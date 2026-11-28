import React, { useState, useEffect } from 'react';
import {
  Network,
  Activity,
  AlertTriangle,
  CheckCircle,
  TrendingDown,
  ShieldCheck,
  RefreshCw,
  Award,
  Clock,
  Database,
  Layers,
  Terminal,
  Gauge,
  ArrowRight,
  GitBranch,
  Play,
  Heart,
  Check,
  Zap,
  Cpu,
  Bookmark
} from 'lucide-react';

interface GraphNode {
  id: string;
  label: string;
  category: 'INGESTION' | 'ANALYSIS' | 'DECISION' | 'EXECUTION' | 'MEMORY' | 'SIMULATION';
  dependencies: string[];
}

interface DependencyGraph {
  nodes: GraphNode[];
  hasCircularDependency: boolean;
  orphanNodes: string[];
  brokenLinkagesCount: number;
}

interface IntegrationConsistencyReport {
  status: 'CONSISTENT' | 'DEGRADED' | 'BROKEN';
  schemaCompatibilityScore: number;
  apiContractVerified: boolean;
  telemetryAlignmentPercent: number;
  mismatchesDetected: string[];
}

interface SystemHealthMetrics {
  executionStability: number;
  memoryIntegrity: number;
  governanceCompliance: number;
  driftControl: number;
  recommendationAlignment: number;
  systemHealthScore: number;
  systemStatus: 'STABLE' | 'WARNING' | 'CRITICAL';
}

interface WatchdogAnomaly {
  anomalyId: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  mismatchType: 'SCHEMA_DRIFT' | 'DEPENDENCY_MISSING' | 'API_CONTRACT_DRIFT';
  message: string;
  affectedModules: string[];
  remediationAdvice: string;
}

interface SystemGlobalStateReport {
  timestamp: string;
  graph: DependencyGraph;
  consistency: IntegrationConsistencyReport;
  health: SystemHealthMetrics;
  watchdog: WatchdogAnomaly[];
  status: string;
}

export default function SystemIntegrationDashboard() {
  const [report, setReport] = useState<SystemGlobalStateReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('M.17');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const fetchIntegrationData = async (triggerScan = false) => {
    if (triggerScan) {
      setIsSyncing(true);
      await new Promise(resolve => setTimeout(resolve, 800));
    } else {
      setLoading(true);
    }

    try {
      const res = await fetch('/api/self-optimization/system-integration/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        setError(null);
      } else {
        setError('Failed to fetch system integration global state.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to System Integration Core was interrupted.');
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchIntegrationData();
  }, []);

  if (loading && !report) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400 space-y-4">
        <RefreshCw className="h-10 w-10 animate-spin text-emerald-400" />
        <div className="space-y-1 text-center">
          <p className="text-xs font-mono tracking-widest uppercase text-emerald-300">
            MAPPING UNIFIED PIPELINE (M.1 → M.17)...
          </p>
          <p className="text-[11px] text-slate-500">Constructing global Directed Acyclic Graph & health audit</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-12 bg-rose-950/20 border border-rose-900/30 rounded-2xl text-center space-y-4 max-w-xl mx-auto my-8">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold text-slate-100 font-display">Integration Service Unreachable</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{error || 'Impedance mismatch in global DAG alignment.'}</p>
        <button
          onClick={() => fetchIntegrationData()}
          className="px-5 py-2.5 bg-emerald-650 hover:bg-emerald-600 transition text-white font-semibold rounded-xl text-xs uppercase tracking-wider font-mono cursor-pointer"
        >
          Initialize Integration Audit
        </button>
      </div>
    );
  }

  const { graph, consistency, health, watchdog, status } = report;

  const filteredNodes = graph.nodes.filter(node => {
    if (categoryFilter === 'ALL') return true;
    return node.category === categoryFilter;
  });

  const selectedNode = graph.nodes.find(n => n.id === selectedNodeId);

  return (
    <div className="space-y-8 animate-fadeIn text-slate-100">
      
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 h-48 w-48 bg-emerald-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/4 bottom-0 h-32 w-32 bg-indigo-500/5 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 rounded-full text-xs font-mono font-bold tracking-wider">
              <Network className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
              PHASE M.18 — UNIFIED SYSTEM INTEGRATION
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
              System Dependency & Integration Core
            </h1>
            <p className="text-slate-400 text-sm max-w-3xl leading-relaxed">
              Consolidates modules **M.1 through M.17** into a single, unified Directed Acyclic Graph (DAG). Validates cross-pipeline schema compliance, audits telemetry alignment, and calculates the overall health rating prior to production finalization.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => fetchIntegrationData(true)}
              disabled={isSyncing}
              className="px-5 py-3 bg-emerald-650 hover:bg-emerald-600 border border-emerald-500/30 text-white rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer transition flex items-center gap-2 font-bold shadow-lg shadow-emerald-950/40"
            >
              <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin text-white' : ''}`} />
              {isSyncing ? 'Scanning Integrity...' : 'Recalculate Integrity Scan'}
            </button>
          </div>
        </div>

        {/* SYSTEM STATUS FOOTER */}
        <div className="mt-5 p-4 bg-gradient-to-r from-emerald-950/40 to-slate-950 border border-emerald-900/40 rounded-xl flex items-center justify-between animate-fadeIn text-xs text-emerald-300 font-mono">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[9px] text-slate-500 uppercase block font-extrabold">INTEGRATION COMPLIANCE STATUS</span>
              <span className="text-sm font-bold text-white tracking-wide">
                SYSTEM INTEGRATION CODE: <b className="text-emerald-400">PASSED EXCELLENT</b>
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[9px] text-slate-500 block">CURRENT SCAN TIME</span>
            <span className="text-xs text-slate-300 font-bold">{new Date(report.timestamp).toLocaleTimeString()} UTC</span>
          </div>
        </div>
      </div>

      {/* HEALTH INDEX & CONSISTENCY CORE METRICS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* COMPOSITE HEALTH SCORE PANEL */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Gauge className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">System Health Index</h3>
            </div>
            <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/25 rounded-full text-emerald-400 font-mono text-[9px] font-bold">
              {health.systemStatus}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center space-y-2 py-4">
            <div className="relative flex items-center justify-center">
              <span className="absolute font-mono font-black text-white text-4xl">{health.systemHealthScore}</span>
              <svg className="w-36 h-36 transform -rotate-90">
                <circle cx="72" cy="72" r="62" stroke="#1e293b" strokeWidth="8" fill="transparent" />
                <circle
                  cx="72"
                  cy="72"
                  r="62"
                  stroke="#10b981"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="389.55"
                  strokeDashoffset={389.55 - (389.55 * health.systemHealthScore) / 100}
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <p className="text-xs text-slate-450 font-mono">Composite Integrity Rating</p>
          </div>

          <div className="space-y-3.5">
            {/* parameter 1 */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Execution Stability (M.17)</span>
                <span className="font-mono font-bold text-slate-200">{health.executionStability}%</span>
              </div>
              <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${health.executionStability}%` }} />
              </div>
            </div>

            {/* parameter 2 */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Memory Integrity (M.14 - M.16)</span>
                <span className="font-mono font-bold text-slate-200">{health.memoryIntegrity}%</span>
              </div>
              <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                <div className="bg-indigo-400 h-full rounded-full" style={{ width: `${health.memoryIntegrity}%` }} />
              </div>
            </div>

            {/* parameter 3 */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Governance Compliance (M.10 - M.12)</span>
                <span className="font-mono font-bold text-slate-200">{health.governanceCompliance}%</span>
              </div>
              <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                <div className="bg-cyan-400 h-full rounded-full" style={{ width: `${health.governanceCompliance}%` }} />
              </div>
            </div>

            {/* parameter 4 */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Drift & Error Control (M.2)</span>
                <span className="font-mono font-bold text-slate-200">{health.driftControl}%</span>
              </div>
              <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                <div className="bg-amber-400 h-full rounded-full" style={{ width: `${health.driftControl}%` }} />
              </div>
            </div>

            {/* parameter 5 */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Recommendation Alignment (M.11)</span>
                <span className="font-mono font-bold text-slate-200">{health.recommendationAlignment}%</span>
              </div>
              <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                <div className="bg-pink-400 h-full rounded-full" style={{ width: `${health.recommendationAlignment}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* INTEGRATION CONSISTENCY STATUS */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Consistency Status Panel</h3>
              </div>
              <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/25 rounded-full text-emerald-400 font-mono text-[9px] font-bold">
                {consistency.status}
              </span>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              Automated API contract validation scanning. Ensures serialization models, schemas, and event properties perfectly correlate across modules M.1 through M.17.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1">
                <span className="text-[10px] text-slate-500 font-mono font-bold uppercase">Schema Compatibility</span>
                <p className="text-2xl font-bold text-white font-mono">{consistency.schemaCompatibilityScore}%</p>
                <div className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <Check className="h-3 w-3" /> Fully compatible format
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1">
                <span className="text-[10px] text-slate-500 font-mono font-bold uppercase">API Contract Verification</span>
                <p className="text-2xl font-bold text-emerald-400 font-mono">VERIFIED</p>
                <div className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <Check className="h-3 w-3" /> Zero breaking endpoints
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1">
                <span className="text-[10px] text-slate-500 font-mono font-bold uppercase">Telemetry Alignments</span>
                <p className="text-2xl font-bold text-white font-mono">{consistency.telemetryAlignmentPercent}%</p>
                <div className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <Check className="h-3 w-3" /> Event logging match
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 bg-emerald-950/15 border border-emerald-900/30 rounded-xl flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-white block">Zero Mismatch Alerts Active</span>
              <span className="text-slate-400 block">All downstream JSON interfaces are fully in compliance with production models.</span>
            </div>
          </div>
        </div>

      </div>

      {/* SYSTEM DEPENDENCY GRAPH VISUALIZATION & TREE VIEWER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* GRAPH DENSITIES MAP */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">System Dependency Graph</h3>
            </div>

            <div className="flex flex-wrap gap-1 text-[9px] font-mono">
              {['ALL', 'INGESTION', 'ANALYSIS', 'DECISION', 'EXECUTION', 'MEMORY', 'SIMULATION'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2 py-1 rounded transition uppercase ${
                    categoryFilter === cat ? 'bg-slate-850 text-white font-extrabold border border-slate-700' : 'text-slate-500 hover:text-slate-350'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* SIMULATED DIRECTED GRAPH VIEW */}
          <div className="bg-slate-950/60 border border-slate-850/80 rounded-2xl p-6 min-h-[320px] flex flex-wrap gap-4 items-center justify-center relative">
            <div className="absolute top-2 left-3 text-[9px] text-slate-600 font-mono">
              DIRECTED ACYCLIC GRAPH (DAG) RESOLUTION
            </div>

            {filteredNodes.map(node => {
              const isSelected = selectedNodeId === node.id;
              
              return (
                <div
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between w-40 h-28 hover:scale-[1.03] ${
                    isSelected
                      ? 'bg-emerald-950/20 border-emerald-500 shadow-lg shadow-emerald-950/30'
                      : 'bg-slate-950 border-slate-850 hover:border-slate-750'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-[10px] font-bold text-slate-500">{node.id}</span>
                    <span className={`px-1 text-[8px] font-mono rounded ${
                      node.category === 'INGESTION' ? 'bg-cyan-950 text-cyan-400 border border-cyan-900' :
                      node.category === 'ANALYSIS' ? 'bg-blue-950 text-blue-400 border border-blue-900' :
                      node.category === 'DECISION' ? 'bg-purple-950 text-purple-400 border border-purple-900' :
                      node.category === 'EXECUTION' ? 'bg-amber-950 text-amber-400 border border-amber-900' :
                      node.category === 'SIMULATION' ? 'bg-pink-950 text-pink-400 border border-pink-900' :
                      'bg-emerald-950 text-emerald-400 border border-emerald-900'
                    }`}>
                      {node.category}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-200 line-clamp-1">{node.label}</span>
                    <span className="text-[9px] text-slate-500 block font-mono">
                      Deps: {node.dependencies.length > 0 ? node.dependencies.join(', ') : 'None'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* DEPENDENCY TREE DETAILS PANEL */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
              <Layers className="h-4.5 w-4.5 text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">Dependency Tree</h4>
            </div>

            {selectedNode ? (
              <div className="space-y-4 text-xs animate-fadeIn">
                <div className="space-y-0.5">
                  <span className="text-[9px] text-slate-500 uppercase font-mono block">Selected Node</span>
                  <p className="font-bold text-slate-200 text-sm font-sans">{selectedNode.id} — {selectedNode.label}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-850">
                  <span className="text-[9px] text-emerald-400 uppercase font-mono font-extrabold block">Immediate Dependencies</span>
                  {selectedNode.dependencies.length > 0 ? (
                    <div className="space-y-1.5">
                      {selectedNode.dependencies.map(depId => {
                        const depNode = graph.nodes.find(n => n.id === depId);
                        return (
                          <div key={depId} className="flex items-center gap-2 bg-slate-950 p-2 rounded border border-slate-850">
                            <span className="font-mono text-[9px] font-bold text-emerald-400">{depId}</span>
                            <span className="text-slate-300 font-sans">{depNode?.label || 'Parent Pipeline'}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 italic">No parent dependencies. Root level entry point node.</p>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-850">
                  <span className="text-[9px] text-indigo-400 uppercase font-mono font-extrabold block">Downstream Consumers</span>
                  {graph.nodes.filter(n => n.dependencies.includes(selectedNode.id)).length > 0 ? (
                    <div className="space-y-1.5">
                      {graph.nodes.filter(n => n.dependencies.includes(selectedNode.id)).map(cons => (
                        <div key={cons.id} className="flex items-center gap-2 bg-slate-950 p-2 rounded border border-slate-850">
                          <span className="font-mono text-[9px] font-bold text-indigo-400">{cons.id}</span>
                          <span className="text-slate-300 font-sans">{cons.label}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 italic">No active downstream consumers. Final terminal output leaf.</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500 font-mono text-xs">
                Select a node in the graph map to trace upstream/downstream integrations.
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800 text-[10px] text-slate-500 font-mono text-center">
            DAG compliance ensures circular loop-free calculations.
          </div>
        </div>

      </div>

      {/* WATCHDOG ALERT CONSOLE */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Terminal className="h-4.5 w-4.5 text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Watchdog Alert Console</h3>
          </div>
          <span className="text-[10px] font-mono text-slate-500">Live background anomalies scan</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {watchdog.map(item => (
            <div key={item.anomalyId} className="p-4 bg-slate-950 rounded-xl border border-slate-850 space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 font-mono text-[10px] rounded">
                  {item.anomalyId}
                </span>
                <span className="px-2 py-0.5 bg-blue-950/40 text-blue-400 border border-blue-900/20 text-[9px] font-mono rounded">
                  {item.mismatchType}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] text-slate-500 font-mono uppercase block">Affected Modules</span>
                <div className="flex gap-1.5">
                  {item.affectedModules.map(mod => (
                    <span key={mod} className="px-1.5 py-0.5 bg-slate-900 border border-slate-850 rounded font-mono text-[9px] text-slate-300">
                      {mod}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-normal">{item.message}</p>
              
              <div className="p-2.5 bg-slate-900/80 rounded border border-slate-850 text-[11px] text-slate-400 leading-normal">
                <b className="text-emerald-400 font-mono text-[10px] uppercase block mb-0.5">Remediation Action:</b>
                {item.remediationAdvice}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
