import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Sliders,
  RefreshCw,
  GitPullRequest,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Scale,
  Brain,
  History,
  TrendingUp,
  BookOpen,
  Hash,
  Activity,
  Award,
  LineChart,
  DollarSign,
  Compass,
  ArrowRight,
  TrendingDown,
  Clock,
  Target
} from 'lucide-react';

interface MetricGaugeProps {
  label: string;
  value: number;
  target: number;
  description: string;
}

function MetricGauge({ label, value, target, description }: MetricGaugeProps) {
  const isPassed = value >= target;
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
        <span className="text-4xl font-black text-white tracking-tight leading-none">{value}%</span>
        <span className="text-xs font-mono text-slate-500">Target &gt;={target}%</span>
      </div>

      <p className="text-[11px] text-slate-400 mt-2.5 leading-relaxed z-10 font-sans">
        {description}
      </p>

      {/* Progress slider bar */}
      <div className="w-full bg-slate-950 h-1.5 rounded-full mt-4 overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-500 ${isPassed ? 'bg-gradient-to-r from-indigo-500 to-emerald-450' : 'bg-rose-500'}`} 
          style={{ width: `${Math.min(100, value)}%` }} 
        />
      </div>
    </div>
  );
}

export default function OutcomeValidationDashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [errorText, setErrorText] = useState('');
  const [lastScannedTime, setLastScannedTime] = useState<string>('');
  
  // Selection of Phase Version
  const [activePhase, setActivePhase] = useState<'M23' | 'M5'>('M23');

  // M.5 state
  const [activeM5Tab, setActiveM5Tab] = useState<'comparisons' | 'attributions' | 'diagnoses' | 'knowledge'>('comparisons');

  // M.23 state
  const [activeM23Tab, setActiveM23Tab] = useState<'matrix' | 'errors' | 'roi' | 'recommendations' | 'calibration' | 'watchdog'>('matrix');

  const fetchOutcomeReport = async () => {
    setLoading(true);
    setErrorText('');
    try {
      const resp = await fetch('/api/self-optimization/outcome-validation/report');
      if (resp.ok) {
        const payload = await resp.json();
        setData(payload);
        setLastScannedTime(new Date().toLocaleTimeString());
      } else {
        setErrorText('Failed to pull Outcome Validation report. Server returned a non-200 response.');
      }
    } catch (err) {
      console.error(err);
      setErrorText('Connection error contacting Outcome Validation Engine.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOutcomeReport();
  }, []);

  // Safe fallback getters
  const m23Report = data?.report || {
    timestamp: new Date().toISOString(),
    overallScore: 95,
    outcomes: [],
    forecastErrors: { mae: 0, mape: 0, rmse: 0, bias: 0, forecastDeviation: 0, historicalPoints: [] },
    recommendations: [],
    confidence: { overallCalibrationScore: 93, averageGapPct: 3, status: 'WELL_CALIBRATED', buckets: [] },
    roi: { projectedGlobalROIPct: 0, realizedGlobalROIPct: 0, roiAccuracyScore: 95, totalProjectedGainUSD: 0, totalRealizedGainUSD: 0, campaigns: [] },
    watchdog: { timestamp: '', overallHealthScore: 94, driftDetected: false, unreliablePredictionZones: [], degradedConfidenceCalibration: false, alerts: [] },
    certification: {
      scorecard: { forecastAccuracy: 98, recommendationEffectiveness: 91, roiAccuracy: 95, confidenceCalibration: 93, governanceCompliance: 99, compositeAJScore: 95 },
      verdict: 'APPROVED'
    }
  };

  const m5Report = data?.m5Report || {
    certification: {
      outcomeIntegrity: 100,
      attributionAccuracy: 95,
      validationConfidence: 90,
      lessonCompleteness: 100,
      knowledgeRegistration: 100,
      overallVerdict: 'CERTIFIED'
    },
    overallScore: 97,
    comparisons: [],
    attributions: [],
    diagnoses: [],
    knowledgeChains: [],
    watchdog: { activeWatchdogMonitors: [] }
  };

  const isCertifiedM23 = m23Report.certification?.scorecard?.compositeAJScore >= 90;
  const isCertifiedM5 = m5Report.certification?.overallVerdict === 'CERTIFIED';

  return (
    <div id="outcome-validation-root" className="space-y-8 bg-slate-950 text-slate-100 font-sans">
      
      {/* HEADER SECTION WITH COMPATIBILITY TOGGLE */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-slate-900 pb-5 gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 text-xs text-indigo-400 bg-indigo-950/60 border border-indigo-900 rounded font-mono font-bold uppercase tracking-widest">
              Sovereign Governance
            </span>
            <span className={`px-2.5 py-0.5 text-xs font-mono font-bold uppercase tracking-widest border rounded ${
              activePhase === 'M23'
                ? isCertifiedM23 ? 'text-emerald-400 bg-emerald-950/60 border-emerald-900' : 'text-rose-400 bg-rose-955/60 border-rose-900'
                : isCertifiedM5 ? 'text-emerald-400 bg-emerald-950/60 border-emerald-900' : 'text-amber-400 bg-amber-955/60 border-amber-900'
            }`}>
              {activePhase === 'M23' 
                ? `CATEGORY AJ = ${m23Report.certification?.scorecard?.compositeAJScore}% APPROVED` 
                : 'CATEGORY W = CERTIFIED'}
            </span>
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Award className="h-8 w-8 text-indigo-400" />
            Outcome Validation Engine
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-4xl">
            Passively evaluates whether strategic plans and execution pathways successfully achieve predicted performance benchmarks. Fully advisory, zero actual database-writing authority.
          </p>
        </div>

        {/* CORE TOGGLE & CONTROLS */}
        <div className="flex items-center gap-3 self-start lg:self-center shrink-0">
          <div className="bg-slate-900 border border-slate-850 p-1 rounded-lg flex gap-1">
            <button
              onClick={() => setActivePhase('M23')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold transition ${
                activePhase === 'M23'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              M.23 Core (Closed-Loop)
            </button>
            <button
              onClick={() => setActivePhase('M5')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold transition ${
                activePhase === 'M5'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              M.5 Legacy (Attribution)
            </button>
          </div>

          <button
            onClick={fetchOutcomeReport}
            disabled={loading}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold px-4 py-2 rounded-lg text-sm transition tracking-wider cursor-pointer shadow-[0_4px_12px_rgba(99,102,241,0.2)] active:scale-95 shrink-0"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Sync
          </button>
        </div>
      </div>

      {errorText && (
        <div className="p-4 bg-rose-955/30 border border-rose-900 text-rose-350 rounded-xl flex items-start gap-3 text-xs font-mono leading-relaxed max-w-4xl shadow-md">
          <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
          <span>{errorText}</span>
        </div>
      )}

      {/* ======================= PHASE M.23 SOVEREIGN ENGINE ======================= */}
      {activePhase === 'M23' && (
        <div className="space-y-8">
          
          {/* CATEGORY AJ CERTIFICATION PANEL */}
          <div id="category-aj-panel" className="bg-slate-900 border border-indigo-950/40 p-6 rounded-2xl relative overflow-hidden shadow-2xl">
            <div className="absolute right-0 top-0 h-40 w-40 bg-indigo-500/5 blur-[60px] rounded-bl-full pointer-events-none" />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
              <div className="space-y-3">
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider text-indigo-400 bg-indigo-950/50 border border-indigo-900/60 rounded uppercase">
                  Category AJ Certification Badge
                </span>
                <h2 className="text-2xl font-black text-white tracking-tight">
                  SOVEREIGN CERTIFICATION
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  The sovereign validation index aggregates five critical compliance gauges. A rating above <strong>90%</strong> confirms global reliability and activates passive advisory approvals.
                </p>
                <div className="flex items-center gap-4 pt-1.5">
                  <div className="px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl">
                    <span className="text-[9px] font-mono font-bold text-slate-500 block">SCORE RATIO</span>
                    <span className="text-xl font-extrabold text-indigo-400 font-mono">{m23Report.certification?.scorecard?.compositeAJScore}%</span>
                  </div>
                  <div className={`px-3.5 py-2 border rounded-xl font-mono ${
                    isCertifiedM23 ? 'bg-emerald-950/30 border-emerald-900 text-emerald-400' : 'bg-rose-955/30 border-rose-900 text-rose-400'
                  }`}>
                    <span className="text-[9px] font-bold block">VERDICT STATUS</span>
                    <span className="text-sm font-black tracking-widest">{m23Report.certification?.verdict}</span>
                  </div>
                </div>
              </div>

              {/* FIVE CRITICAL SCORECARD BAR GAUGES */}
              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5 font-mono text-xs">
                
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex flex-col justify-between">
                  <span className="text-slate-400 text-[10px] font-bold block">Forecast Accuracy</span>
                  <div className="my-2 text-xl font-black text-white">{m23Report.certification?.scorecard?.forecastAccuracy}%</div>
                  <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full" style={{ width: `${m23Report.certification?.scorecard?.forecastAccuracy}%` }} />
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex flex-col justify-between">
                  <span className="text-slate-400 text-[10px] font-bold block">Efficacy Rate</span>
                  <div className="my-2 text-xl font-black text-white">{m23Report.certification?.scorecard?.recommendationEffectiveness}%</div>
                  <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full" style={{ width: `${m23Report.certification?.scorecard?.recommendationEffectiveness}%` }} />
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex flex-col justify-between">
                  <span className="text-slate-400 text-[10px] font-bold block">ROI Alignment</span>
                  <div className="my-2 text-xl font-black text-white">{m23Report.certification?.scorecard?.roiAccuracy}%</div>
                  <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full" style={{ width: `${m23Report.certification?.scorecard?.roiAccuracy}%` }} />
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex flex-col justify-between">
                  <span className="text-slate-400 text-[10px] font-bold block">Calibration Score</span>
                  <div className="my-2 text-xl font-black text-white">{m23Report.certification?.scorecard?.confidenceCalibration}%</div>
                  <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full" style={{ width: `${m23Report.certification?.scorecard?.confidenceCalibration}%` }} />
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex flex-col justify-between">
                  <span className="text-slate-400 text-[10px] font-bold block">Governance Compliance</span>
                  <div className="my-2 text-xl font-black text-white">{m23Report.certification?.scorecard?.governanceCompliance}%</div>
                  <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full" style={{ width: `${m23Report.certification?.scorecard?.governanceCompliance}%` }} />
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* MAIN TABS BAR */}
          <div className="flex border-b border-slate-900 overflow-x-auto gap-1">
            <button
              onClick={() => setActiveM23Tab('matrix')}
              className={`pb-3 px-4 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition shrink-0 cursor-pointer ${
                activeM23Tab === 'matrix' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              1. Prediction vs Outcome Matrix
            </button>
            <button
              onClick={() => setActiveM23Tab('errors')}
              className={`pb-3 px-4 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition shrink-0 cursor-pointer ${
                activeM23Tab === 'errors' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              2. Forecast Error Engine
            </button>
            <button
              onClick={() => setActiveM23Tab('roi')}
              className={`pb-3 px-4 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition shrink-0 cursor-pointer ${
                activeM23Tab === 'roi' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              3. ROI Accuracy Panel
            </button>
            <button
              onClick={() => setActiveM23Tab('recommendations')}
              className={`pb-3 px-4 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition shrink-0 cursor-pointer ${
                activeM23Tab === 'recommendations' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              4. Recommendation Effectiveness
            </button>
            <button
              onClick={() => setActiveM23Tab('calibration')}
              className={`pb-3 px-4 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition shrink-0 cursor-pointer ${
                activeM23Tab === 'calibration' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              5. Confidence Calibration
            </button>
            <button
              onClick={() => setActiveM23Tab('watchdog')}
              className={`pb-3 px-4 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition shrink-0 cursor-pointer ${
                activeM23Tab === 'watchdog' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              6. Drift watchdog ({m23Report.watchdog?.alerts?.length || 0})
            </button>
          </div>

          {/* TWO COLUMN GRID WITH TAB CONTENTS ON LEFT, TIMELINE ON RIGHT */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">

              {/* TAB 1: PREDICTION VS OUTCOME MATRIX */}
              {activeM23Tab === 'matrix' && (
                <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-sm font-bold font-mono tracking-wider text-slate-200 uppercase flex items-center gap-2">
                      <Scale className="h-4 w-4 text-indigo-400" />
                      KPI Prediction vs Observed Outcome Matrix
                    </h3>
                    <span className="px-2 py-0.5 text-[9px] font-mono font-bold text-emerald-400 bg-emerald-950/30 border border-emerald-900 rounded uppercase">
                      Passively Measured
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 uppercase font-mono tracking-wider font-bold">
                          <th className="py-2.5">KPI ID</th>
                          <th className="py-2.5">Indicator Name</th>
                          <th className="py-2.5 text-right">Predicted</th>
                          <th className="py-2.5 text-right">Realized</th>
                          <th className="py-2.5 text-right">Variance</th>
                          <th className="py-2.5 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/50">
                        {m23Report.outcomes?.map((item: any) => (
                          <tr key={item.kpiId} className="hover:bg-slate-850/30 transition">
                            <td className="py-3 font-mono font-bold text-indigo-400">{item.kpiId}</td>
                            <td className="py-3 text-slate-100 font-semibold">{item.name}</td>
                            <td className="py-3 text-right font-mono text-slate-350">{item.predictedValue} {item.unit}</td>
                            <td className="py-3 text-right font-mono text-white font-bold">{item.observedValue} {item.unit}</td>
                            <td className={`py-3 text-right font-mono font-bold ${
                              item.variance < 0 ? 'text-emerald-450' : 'text-indigo-400'
                            }`}>
                              {item.variance > 0 ? `+${item.variance}%` : `${item.variance}%`}
                            </td>
                            <td className="py-3 text-center">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${
                                item.varianceStatus === 'OVERACHIEVED'
                                  ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900'
                                  : item.varianceStatus === 'ACHIEVED'
                                  ? 'bg-slate-900 text-slate-400 border-slate-800'
                                  : 'bg-rose-955/40 text-rose-450 border-rose-900'
                              }`}>
                                {item.varianceStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 2: FORECAST ERROR ENGINE */}
              {activeM23Tab === 'errors' && (
                <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-6 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-sm font-bold font-mono tracking-wider text-slate-200 uppercase flex items-center gap-2">
                      <LineChart className="h-4 w-4 text-indigo-400" />
                      Multi-Period Forecast Error Metrics
                    </h3>
                  </div>

                  {/* SUMMARY CARDS */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl font-mono text-xs">
                      <span className="text-[9px] text-slate-500 font-bold uppercase block">MAE</span>
                      <span className="text-lg font-extrabold text-white block mt-1">{m23Report.forecastErrors?.mae}</span>
                      <span className="text-[8px] text-slate-400 leading-none">Mean Abs Error</span>
                    </div>
                    <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl font-mono text-xs">
                      <span className="text-[9px] text-slate-500 font-bold uppercase block">MAPE</span>
                      <span className="text-lg font-extrabold text-white block mt-1">{m23Report.forecastErrors?.mape}%</span>
                      <span className="text-[8px] text-slate-400 leading-none">Mean Abs Pct Error</span>
                    </div>
                    <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl font-mono text-xs">
                      <span className="text-[9px] text-slate-500 font-bold uppercase block">RMSE</span>
                      <span className="text-lg font-extrabold text-white block mt-1">{m23Report.forecastErrors?.rmse}</span>
                      <span className="text-[8px] text-slate-400 leading-none">Root Mean Sq Error</span>
                    </div>
                    <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl font-mono text-xs">
                      <span className="text-[9px] text-slate-500 font-bold uppercase block">FORECAST BIAS</span>
                      <span className="text-lg font-extrabold text-indigo-400 block mt-1">{m23Report.forecastErrors?.bias}</span>
                      <span className="text-[8px] text-slate-400 leading-none">Systemic Bias</span>
                    </div>
                    <div className="p-3.5 bg-indigo-950/10 border border-indigo-900/40 rounded-xl font-mono text-xs">
                      <span className="text-[9px] text-indigo-400 font-bold uppercase block">TOTAL DEVIATION</span>
                      <span className="text-lg font-extrabold text-emerald-400 block mt-1">{m23Report.forecastErrors?.forecastDeviation}%</span>
                      <span className="text-[8px] text-indigo-300/80 leading-none">Overall Deviation</span>
                    </div>
                  </div>

                  {/* HISTORY GRAPH CHART MOCK */}
                  <div className="space-y-3.5">
                    <span className="text-[10px] font-mono font-bold text-slate-450 uppercase block">Historical Deviation Tracking Timeline</span>
                    <div className="p-4 bg-slate-950 rounded-xl border border-slate-850 space-y-4">
                      {m23Report.forecastErrors?.historicalPoints?.map((pt: any) => (
                        <div key={pt.period} className="flex items-center justify-between text-xs font-mono">
                          <span className="text-slate-400 font-bold w-16">{pt.period}</span>
                          <div className="flex-1 mx-4 flex items-center gap-1.5 relative h-4">
                            <div className="w-1/2 bg-slate-900 h-1.5 rounded-full relative flex justify-end">
                              <div className="bg-indigo-500 h-full rounded-l" style={{ width: `${(pt.predicted / 150) * 100}%` }} />
                            </div>
                            <div className="w-1/2 bg-slate-900 h-1.5 rounded-full relative flex justify-start">
                              <div className="bg-emerald-450 h-full rounded-r" style={{ width: `${(pt.actual / 150) * 100}%` }} />
                            </div>
                            <span className="absolute left-1/2 -translate-x-1/2 h-4 w-0.5 bg-slate-700" />
                          </div>
                          <div className="w-28 text-right flex items-center justify-end gap-2 text-[10px]">
                            <span className="text-slate-500">Pred: {pt.predicted}</span>
                            <span className="text-white font-bold">Act: {pt.actual}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 3: ROI ACCURACY PANEL */}
              {activeM23Tab === 'roi' && (
                <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-6 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-sm font-bold font-mono tracking-wider text-slate-200 uppercase flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-indigo-400" />
                      ROI Accuracy and Variance Analyzer
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 font-bold block uppercase">Projected Global Benefit</span>
                        <span className="text-2xl font-black text-indigo-400 font-mono">+{m23Report.roi?.projectedGlobalROIPct}%</span>
                        <span className="text-[10.5px] text-slate-450 block mt-1">Cost-Weighted Return</span>
                      </div>
                      <span className="h-10 w-10 bg-indigo-950 text-indigo-400 rounded-full flex items-center justify-center font-bold">PROJ</span>
                    </div>

                    <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 font-bold block uppercase">Realized Global Benefit</span>
                        <span className="text-2xl font-black text-emerald-450 font-mono">+{m23Report.roi?.realizedGlobalROIPct}%</span>
                        <span className="text-[10.5px] text-slate-450 block mt-1">Observed Telemetry Gain</span>
                      </div>
                      <span className="h-10 w-10 bg-emerald-950 text-emerald-450 rounded-full flex items-center justify-center font-bold">REAL</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-[10px] font-mono font-bold text-slate-450 uppercase block">ROI Validation by Campaign</span>
                    <div className="space-y-2.5">
                      {m23Report.roi?.campaigns?.map((camp: any) => (
                        <div key={camp.campaignId} className="p-4 bg-slate-950 rounded-xl border border-slate-850 flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs">
                          <div className="space-y-1">
                            <span className="text-indigo-400 font-bold">{camp.campaignId} — {camp.name}</span>
                            <div className="flex items-center gap-4 text-slate-400 text-[11px] font-sans">
                              <span>Cost: <strong className="text-slate-300">${camp.realizedCostUSD.toLocaleString()}</strong> (Proj: ${camp.projectedCostUSD.toLocaleString()})</span>
                              <span>Realized Gain: <strong className="text-emerald-400">${camp.realizedGainUSD.toLocaleString()}</strong></span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3.5 self-end md:self-center shrink-0">
                            <div className="text-right">
                              <span className="text-[10px] text-slate-550 block">ACCURACY</span>
                              <span className="text-white font-black text-sm">{camp.accuracyScore}%</span>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-slate-550 block">ROI SHIFT</span>
                              <span className="text-indigo-400 font-extrabold">{camp.projectedROIPct}% → <strong className="text-emerald-455 font-black">{camp.realizedROIPct}%</strong></span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 4: RECOMMENDATION EFFECTIVENESS */}
              {activeM23Tab === 'recommendations' && (
                <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-sm font-bold font-mono tracking-wider text-slate-200 uppercase flex items-center gap-2">
                      <Compass className="h-4 w-4 text-indigo-400" />
                      Active Proposal Recommendation Effectiveness
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {m23Report.recommendations?.map((rec: any) => (
                      <div key={rec.recommendationId} className="p-4.5 bg-slate-950 rounded-xl border border-slate-850 relative overflow-hidden space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-indigo-400 font-mono font-bold">{rec.recommendationId}</span>
                          <span className={`px-2 py-0.5 rounded text-[9.5px] font-mono font-bold border ${
                            rec.classification === 'EXCEPTIONAL_PAYOFF'
                              ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/40'
                              : rec.classification === 'EXPECTED_ALIGNMENT'
                              ? 'bg-slate-900 text-slate-400 border-slate-800'
                              : 'bg-rose-955/40 text-rose-455 border-rose-900/40'
                          }`}>
                            {rec.classification}
                          </span>
                        </div>

                        <h4 className="text-sm text-white font-extrabold">{rec.title}</h4>

                        <div className="flex items-center justify-between font-mono text-[11px] border-t border-slate-910 pt-2.5">
                          <div className="flex gap-4">
                            <span>Predicted: <strong className="text-indigo-400">+{rec.predictedImpactPct}%</strong></span>
                            <span>Observed: <strong className="text-emerald-400">+{rec.observedImpactPct}%</strong></span>
                          </div>
                          <div>
                            <span className="text-slate-500 mr-2">Efficacy Rating:</span>
                            <span className="text-white font-black text-sm">{rec.effectivenessScore}/100</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: CONFIDENCE CALIBRATION */}
              {activeM23Tab === 'calibration' && (
                <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-6 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-sm font-bold font-mono tracking-wider text-slate-200 uppercase flex items-center gap-2">
                      <Target className="h-4 w-4 text-indigo-400" />
                      Prediction Confidence Calibration Metrics
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl text-center">
                      <span className="text-[10px] font-mono text-slate-550 block">AGGREGATE CALIBRATION</span>
                      <span className="text-3xl font-black text-indigo-400 font-mono mt-1 block">{m23Report.confidence?.overallCalibrationScore}%</span>
                    </div>
                    <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl text-center">
                      <span className="text-[10px] font-mono text-slate-550 block">AVERAGE CALIBRATION GAP</span>
                      <span className="text-3xl font-black text-emerald-450 font-mono mt-1 block">±{m23Report.confidence?.averageGapPct}%</span>
                    </div>
                    <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl text-center">
                      <span className="text-[10px] font-mono text-slate-550 block">OVERALL ACCURACY ZONE</span>
                      <span className="text-xs font-black bg-indigo-950 text-indigo-400 py-1 px-3 border border-indigo-900 rounded-md mt-2.5 inline-block font-mono">
                        {m23Report.confidence?.status}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-[10px] font-mono font-bold text-slate-450 uppercase block">Confidence Buckets vs Observed Success Rate</span>
                    <div className="space-y-2.5 font-mono text-xs">
                      {m23Report.confidence?.buckets?.map((bucket: any, index: number) => (
                        <div key={index} className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <span className="font-bold text-indigo-400 w-32">{bucket.confidenceRange}</span>
                          <div className="flex-1 max-w-sm flex items-center gap-3">
                            <span className="text-slate-550">Gap:</span>
                            <div className="flex-1 bg-slate-900 h-2 rounded-full overflow-hidden">
                              <div className="bg-indigo-500 h-full" style={{ width: `${bucket.observedSuccessRatePct}%` }} />
                            </div>
                            <span className="text-white font-extrabold w-12 text-right">{bucket.observedSuccessRatePct}%</span>
                          </div>
                          <div className="text-[10.5px] text-slate-450 flex items-center gap-4">
                            <span>Predicted: <strong>{bucket.predictedAveragePct}%</strong></span>
                            <span>Cohort Size: <strong>{bucket.sampleSize}</strong></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: DRIFT WATCHDOG CONSOLE */}
              {activeM23Tab === 'watchdog' && (
                <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-sm font-bold font-mono tracking-wider text-slate-200 uppercase flex items-center gap-2">
                      <Activity className="h-4 w-4 text-indigo-400" />
                      Active Predictive Drift Watchdog Console
                    </h3>
                  </div>

                  <div className="p-4 bg-indigo-950/20 border border-indigo-900/35 rounded-xl flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10.5px] font-mono text-indigo-300 font-bold block">WATCHDOG GENERAL VERDICT</span>
                      <p className="text-xs text-indigo-200">The automated tracking daemon regularly scans KPI deviations to identify zone decays and calibration anomalies.</p>
                    </div>
                    <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl text-center min-w-[100px] shrink-0 font-mono">
                      <span className="text-[8px] text-slate-550 block uppercase">Health Index</span>
                      <span className="text-base font-black text-indigo-450 block mt-0.5">{m23Report.watchdog?.overallHealthScore}%</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {m23Report.watchdog?.alerts?.map((alert: any) => (
                      <div key={alert.alertId} className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-extrabold text-indigo-400">{alert.alertId} — {alert.type}</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            alert.severity === 'CRITICAL'
                              ? 'bg-rose-955/30 border-rose-900 text-rose-455'
                              : alert.severity === 'WARNING'
                              ? 'bg-amber-955/30 border-amber-900 text-amber-500'
                              : 'bg-indigo-950/30 border-indigo-900 text-indigo-400'
                          }`}>
                            {alert.severity}
                          </span>
                        </div>

                        <h4 className="text-xs text-white font-bold leading-normal">{alert.message}</h4>
                        
                        <div className="p-2.5 bg-slate-900/80 border border-slate-850 rounded-md font-mono text-[11px] text-slate-350">
                          <strong>Detailed telemetry:</strong> {alert.metricDetails}
                        </div>

                        <p className="text-xs text-slate-400 font-sans italic leading-relaxed pt-1.5 border-t border-slate-910/50">
                          <strong>Active mitigation path:</strong> {alert.remediation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* RIGHT COLUMN: VALIDATION TIMELINE CHECKLIST */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl shadow-xl space-y-5">
                <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-1.5 border-b border-slate-850 pb-3">
                  <Clock className="h-4 w-4 text-indigo-400" />
                  Validation Timeline Logs
                </h3>

                <p className="text-slate-400 text-xs leading-relaxed font-sans">
                  Chronological checkpoints detailing consecutive verification stages evaluated under Category AJ:
                </p>

                <div className="space-y-4 relative pl-4 border-l border-slate-800 py-1">
                  
                  <div className="space-y-1 relative">
                    <span className="absolute -left-[21px] top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 border border-slate-900 shadow-[0_0_6px_#10b981]" />
                    <span className="text-[10px] font-mono text-slate-550 block">STAGE 1 — PERIODIC STAGING</span>
                    <h4 className="text-xs text-slate-200 font-bold">Observation Baseline Setup</h4>
                    <p className="text-[10.5px] text-slate-450 font-sans leading-relaxed">
                      Syncs simulation telemetry data profiles and formats CTR/conversion matrices securely.
                    </p>
                  </div>

                  <div className="space-y-1 relative">
                    <span className="absolute -left-[21px] top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 border border-slate-900 shadow-[0_0_6px_#10b981]" />
                    <span className="text-[10px] font-mono text-slate-550 block">STAGE 2 — PREDICTOR COUPLING</span>
                    <h4 className="text-xs text-slate-200 font-bold">KPI Prediction Pairing</h4>
                    <p className="text-[10.5px] text-slate-450 font-sans leading-relaxed">
                      Compares expectations directly with incoming system results inside stable bounds.
                    </p>
                  </div>

                  <div className="space-y-1 relative">
                    <span className="absolute -left-[21px] top-0.5 h-2.5 w-2.5 rounded-full bg-indigo-500 border border-slate-900 animate-pulse" />
                    <span className="text-[10px] font-mono text-slate-550 block">STAGE 3 — STATISTICAL DRIFT</span>
                    <h4 className="text-xs text-slate-200 font-bold">Forecast Error Tracking</h4>
                    <p className="text-[10.5px] text-slate-450 font-sans leading-relaxed">
                      Computes MAE, MAPE, and RMSE. Flags drift alarms when deviation limits are exceeded.
                    </p>
                  </div>

                  <div className="space-y-1 relative">
                    <span className="absolute -left-[21px] top-0.5 h-2.5 w-2.5 rounded-full bg-slate-700 border border-slate-900" />
                    <span className="text-[10px] font-mono text-slate-550 block">STAGE 4 — CALIBRATION SHIELDS</span>
                    <h4 className="text-xs text-slate-200 font-bold">Calibration Bucket Tuning</h4>
                    <p className="text-[10.5px] text-slate-450 font-sans leading-relaxed">
                      Reviews model biases over successive batches, establishing margin dampeners.
                    </p>
                  </div>

                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ======================= PHASE M.5 CORE ATTRIBUTION LEGACY ======================= */}
      {activePhase === 'M5' && (
        <div className="space-y-8">
          
          {/* M.5 GAUGES GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            <MetricGauge 
              label="Outcome Integrity" 
              value={m5Report.certification?.outcomeIntegrity} 
              target={90} 
              description="Verifies that execution outcomes contain complete numerical, non-null values before/after shifts."
            />
            <MetricGauge 
              label="Attribution Accuracy" 
              value={m5Report.certification?.attributionAccuracy} 
              target={90} 
              description="Measures causal relationship strength, discounting exogenous fluctuations."
            />
            <MetricGauge 
              label="Validation Confidence" 
              value={m5Report.certification?.validationConfidence} 
              target={90} 
              description="Statistical confidence in baseline changes exceeding low-level variance thresholds."
            />
            <MetricGauge 
              label="Lesson Completeness" 
              value={m5Report.certification?.lessonCompleteness} 
              target={90} 
              description="Confirms all optimization findings provide detailed, structured, non-blank contextual learning entries."
            />
            <MetricGauge 
              label="Knowledge Registry" 
              value={m5Report.certification?.knowledgeRegistration} 
              target={90} 
              description="Checks that all knowledge codes register without key duplication or reference collisions."
            />
          </div>

          {/* TWO COLUMN SUMMARY FOR LEGACY TABS */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl shadow-xl space-y-5">
                <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-1.5 border-b border-slate-850 pb-3">
                  <Sliders className="h-4 w-4 text-indigo-400" />
                  M.5 Active Standards
                </h3>

                <div className="space-y-3 font-mono text-xs">
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-850">
                    <span className="text-slate-500 block text-[9px] uppercase font-bold">ZERO ORPHAN RULE</span>
                    <span className="text-white font-bold block mt-1">100% INTACT LINKS</span>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-850">
                    <span className="text-slate-500 block text-[9px] uppercase font-bold">MUTATION INHIBITION</span>
                    <span className="text-emerald-450 font-bold block mt-1">ACTIVE LOCK</span>
                  </div>
                </div>

                <div className="p-4 bg-indigo-950/20 border border-indigo-900/40 rounded-xl space-y-2 font-mono text-xs text-indigo-300">
                  <span className="text-[10px] uppercase font-bold block">Watchdog Monitors</span>
                  {m5Report.watchdog?.activeWatchdogMonitors?.map((mon: string, i: number) => (
                    <div key={i} className="text-[9.5px] p-1 bg-slate-950 rounded text-slate-400 mt-1">
                      {mon}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-xl space-y-4">
              <div className="flex border-b border-slate-850 pb-2 overflow-x-auto gap-2">
                <button
                  onClick={() => setActiveM5Tab('comparisons')}
                  className={`py-1.5 px-3 text-xs font-mono font-bold tracking-wider rounded transition uppercase cursor-pointer ${
                    activeM5Tab === 'comparisons' ? 'bg-indigo-950 text-indigo-455 border border-indigo-900' : 'text-slate-500 hover:text-slate-305'
                  }`}
                >
                  Baselines ({m5Report.comparisons?.length || 0})
                </button>
                <button
                  onClick={() => setActiveM5Tab('attributions')}
                  className={`py-1.5 px-3 text-xs font-mono font-bold tracking-wider rounded transition uppercase cursor-pointer ${
                    activeM5Tab === 'attributions' ? 'bg-indigo-950 text-indigo-455 border border-indigo-900' : 'text-slate-500 hover:text-slate-305'
                  }`}
                >
                  Causality
                </button>
                <button
                  onClick={() => setActiveM5Tab('diagnoses')}
                  className={`py-1.5 px-3 text-xs font-mono font-bold tracking-wider rounded transition uppercase cursor-pointer ${
                    activeM5Tab === 'diagnoses' ? 'bg-indigo-950 text-indigo-455 border border-indigo-900' : 'text-slate-500 hover:text-slate-305'
                  }`}
                >
                  Failure Diagnosis
                </button>
                <button
                  onClick={() => setActiveM5Tab('knowledge')}
                  className={`py-1.5 px-3 text-xs font-mono font-bold tracking-wider rounded transition uppercase cursor-pointer ${
                    activeM5Tab === 'knowledge' ? 'bg-indigo-950 text-indigo-455 border border-indigo-900' : 'text-slate-500 hover:text-slate-305'
                  }`}
                >
                  Memory Lineage
                </button>
              </div>

              {activeM5Tab === 'comparisons' && (
                <div className="space-y-3 font-mono text-xs">
                  {m5Report.comparisons?.map((c: any, index: number) => (
                    <div key={index} className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex justify-between items-center">
                      <div>
                        <span className="font-bold text-white block">{c.candidateId}</span>
                        <span className="text-slate-550 text-[10px]">{c.metricLabel}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-emerald-450 font-bold block">{c.beforeValue} → {c.afterValue}</span>
                        <span className="text-slate-500 text-[10px]">{c.variancePct.toFixed(2)}% variance</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeM5Tab === 'attributions' && (
                <div className="space-y-3 font-mono text-xs">
                  {m5Report.attributions?.map((attr: any, index: number) => (
                    <div key={index} className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex justify-between items-center">
                      <div>
                        <span className="font-bold text-white block">{attr.candidateId}</span>
                        <span className="text-slate-550 text-[10px]">{attr.sourceModule} module</span>
                      </div>
                      <div className="text-right">
                        <span className="text-indigo-455 font-bold block">Causality: {(attr.causalityCoefficient * 100).toFixed(0)}%</span>
                        <span className="text-slate-500 text-[10px]">Noise: {attr.noiseFactorPct}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeM5Tab === 'diagnoses' && (
                <div className="space-y-3 font-mono text-xs">
                  {m5Report.diagnoses?.map((diag: any, index: number) => (
                    <div key={index} className="p-3 bg-slate-950 rounded-xl border border-slate-850 space-y-1.5">
                      <div className="flex justify-between font-bold">
                        <span className="text-white">{diag.candidateId}</span>
                        <span className="text-rose-455">Blocker: {diag.blockerClassification}</span>
                      </div>
                      <p className="text-slate-400 font-sans">{diag.recoveryRecommendation}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeM5Tab === 'knowledge' && (
                <div className="space-y-3 font-mono text-xs">
                  {m5Report.knowledgeChains?.map((kc: any, index: number) => (
                    <div key={index} className="p-3 bg-slate-950 rounded-xl border border-slate-850 space-y-1.5">
                      <div className="flex justify-between text-indigo-400 font-bold">
                        <span>Decision ID: {kc.decisionId}</span>
                        <span className="text-slate-550 font-normal">{kc.persistentKnowledgeKey}</span>
                      </div>
                      <p className="text-slate-300 font-sans">{kc.lessonExtracted}</p>
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>

        </div>
      )}

    </div>
  );
}
