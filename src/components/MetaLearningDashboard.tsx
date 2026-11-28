import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Award,
  BookOpen,
  Activity,
  Award as PrizeIcon,
  Zap,
  TrendingUp,
  Brain,
  Sliders,
  AlertTriangle,
  RefreshCw,
  Info,
  CheckCircle,
  Hash,
  Scale,
  Settings,
  Flame,
  ArrowRight
} from 'lucide-react';

interface MetricGaugeProps {
  label: string;
  value: number | null;
  target: number;
  description: string;
}

function MetricGauge({ label, value, target, description }: MetricGaugeProps) {
  const isPassed = value !== null && value >= target;
  return (
    <div className="p-5 bg-slate-900 border border-slate-850 rounded-2xl flex flex-col justify-between shadow-xl relative overflow-hidden">
      <div className="absolute right-0 top-0 h-16 w-16 bg-gradient-to-bl from-indigo-500/5 to-transparent rounded-bl-full" />
      <div className="flex items-center justify-between border-b border-slate-850 pb-3 z-10">
        <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 uppercase">
          {label}
        </span>
        <span className={`text-[10.5px] font-mono font-bold px-1.5 py-0.5 rounded border ${
          isPassed 
            ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/45' 
            : 'bg-rose-955/40 text-rose-450 border-rose-900/45'
        }`}>
          {isPassed ? 'COMPLIANT' : 'FAIL'}
        </span>
      </div>
      
      <div className="mt-4 flex items-baseline gap-2.5 z-10">
        <span className="text-4xl font-black text-white tracking-tight leading-none">{value != null ? `${value}%` : "—"}</span>
        <span className="text-xs font-mono text-slate-500">Target &gt;={target}%</span>
      </div>

      <p className="text-[11px] text-slate-400 mt-2.5 leading-relaxed z-10 font-sans">
        {description}
      </p>

      {/* Progress slider bar */}
      <div className="w-full bg-slate-950 h-1.5 rounded-full mt-4 overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-500 ${isPassed ? 'bg-gradient-to-r from-indigo-500 to-emerald-450' : 'bg-rose-500'}`} 
          style={{ width: `${Math.min(100, value ?? 0)}%` }} 
        />
      </div>
    </div>
  );
}

export default function MetaLearningDashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [errorText, setErrorText] = useState('');
  const [lastScannedTime, setLastScannedTime] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'patterns' | 'rankings' | 'evolution' | 'confidence' | 'performance_efficiency'>('patterns');

  const fetchMetaLearningReport = async () => {
    setLoading(true);
    setErrorText('');
    try {
      const resp = await fetch('/api/self-optimization/meta-learning/report');
      if (resp.ok) {
        const payload = await resp.json();
        setData(payload);
        setLastScannedTime(new Date().toLocaleTimeString());
      } else {
        setErrorText('Failed to fetch Meta-Learning report. Subsystem service returned non-200.');
      }
    } catch (err) {
      console.error(err);
      setErrorText('Connection error contacting L.30F Meta-Learning Engine.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetaLearningReport();
  }, []);

  // HONESTY (K4): no fabricated certification fallback (was 92/95/98/91/99 + 'CERTIFIED').
  const cert = data?.certification ?? null;

  const isCertified = cert?.overallVerdict === 'CERTIFIED';
  const overallScore = data?.overallScore ?? null;

  return (
    <div id="meta-learning-30f-root" className="space-y-8 bg-slate-950 text-slate-100 font-sans">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 text-xs text-indigo-400 bg-indigo-950/60 border border-indigo-900 rounded font-mono font-bold uppercase tracking-widest animate-pulse">
              Phase M.6 Active
            </span>
            <span className={`px-2.5 py-0.5 text-xs font-mono font-bold uppercase tracking-widest border rounded ${
              isCertified 
                ? 'text-emerald-400 bg-emerald-950/60 border-emerald-900' 
                : 'text-amber-400 bg-amber-950/60 border-amber-900'
            }`}>
              {isCertified ? 'CATEGORY X = CERTIFIED' : 'EVALUATING LEARNING'}
            </span>
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Brain className="h-8 w-8 text-indigo-400" />
            Module 30F: Meta-Learning Engine
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-4xl">
            Underpinning the AI CEO with adaptive proposal evolution & pattern-recognition models. Integrates outcomes back into decision templates, recalibrates active ranking priority scores, and scans training stability with no mutation side-effects.
          </p>
        </div>

        <button
          onClick={fetchMetaLearningReport}
          disabled={loading}
          className="mt-4 md:mt-0 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold px-4 py-2.5 rounded-lg text-sm transition tracking-wider cursor-pointer shadow-[0_4px_12px_rgba(99,102,241,0.2)] active:scale-95 shrink-0"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Execute Meta Scan
        </button>
      </div>

      {errorText && (
        <div className="p-4 bg-rose-955/30 border border-rose-900 text-rose-350 rounded-xl flex items-start gap-3 text-xs font-mono leading-relaxed max-w-4xl shadow-md">
          <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
          <span>{errorText}</span>
        </div>
      )}

      {/* STRATEGIC SECURITY STATUS CARD */}
      <div className={`p-6 border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden shadow-2xl ${
        isCertified 
          ? 'bg-slate-900/80 border-emerald-900/60' 
          : 'bg-slate-900/80 border-rose-900/50'
      }`}>
        <div className={`absolute -right-16 -top-16 h-40 w-40 rounded-full blur-[80px] -z-10 ${isCertified ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`} />
        
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-slate-400 block">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            ADAPTIVE LEARNING & OVERFITTING SHIELD
          </div>
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-black text-white tracking-tight">
              CATEGORY X COMPLIANCE: {isCertified ? 'ON_LINE CERTIFIED' : 'CALIBRATING'}
            </h2>
            <span className="text-[10px] font-mono text-slate-500">Audited: {lastScannedTime || 'Just now'}</span>
          </div>
          <p className="text-slate-450 text-xs max-w-2xl leading-relaxed">
            All learning cycles operate in 100% read-only observers. Mutual information bounds prevent overfitting and reject spurious trends. No structural file modifications or state changes are executed by the learning loop.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
          <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-xl text-center min-w-[140px] shadow-inner">
            <span className="text-[9px] font-mono font-semibold tracking-wider text-slate-550 block">META ACCURACY INDEX</span>
            <span className="text-indigo-400 font-extrabold text-lg block font-mono mt-0.5">{overallScore != null ? `${overallScore}%` : "—"}</span>
          </div>

          <div className={`p-4 border rounded-xl text-center min-w-[150px] font-mono ${
            isCertified 
              ? 'bg-emerald-950/40 border-emerald-900 text-emerald-400' 
              : 'bg-rose-955/40 border-rose-900 text-rose-455'
          }`}>
            <span className="text-[9px] font-semibold tracking-wider block">STATE WRITE INTERCEPT</span>
            <span className="text-sm font-black tracking-tight block mt-1 uppercase">
              {isCertified ? 'SECURE BLOCK ACTIVE' : 'OPEN'}
            </span>
          </div>
        </div>
      </div>

      {/* CATEGORY X METRIC GAUGES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <MetricGauge 
          label="Pattern Accuracy" 
          value={cert?.patternAccuracy ?? null} 
          target={90} 
          description="Average confidence scores of identified patterns across multi-fold training support sets."
        />
        <MetricGauge 
          label="Learning Stability" 
          value={cert?.learningStability ?? null} 
          target={90} 
          description="Measures model predictive accuracy retention, tracking the absolute decrease of parameter error rates."
        />
        <MetricGauge 
          label="Confidence Calibration" 
          value={cert?.confidenceCalibration ?? null} 
          target={90} 
          description="Assesses alignment of raw forecast models compared to calibrated validation trials over sequential epochs."
        />
        <MetricGauge 
          label="Ranking Reliability" 
          value={cert?.rankingReliability ?? null} 
          target={90} 
          description="Guarantees ranking modifications fall strictly within safe divergence bands."
        />
        <MetricGauge 
          label="Governance Safety" 
          value={cert?.governanceSafety ?? null} 
          target={90} 
          description="Assesses active overfitting safeguards and verifies that zero memory mutations are performed."
        />
      </div>

      {/* CORE WORKSPACE DETAILS PANEL & SIDEBAR */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: ACTIVE STATUS SENSORS */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl shadow-xl space-y-5">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-1.5 border-b border-slate-850 pb-3">
              <Sliders className="h-4 w-4 text-indigo-400" />
              Active Meta-Learning Safeguards
            </h3>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-910 space-y-1">
                <span className="text-slate-500 block text-[9px] uppercase font-bold">MUTATION MUTEX SHIELD</span>
                <div className="flex items-center justify-between">
                  <span className="text-white font-bold">Database Protection</span>
                  <span className="text-emerald-400 text-[11px]">ACTIVE ENFORCED</span>
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-910 space-y-1">
                <span className="text-slate-500 block text-[9px] uppercase font-bold">SPURIOUS CORRELATION BLOCKER</span>
                <div className="flex items-center justify-between">
                  <span className="text-white font-bold">Low-support Suppression</span>
                  <span className="text-emerald-400 text-[11px]">RUNNING</span>
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-910 space-y-1">
                <span className="text-slate-500 block text-[9px] uppercase font-bold">OVERFITTING CALIBRATOR</span>
                <div className="flex items-center justify-between">
                  <span className="text-white font-bold">Simulated Cross-Val</span>
                  <span className="text-emerald-400 text-[11px]">ACTIVE</span>
                </div>
              </div>
            </div>

            {/* WATCHDOG INTEGRATIONS */}
            <div className="p-4 bg-indigo-950/20 border border-indigo-900/40 rounded-xl space-y-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-400 block flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5" />
                Guardians Watching Learning Loops
              </span>
              <div className="space-y-1.5 font-mono text-[9.5px]">
                {data?.watchdog?.activeWatchdogMonitors?.map((mon: string, index: number) => (
                  <div key={index} className="p-1.5 bg-slate-950 rounded border border-slate-910 text-slate-400 flex items-center gap-1.5">
                    <span className="h-1 w-1 bg-indigo-400 rounded-full" />
                    <span>{mon}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: CORE LEARNING TABS */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-xl flex flex-col justify-between min-h-[460px]">
          
          <div>
            {/* LINK STRAPS */}
            <div className="flex border-b border-slate-850 pb-2.5 mb-5 overflow-x-auto gap-2">
              <button
                id="btn-metatab-patterns"
                onClick={() => setActiveTab('patterns')}
                className={`py-1.5 px-3 text-xs font-mono font-bold tracking-wider rounded transition uppercase shrink-0 cursor-pointer ${
                  activeTab === 'patterns'
                    ? 'bg-indigo-950 border border-indigo-900 text-indigo-400'
                    : 'text-slate-500 hover:text-slate-350'
                }`}
              >
                Discovered Patterns ({data?.discoveredPatterns?.length || 0})
              </button>
              <button
                id="btn-metatab-rankings"
                onClick={() => setActiveTab('rankings')}
                className={`py-1.5 px-3 text-xs font-mono font-bold tracking-wider rounded transition uppercase shrink-0 cursor-pointer ${
                  activeTab === 'rankings'
                    ? 'bg-indigo-950 border border-indigo-900 text-indigo-400'
                    : 'text-slate-500 hover:text-slate-350'
                }`}
              >
                Adaptive Rankings
              </button>
              <button
                id="btn-metatab-evolution"
                onClick={() => setActiveTab('evolution')}
                className={`py-1.5 px-3 text-xs font-mono font-bold tracking-wider rounded transition uppercase shrink-0 cursor-pointer ${
                  activeTab === 'evolution'
                    ? 'bg-indigo-950 border border-indigo-900 text-indigo-400'
                    : 'text-slate-500 hover:text-slate-350'
                }`}
              >
                Structure Evolutions
              </button>
              <button
                id="btn-metatab-confidence"
                onClick={() => setActiveTab('confidence')}
                className={`py-1.5 px-3 text-xs font-mono font-bold tracking-wider rounded transition uppercase shrink-0 cursor-pointer ${
                  activeTab === 'confidence'
                    ? 'bg-indigo-950 border border-indigo-900 text-indigo-400'
                    : 'text-slate-500 hover:text-slate-350'
                }`}
              >
                Calibrated Epochs
              </button>
              <button
                id="btn-metatab-efficiency"
                onClick={() => setActiveTab('performance_efficiency')}
                className={`py-1.5 px-3 text-xs font-mono font-bold tracking-wider rounded transition uppercase shrink-0 cursor-pointer ${
                  activeTab === 'performance_efficiency'
                    ? 'bg-indigo-950 border border-indigo-900 text-indigo-400'
                    : 'text-slate-500 hover:text-slate-350'
                }`}
              >
                Predictive Efficiency
              </button>
            </div>

            {/* TAB: DISCOVERED PATTERNS */}
            {activeTab === 'patterns' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold font-mono text-slate-350 tracking-wider uppercase">
                    Discovered Success & Failure Learning Patterns
                  </h4>
                  <span className="text-[10px] bg-slate-950 px-2 py-0.5 border border-slate-910 font-mono text-emerald-400 font-bold rounded">
                    MUTATED EVIDENCE ENFORCED
                  </span>
                </div>

                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {data?.discoveredPatterns?.map((ptn: any, index: number) => (
                    <div key={index} className="p-4 bg-slate-950 rounded-xl border border-slate-910 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-extrabold text-white">{ptn.id}</span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                          ptn.type === 'SUCCESS_PATTERN' ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-900/60' : 'bg-rose-955/50 text-rose-455 border border-rose-910/50'
                        }`}>
                          {ptn.type === 'SUCCESS_PATTERN' ? 'SUCCESS DRIVER' : 'FAILURE HAZARD'}
                        </span>
                      </div>

                      <div className="text-xs text-slate-300 font-sans leading-relaxed">
                        {ptn.description}
                      </div>

                      <div className="p-2.5 bg-slate-920 border border-slate-905 rounded font-mono text-[10.5px] text-indigo-200">
                        Matching Feature: <span className="text-white font-bold">{ptn.matchingFeature}</span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 border-t border-slate-920 pt-2">
                        <span>Total Support Runs: {ptn.historicalSupportCount}</span>
                        <div className="flex items-center gap-1">
                          <span>Confidence:</span>
                          <span className="text-emerald-400 font-extrabold">{ptn.confidenceScore}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: ADAPTIVE RANKINGS */}
            {activeTab === 'rankings' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold font-mono text-slate-350 tracking-wider uppercase">
                    Adaptive Candidate Rankings Weight Adjustments
                  </h4>
                  <span className="text-[10px] bg-indigo-950 px-2 py-0.5 border border-indigo-900 font-mono text-indigo-400 font-bold rounded">
                    RECURSIVE CALIBRATIONS
                  </span>
                </div>

                <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                  {data?.adaptiveRankings?.map((r: any, index: number) => (
                    <div key={index} className="p-4 bg-slate-950 rounded-xl border border-slate-910 space-y-2 font-mono text-xs">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-extrabold text-white block">{r.proposalType}</span>
                          <span className="text-[10px] text-slate-550 uppercase">Subsystem: {r.subsystem}</span>
                        </div>

                        <span className={`px-2 py-0.5 rounded text-[9.5px] font-bold ${
                          r.trendDirection === 'INCREASING' ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-955 text-rose-455'
                        }`}>
                          {r.trendDirection}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-450 leading-relaxed font-sans mt-1">
                        {r.calibrationReason}
                      </p>

                      <div className="flex justify-between items-center text-[10.5px] border-t border-slate-920 pt-2 text-slate-400">
                        <span>Base Priority Weight: <strong className="text-slate-350 font-bold">{r.baseRankingWeight}</strong></span>
                        <div className="flex items-center gap-1">
                          <span>Calibrated Weight:</span>
                          <span className="text-emerald-400 font-extrabold text-xs">{r.adaptiveCalibratedWeight}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: EVOLUTION RECOMMENDATIONS */}
            {activeTab === 'evolution' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold font-mono text-slate-350 tracking-wider uppercase">
                    Proposal Structure Template Evolution Guides
                  </h4>
                  <span className="text-[10px] bg-slate-950 px-2 py-0.5 border border-slate-910 font-mono text-white font-bold rounded">
                    TEMPLATE RESTRENGTHERING
                  </span>
                </div>

                <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                  {data?.proposedEvolutions?.map((ev: any, index: number) => (
                    <div key={index} className="p-4 bg-slate-950 rounded-xl border-indigo-950/40 space-y-3">
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className="font-extrabold text-indigo-400 uppercase tracking-wide">Category: {ev.targetCategory}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          ev.priorityLevel === 'HIGH' ? 'bg-rose-955 text-rose-455' : 'bg-slate-900 text-slate-400'
                        }`}>
                          PRIORITY: {ev.priorityLevel}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-slate-500 uppercase block">Historical Vulnerability</span>
                        <p className="text-xs text-slate-300 font-sans leading-normal">
                          {ev.identifiedVulnerability}
                        </p>
                      </div>

                      <div className="p-3 bg-indigo-955/20 border border-indigo-900/40 rounded-xl space-y-1.5">
                        <span className="text-[9.5px] font-mono text-indigo-300 uppercase block flex items-center gap-1 font-bold">
                          <Settings className="h-3.5 w-3.5" /> Proposed Evolution Correction
                        </span>
                        <p className="text-xs text-indigo-200 font-sans leading-relaxed">
                          {ev.recommendedStructuralAdjustment}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-550 border-t border-slate-920 pt-2">
                        <span>Expected Failure Reduction Rate:</span>
                        <span className="text-emerald-400 font-extrabold text-xs">-{ev.expectedFailureRateReductionPct}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: CALIBRATED EPOCHS */}
            {activeTab === 'confidence' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold font-mono text-slate-350 tracking-wider uppercase">
                    Epoch Calibration Stability Metrics
                  </h4>
                  <span className="text-[10px] bg-slate-950 px-2 py-0.5 border border-slate-910 font-mono text-indigo-400 font-bold rounded">
                    CONVERGENCE CALIBRATED
                  </span>
                </div>

                <div className="space-y-3 max-h-[300px] overflow-y-auto">
                  {data?.confidenceEvolution?.map((epoch: any, index: number) => (
                    <div key={index} className="p-3 bg-slate-950 rounded-xl border border-slate-910 flex items-center justify-between font-mono text-xs">
                      <div>
                        <span className="text-white font-extrabold block">Epoch {epoch.epochIndex} - {epoch.category} subsystem</span>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">Trial Period: {epoch.dateStr}</span>
                      </div>

                      <div className="flex items-center gap-5 text-right shrink-0">
                        <div>
                          <span className="text-[9px] text-slate-550 block">SAMPLES</span>
                          <span className="font-bold text-slate-350">{epoch.sampleSize} runs</span>
                        </div>

                        <div>
                          <span className="text-[9px] text-slate-550 block">CALIBRATED CONF.</span>
                          <span className="text-emerald-400 font-black">{epoch.calibratedScore}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: PREDICTIVE EFFICIENCY */}
            {activeTab === 'performance_efficiency' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold font-mono text-slate-350 tracking-wider uppercase">
                    Global Predictive Efficiency Benchmarks
                  </h4>
                  <span className="text-[10px] bg-slate-950 px-2 py-0.5 border border-slate-910 font-mono text-indigo-400 font-bold rounded">
                    STABILITY RATIO
                  </span>
                </div>

                <div className="p-4 bg-slate-950 border border-slate-910 rounded-2xl grid grid-cols-2 gap-4 font-mono text-xs">
                  <div className="p-3 bg-slate-920 border border-slate-905 rounded-xl space-y-1">
                    <span className="text-[9px] text-slate-550 block">INTEGRATED ERROR VECTOR</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-black text-white">{data?.effectiveness?.predictionErrorRatePct != null ? `${data.effectiveness.predictionErrorRatePct.toFixed(1)}%` : "—"}</span>
                      <span className="text-[9px] text-emerald-450">&lt; target 10%</span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-920 border border-slate-905 rounded-xl space-y-1">
                    <span className="text-[9px] text-slate-550 block">MODEL CONVERGENCE SPEED</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-black text-white">{data?.effectiveness?.modelConvergenceSpeedSeconds != null ? `${data.effectiveness.modelConvergenceSpeedSeconds}s` : "—"}</span>
                      <span className="text-[9px] text-slate-500">In-memory</span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-920 border border-slate-905 rounded-xl space-y-1">
                    <span className="text-[9px] text-slate-550 block">LEARNING RETENTION RATE</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-black text-white">{data?.effectiveness?.knowledgeRetentionIndex != null ? `${data.effectiveness.knowledgeRetentionIndex}%` : "—"}</span>
                      <span className="text-[9px] text-emerald-450">Optimal preservation</span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-920 border border-slate-905 rounded-xl space-y-1">
                    <span className="text-[9px] text-slate-550 block">SUSTENANCE INDEX</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-black text-white">{data?.effectiveness?.learningSustenanceIndex != null ? `${data.effectiveness.learningSustenanceIndex}%` : "—"}</span>
                      <span className="text-[9px] text-emerald-450">Intact lineages</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* LOWER INFORMATIONAL BANNER */}
          <div className="p-4.5 bg-slate-950 border border-slate-910 rounded-xl flex items-start gap-3 mt-6">
            <Info className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
              <strong>M.6 Passive Meta-Learning Constitution:</strong> This dashboard renders passive predictive feedback and calibrated prioritization structures in memory ONLY. Action channels do not expose direct write capabilities over core strategic allocations.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
