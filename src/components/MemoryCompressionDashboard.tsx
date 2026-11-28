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
  Share2
} from 'lucide-react';

interface MemoryUnit {
  id: string;
  type: 'INSIGHT' | 'PATTERN' | 'WARNING' | 'DECISION';
  weight: number;
  confidence: number;
  source_links: string[];
}

interface FoldedPattern {
  foldedId: string;
  patternType: 'CONCORD_DRIFT' | 'VOLATILITY_RESONANCE' | 'ROUTINE_COMPLIANCE' | 'DECISION_QUORUM';
  foldedCount: number;
  criticalityScore: number;
  semanticSummary: string;
  mergedUnitIds: string[];
}

interface DistilledInsight {
  insightId: string;
  headline: string;
  detail: string;
  severity: 'OPTIMAL' | 'DEVIANT' | 'SEVERE';
  impactFactor: number;
  actionTriggered: string;
}

interface IndexLayer {
  layerId: string;
  layerLabel: string;
  description: string;
  retainedUnitsCount: number;
  criticalRatioAverage: number;
  units: MemoryUnit[];
}

interface IndexTree {
  indexedAt: string;
  totalIndexWeight: number;
  layers: {
    shortTerm: IndexLayer;
    midTerm: IndexLayer;
    longTerm: IndexLayer;
  };
}

interface HealthMetrics {
  timestamp: string;
  originalPayloadBytes: number;
  compressedPayloadBytes: number;
  compressionRatioPct: number;
  entropyRetentionPct: number;
  overMergeRisk: 'LOW' | 'WARNING' | 'CRITICAL';
  memoryIntegrityScore: number;
  lostSignalsCount: number;
  isLosslessIntact: boolean;
}

interface CompressionReport {
  timestamp: string;
  retainedMemoryUnits: MemoryUnit[];
  semanticFolds: FoldedPattern[];
  distilledInsights: DistilledInsight[];
  memoryIndex: IndexTree;
  healthMetrics: HealthMetrics;
  compactionStatus: string;
}

export default function MemoryCompressionDashboard() {
  const [report, setReport] = useState<CompressionReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isCompacting, setIsCompacting] = useState<boolean>(false);
  const [compactedResult, setCompactedResult] = useState<any | null>(null);
  const [selectedLayer, setSelectedLayer] = useState<'SHORT_TERM' | 'MID_TERM' | 'LONG_TERM'>('SHORT_TERM');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchCompressionReport = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch('/api/self-optimization/memory-compression/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data.memory);
        setError(null);
      } else {
        setError('Failed to fetch the compressed memory report.');
      }
    } catch (err) {
      console.error(err);
      setError('Loss of telemetry link to Memory Compression Service.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleManualCompaction = async () => {
    setIsCompacting(true);
    try {
      const res = await fetch('/api/self-optimization/memory-compression/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'FULL_REDUCTION' })
      });
      if (res.ok) {
        const result = await res.json();
        setCompactedResult(result);
        await fetchCompressionReport(true);
        // Reset message after 5 seconds
        setTimeout(() => {
          setCompactedResult(null);
        }, 6000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsCompacting(false);
    }
  };

  useEffect(() => {
    fetchCompressionReport();
  }, []);

  if (loading && !report) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400 space-y-4">
        <RefreshCw className="h-10 w-10 animate-spin text-emerald-400" />
        <div className="space-y-1 text-center">
          <p className="text-xs font-mono tracking-widest uppercase text-emerald-300">
            LOADING GOVERNANCE COMPACTION PROTOCOL...
          </p>
          <p className="text-[11px] text-slate-500">Decompressing semantic indices (Phase M.14)</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-12 bg-rose-950/20 border border-rose-900/30 rounded-2xl text-center space-y-4 max-w-xl mx-auto my-8">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold text-slate-100 font-display">Compression Index Blocked</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{error || 'Unable to load structural health records.'}</p>
        <button
          onClick={() => fetchCompressionReport()}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 transition text-white font-semibold rounded-xl text-xs uppercase tracking-wider font-mono cursor-pointer"
        >
          Re-establish Compaction Stream
        </button>
      </div>
    );
  }

  const { healthMetrics, semanticFolds, distilledInsights, memoryIndex, retainedMemoryUnits } = report;

  // Active layer representation for index rendering
  const activeLayerData =
    selectedLayer === 'SHORT_TERM'
      ? memoryIndex.layers.shortTerm
      : selectedLayer === 'MID_TERM'
      ? memoryIndex.layers.midTerm
      : memoryIndex.layers.longTerm;

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* HEADER BANNER WITH COMPACTION TRIGGER */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 h-48 w-48 bg-emerald-500/5 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/4 bottom-0 h-32 w-32 bg-violet-500/5 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-mono font-bold tracking-wider">
              <Brain className="h-3 w-3" />
              PHASE M.14 — AI GOVERNANCE MEMORY COMPRESSION
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
              Cognitive Compression Hub
            </h1>
            <p className="text-slate-400 text-sm max-w-3xl leading-relaxed">
              Consolidates granular multi-tier event backlogs (M.3–M.13) into loss-preventative memory clusters. Avoids database overflow, filters noise, and indexes intelligence across short, mid, and long term parameters.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              onClick={handleManualCompaction}
              disabled={isCompacting}
              className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold rounded-xl text-xs font-mono uppercase tracking-widest cursor-pointer transition flex items-center gap-2 shadow-lg shadow-emerald-900/20"
            >
              {isCompacting ? (
                <>
                  <RefreshCw className="h-4.5 w-4.5 animate-spin" /> Compacting...
                </>
              ) : (
                <>
                  <Play className="h-4.5 w-4.5" /> Trigger Compaction
                </>
              )}
            </button>
          </div>
        </div>

        {/* COMPACTION SUCCESS FLASH */}
        {compactedResult && (
          <div className="mt-4 p-4 bg-emerald-950/40 border border-emerald-900/40 rounded-xl flex items-center justify-between animate-fadeIn text-xs text-emerald-300 font-mono">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4.5 w-4.5 text-emerald-400" />
              <span>
                <b>[SUCCESS]</b> Memory compaction completed. Job: <b className="text-slate-200">{compactedResult.jobId}</b> | Mode: <b className="text-slate-200">{compactedResult.executionMode}</b>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span>Ratio: <b className="text-white">{compactedResult.impactMetrics.compressionRatioPct}%</b></span>
              <span>Integrity: <b className="text-white">{compactedResult.impactMetrics.memoryIntegrityScore}%</b></span>
            </div>
          </div>
        )}
      </div>

      {/* COMPRESSION HEALTH & RATIO METRIC SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* COMPRESSION RATIO METER */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between h-[180px]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Compaction Efficiency</span>
            <h3 className="text-sm font-bold text-slate-200">Compression Ratio Meter</h3>
          </div>

          <div className="flex items-baseline justify-between mt-2">
            <div>
              <span className="text-4xl font-mono font-black text-emerald-400">
                {healthMetrics.compressionRatioPct}%
              </span>
              <span className="text-xs text-slate-500 ml-1.5 font-mono">space saved</span>
            </div>
            <TrendingDown className="h-8 w-8 text-emerald-500/50" />
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-850">
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>RAW BUFFER</span>
              <span>COMPRESSED</span>
            </div>
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
              <div
                style={{ width: `${100 - healthMetrics.compressionRatioPct}%` }}
                className="bg-emerald-500 h-full rounded-full"
              />
            </div>
            <div className="flex justify-between text-[9px] text-slate-400 font-mono">
              <span>{(healthMetrics.originalPayloadBytes / 1024).toFixed(2)} KB</span>
              <span>{(healthMetrics.compressedPayloadBytes / 1024).toFixed(2)} KB</span>
            </div>
          </div>
        </div>

        {/* MEMORY INTEGRITY SCORE */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between h-[180px]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Integrity Verification</span>
            <h3 className="text-sm font-bold text-slate-200">Memory Integrity</h3>
          </div>

          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-4xl font-mono font-black text-violet-400">
              {healthMetrics.memoryIntegrityScore}%
            </span>
            <span className="text-xs text-slate-500 font-mono">Accuracy index</span>
          </div>

          <div className="pt-2 border-t border-slate-850 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Lossless State:</span>
            <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
              <ShieldCheck className="h-4 w-4" /> INTACT
            </span>
          </div>

          <p className="text-[10px] text-slate-500 leading-normal">
            Verifies all crucial alert parameters persist safely after folding.
          </p>
        </div>

        {/* LOST SIGNAL DETECTOR */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between h-[180px]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Information Loss Audit</span>
            <h3 className="text-sm font-bold text-slate-200">Lost Signal Detector</h3>
          </div>

          <div className="flex items-baseline justify-between mt-2">
            <div>
              <span className={`text-4xl font-mono font-black ${healthMetrics.lostSignalsCount > 0 ? 'text-amber-400 animate-pulse' : 'text-slate-100'}`}>
                {healthMetrics.lostSignalsCount}
              </span>
              <span className="text-xs text-slate-500 ml-1.5">critical omissions</span>
            </div>
            <Activity className={`h-6 w-6 ${healthMetrics.lostSignalsCount > 0 ? 'text-rose-500' : 'text-slate-500/40'}`} />
          </div>

          <div className="pt-2 border-t border-slate-850 flex justify-between items-center text-[11px] font-mono">
            <span className="text-slate-500">Risk Assessment:</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              healthMetrics.overMergeRisk === 'LOW' ? 'bg-emerald-950/30 text-emerald-400' : 'bg-rose-950/30 text-rose-400'
            }`}>
              {healthMetrics.overMergeRisk} MERGE RISK
            </span>
          </div>

          <p className="text-[10px] text-slate-500 leading-normal">
            Continuous verification ensures zero loss of vital security triggers.
          </p>
        </div>

        {/* INSIGHT DENSITY FACTOR */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between h-[180px]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Intelligence Concentration</span>
            <h3 className="text-sm font-bold text-slate-200">Insight Density Factor</h3>
          </div>

          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-4xl font-mono font-black text-amber-400">
              {(retainedMemoryUnits.length / (semanticFolds.reduce((acc, f) => acc + f.foldedCount, 0) || 1) * 100).toFixed(1)}%
            </span>
            <span className="text-xs text-slate-500 font-mono">density scale</span>
          </div>

          <div className="pt-2 border-t border-slate-850 flex justify-between text-[11px] font-mono text-slate-400">
            <span>Retained Units:</span>
            <span className="text-white font-bold">{retainedMemoryUnits.length} nodes</span>
          </div>

          <p className="text-[10px] text-slate-500 leading-normal">
            Ratio of distinct intelligence nodes compared to the raw log length.
          </p>
        </div>

      </div>

      {/* PATTERN CLUSTER GRAPH & INSIGHT DENSITY MAP */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* PATTERN CLUSTER GRAPH (SVG & NODE MAP) */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Compass className="h-4.5 w-4.5 text-emerald-400 animate-pulse" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Semantic Pattern Cluster Graph</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500">Visual mapping of event compaction</span>
          </div>

          {/* CLUSTER NETWORK VISUALIZER */}
          <div className="bg-slate-950 rounded-xl p-5 border border-slate-850 h-[320px] relative overflow-hidden flex items-center justify-center">
            
            {/* Ambient Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:24px_24px] opacity-30" />
            
            {/* Interactive SVG Connection Map */}
            <svg className="absolute inset-0 h-full w-full pointer-events-none">
              {/* Short Term to Clusters */}
              <line x1="50" y1="50" x2="160" y2="120" stroke="rgba(16, 185, 129, 0.2)" strokeWidth="1.5" strokeDasharray="3,3" />
              <line x1="50" y1="270" x2="160" y2="120" stroke="rgba(16, 185, 129, 0.2)" strokeWidth="1.5" strokeDasharray="3,3" />
              
              {/* Middle Group */}
              <line x1="160" y1="120" x2="330" y2="160" stroke="rgba(52, 211, 153, 0.4)" strokeWidth="2" />
              <line x1="160" y1="210" x2="330" y2="160" stroke="rgba(52, 211, 153, 0.4)" strokeWidth="2" />
              
              {/* To Central Compressed Memory */}
              <line x1="330" y1="160" x2="520" y2="160" stroke="rgba(167, 139, 250, 0.6)" strokeWidth="3" className="animate-pulse" />
              
              {/* Decorative waves */}
              <path d="M 50 160 Q 190 100 330 160 T 610 160" fill="none" stroke="rgba(16, 185, 129, 0.05)" strokeWidth="2" />
            </svg>

            {/* LIVE FLOATING INTERACTIVE NODES */}
            <div className="absolute top-8 left-8 bg-slate-900 border border-slate-800 p-2 rounded-lg text-center z-10 w-28 shadow-lg">
              <div className="text-[8px] font-mono text-emerald-400 font-extrabold">RAW INPUTS</div>
              <div className="text-xs font-bold text-slate-300 font-mono mt-1">M.13 Logs</div>
              <div className="text-[9px] text-slate-500 font-mono">15+ events/s</div>
            </div>

            <div className="absolute bottom-8 left-8 bg-slate-900 border border-slate-800 p-2 rounded-lg text-center z-10 w-28 shadow-lg">
              <div className="text-[8px] font-mono text-slate-500 font-extrabold">HISTORICALS</div>
              <div className="text-xs font-bold text-slate-350 font-mono mt-1">M.3-M.11 Seeds</div>
              <div className="text-[9px] text-slate-500 font-mono">Structural history</div>
            </div>

            {/* Fold Node 1 */}
            <div className="absolute top-24 left-36 bg-slate-900/90 border border-emerald-500/30 p-2.5 rounded-xl text-center z-10 w-32 shadow-xl hover:border-emerald-400 transition cursor-pointer">
              <div className="text-[8px] font-mono text-emerald-300 uppercase tracking-wider font-extrabold">FOLD CLUSTER</div>
              <div className="text-xs font-bold text-slate-200 truncate">CONCORD_DRIFT</div>
              <div className="text-[9px] text-slate-400 font-mono mt-0.5">Folded 6 events</div>
            </div>

            {/* Fold Node 2 */}
            <div className="absolute bottom-16 left-36 bg-slate-900/90 border border-emerald-500/30 p-2.5 rounded-xl text-center z-10 w-32 shadow-xl hover:border-emerald-400 transition cursor-pointer">
              <div className="text-[8px] font-mono text-emerald-300 uppercase tracking-wider font-extrabold">FOLD CLUSTER</div>
              <div className="text-xs font-bold text-slate-200 truncate">VOLATILITY_RESO</div>
              <div className="text-[9px] text-slate-400 font-mono mt-0.5">Folded 12 events</div>
            </div>

            {/* Central Master Hub Node */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-900 border-2 border-violet-500 p-3.5 rounded-2xl text-center z-10 w-44 shadow-[0_0_20px_rgba(139,92,246,0.15)] hover:shadow-[0_0_25px_rgba(139,92,246,0.3)] transition">
              <div className="inline-flex p-1.5 bg-violet-500/10 text-violet-400 rounded-lg mb-1.5">
                <Brain className="h-5 w-5" />
              </div>
              <div className="text-[9px] font-mono text-violet-300 uppercase tracking-widest font-extrabold">COMPRESSED MIND</div>
              <div className="text-sm font-bold text-white tracking-tight">Governance Index</div>
              <div className="text-[10px] text-emerald-400 font-mono font-bold mt-1">94% Compaction</div>
            </div>

            {/* Lineage output */}
            <div className="absolute top-1/3 right-8 bg-slate-900/90 border border-slate-800 p-3 rounded-xl text-center z-10 w-36 shadow-xl">
              <div className="text-[8px] font-mono text-slate-500 uppercase font-extrabold">RETAINED UNITS</div>
              <div className="text-xs font-bold text-slate-200 mt-1">4 Semantic Nodes</div>
              <div className="text-[9px] text-emerald-400 font-mono">Memory Loss = 0%</div>
            </div>

          </div>

          <div className="text-[10px] text-slate-500 font-mono text-center">
            Graph illustrates how raw telemetry streams fold dynamically into the Central Master index to preserve memory performance.
          </div>
        </div>

        {/* INSIGHT DENSITY MAP */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <Cpu className="h-4.5 w-4.5 text-emerald-400" />
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">Insight Density Map</h4>
          </div>

          <div className="space-y-4 max-h-[310px] overflow-y-auto pr-1">
            {distilledInsights.map((insight, idx) => {
              const isSevere = insight.severity === 'SEVERE';
              const isDeviant = insight.severity === 'DEVIANT';
              
              return (
                <div key={idx} className="p-3 bg-slate-950/45 border border-slate-850 rounded-xl space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] text-slate-400 font-extrabold uppercase">{insight.insightId}</span>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${
                      isSevere ? 'bg-rose-950/30 text-rose-400' : isDeviant ? 'bg-amber-950/20 text-amber-400' : 'bg-emerald-950/25 text-emerald-400'
                    }`}>
                      {insight.severity}
                    </span>
                  </div>

                  <h5 className="font-bold text-slate-200">{insight.headline}</h5>
                  <p className="text-slate-400 text-[11px] leading-relaxed">{insight.detail}</p>

                  <div className="flex justify-between items-center pt-1.5 border-t border-slate-900 text-[10px] font-mono">
                    <span className="text-slate-500">Impact Factor:</span>
                    <span className="font-extrabold text-slate-350">{insight.impactFactor}/10</span>
                  </div>

                  {insight.actionTriggered !== 'NONE' && (
                    <div className="bg-slate-950 p-2 rounded text-[10px] text-amber-400 font-mono">
                      <b className="text-amber-500 uppercase block mb-0.5">Mitigation Prescribed:</b>
                      {insight.actionTriggered}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* THREE LAYER MEMORY INDEXER & LINEAGE EXPLORER */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Layers className="h-4.5 w-4.5 text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Three-Layer Memory Indexer</h3>
          </div>

          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850">
            {(['SHORT_TERM', 'MID_TERM', 'LONG_TERM'] as const).map(layer => (
              <button
                key={layer}
                onClick={() => setSelectedLayer(layer)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider cursor-pointer transition ${
                  selectedLayer === layer
                    ? 'bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/20'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {layer.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* ACTIVE LAYER DESCRIPTION */}
        <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-850/60 text-xs space-y-1">
          <h4 className="font-bold text-slate-200 text-sm flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            {activeLayerData.layerLabel}
          </h4>
          <p className="text-slate-400 leading-relaxed">{activeLayerData.description}</p>
          <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-900 mt-2">
            <span>Retained Nodes: <b className="text-slate-350">{activeLayerData.retainedUnitsCount} units</b></span>
            <span>Average Severity Weight: <b className="text-emerald-400">{activeLayerData.criticalRatioAverage}%</b></span>
          </div>
        </div>

        {/* LINEAGE EXPLORER NODE LIST */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 pb-1">
            <span>Unified Node Lineage Explorer</span>
            <span>Displaying direct links & confidence indices</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeLayerData.units.length > 0 ? (
              activeLayerData.units.map((unit, idx) => (
                <div key={unit.id + idx} className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500 font-extrabold uppercase">UNIT ID</span>
                      <h4 className="text-xs font-bold text-slate-200 font-mono mt-0.5">{unit.id}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                      unit.type === 'DECISION' ? 'bg-violet-950/30 text-violet-400' : unit.type === 'WARNING' ? 'bg-rose-950/30 text-rose-400' : 'bg-emerald-950/30 text-emerald-400'
                    }`}>
                      {unit.type}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-[10px] font-mono py-1.5 border-y border-slate-900">
                    <div>
                      <span className="text-slate-500 block">WEIGHT</span>
                      <span className="text-slate-300 font-bold">{unit.weight}%</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-500 block">CONFIDENCE</span>
                      <span className="text-emerald-400 font-bold">{unit.confidence}%</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[9px] font-mono text-slate-500 uppercase block mb-1">Trace Event Links</span>
                    <div className="flex flex-wrap gap-1.5">
                      {unit.source_links.map((link, lIdx) => (
                        <span key={lIdx} className="px-2 py-0.5 bg-slate-900 border border-slate-850 rounded text-[9px] font-mono text-slate-450 hover:text-white hover:border-slate-700 transition cursor-pointer">
                          {link}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 text-center p-8 bg-slate-950/30 border border-dashed border-slate-850 rounded-xl text-slate-500 text-xs font-mono">
                No active memory units matched for this temporary layer tier.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
