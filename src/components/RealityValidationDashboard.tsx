import React, { useState, useEffect } from 'react';
import { dedupedFetch } from "../utils/api-stream";
import { 
  ShieldAlert, 
  HelpCircle, 
  RefreshCw, 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  TrendingUp as DriftIcon,
  CheckCircle, 
  AlertTriangle, 
  Settings, 
  Gauge, 
  Eye, 
  PieChart, 
  Zap,
  RotateCw,
  Sliders,
  Sparkles,
  Info,
  Clock,
  Check,
  Percent
} from 'lucide-react';

interface PredictionValidation {
  validationId: string;
  predictionId: string;
  timestamp: string;
  sourceModule: string;
  // null = pasangan prediksi vs aktual tidak tersedia untuk metrik ini.
  ctrError: number | null;
  retentionError: number | null;
  watchTimeError: number | null;
  subscriberError: number | null;
  viewsError: number | null;
  validationAccuracy: number | null;
  predictionReliability: number | null;
  penaltyApplied: boolean;
  rewardApplied: boolean;
}

interface CalibrationHistory {
  calibrationId: string;
  timestamp: string;
  targetLayer: string;
  modificationType: 'reward' | 'penalty';
  previousValue: number;
  newValue: number;
  reason: string;
}

interface DriftEvent {
  eventId: string;
  timestamp: string;
  driftType: string;
  driftSeverity: 'low' | 'medium' | 'high';
  driftTrend: 'upward' | 'downward' | 'fluctuating';
  driftVelocity: number;
  driftRisk: number;
  message: string;
}

interface RealityReport {
  auditId: string;
  timestamp: string;
  // null = belum ada validasi/data untuk menghitung skor ini.
  realityAccuracyScore: number | null;
  realityConfidenceScore: number | null;
  realityFreshnessScore: number | null;
  realityDriftScore: number | null;
  realityReliabilityScore: number | null;
  overallRealityIndex: number | null;
}

export default function RealityValidationDashboard() {
  const [report, setReport] = useState<RealityReport | null>(null);
  const [drifts, setDrifts] = useState<DriftEvent[]>([]);
  const [validations, setValidations] = useState<PredictionValidation[]>([]);
  const [calibrations, setCalibrations] = useState<CalibrationHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'validations' | 'calibrations' | 'drifts'>('validations');

  // Parameters for manual simulation
  const [simSource, setSimSource] = useState<'Learning Brain' | 'Channel Twin' | 'Counterfactual Simulator'>('Learning Brain');
  const [simCTR, setSimCTR] = useState(6.5);
  const [simRetention, setSimRetention] = useState(55);
  const [simWatchTime, setSimWatchTime] = useState(250);
  const [simSubs, setSimSubs] = useState(80);
  const [simViews, setSimViews] = useState(7500);
  const [simConfidence, setSimConfidence] = useState(88);

  const fetchRealityData = async () => {
    setIsLoading(true);
    setErrorText(null);
    try {
      const [repData, driftData, valData, calData] = await Promise.all([
        dedupedFetch('/api/reality/report'),
        dedupedFetch('/api/reality/drift'),
        dedupedFetch('/api/reality/validations'),
        dedupedFetch('/api/reality/calibrations')
      ]);

      if (repData && repData.report) setReport(repData.report);
      if (Array.isArray(driftData)) setDrifts(driftData);
      if (Array.isArray(valData)) setValidations(valData);
      if (Array.isArray(calData)) setCalibrations(calData);
    } catch (err: any) {
      setErrorText(err.message || "Failed retrieving closed loop actuals telemetry.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunRevalidation = async () => {
    setIsLoading(true);
    setErrorText(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/reality/run', { method: 'POST' });
      if (!res.ok) throw new Error("Recalibration loop aborted by engine safety boundaries.");
      
      const resData = await res.json();
      setReport(resData.report);
      setSuccessMsg("Closed loop validation completed successfully! Weights re-calibrated.");

      // Refresh ancillary collections lists
      const [driftRes, valRes, calRes] = await Promise.all([
        fetch('/api/reality/drift'),
        fetch('/api/reality/validations'),
        fetch('/api/reality/calibrations')
      ]);
      if (driftRes.ok) setDrifts(await driftRes.json());
      if (valRes.ok) setValidations(await valRes.json());
      if (calRes.ok) setCalibrations(await calRes.json());

      setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err: any) {
      setErrorText(err.message || "Failed running reality loop.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePostPrediction = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/reality/mock-prediction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: simSource,
          ctr: simCTR,
          retention: simRetention,
          watchTime: simWatchTime,
          subs: simSubs,
          views: simViews,
          confidence: simConfidence
        })
      });

      if (!res.ok) throw new Error("Failed compiling manual simulation prediction.");
      
      setSuccessMsg(`Registered predictive benchmark for [${simSource}]. Launching live validation audit!`);
      // Trigger full run to immediately back-apply metrics
      await handleRunRevalidation();
    } catch (err: any) {
      setErrorText(err.message || "Prediction registration failed.");
    }
  };

  useEffect(() => {
    fetchRealityData();
  }, []);

  // Compute worst error rates on the grid — hanya dari error yang terukur; null bila tak ada.
  const getAverageError = (v: PredictionValidation): number | null => {
    const measured = [v.ctrError, v.retentionError, v.watchTimeError, v.subscriberError, v.viewsError]
      .filter((e): e is number => e !== null);
    if (measured.length === 0) return null;
    return parseFloat((measured.reduce((a, b) => a + b, 0) / measured.length).toFixed(1));
  };

  return (
    <div className="space-y-6" id="reality-validation-dashboard-root">
      
      {/* HEADER BILLBOARD */}
      <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 relative overflow-hidden">
        <div className="absolute left-0 top-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none animate-pulse" />
        
        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 px-2.5 py-0.5 rounded text-[9px] font-mono uppercase font-bold tracking-widest">
              Closed Loop Autopilot
            </span>
            <span className="text-xs text-slate-500 font-mono">• Authoritative Truth Layer</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Reality Validation Engine</h2>
          <p className="text-slate-400 text-xs font-mono max-w-3xl leading-normal">
            Real-time validation matching system-generated predictions against verified live YouTube outcomes. Calibrates pattern weights, aligns Twin profiles, and locks Autonomy if drifting margins emerge.
          </p>
        </div>

        <div className="z-10 flex gap-2 w-full lg:w-auto">
          <button
            onClick={handleRunRevalidation}
            disabled={isLoading}
            className="w-full lg:w-auto bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-slate-950 font-black font-mono text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-500/10 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Actualize Outcomes & Calibrate</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-xl text-emerald-400 text-xs font-mono flex items-center gap-2 animate-pulse">
          <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorText && (
        <div className="bg-red-500/10 border border-red-500/20 p-3.5 rounded-xl text-red-400 text-xs font-mono flex items-center gap-2">
          <ShieldAlert className="w-4.5 h-4.5 shrink-0 text-red-400" />
          <span>{errorText}</span>
        </div>
      )}

      {report && (
        <>
          {/* TOP INDEX HEALTH CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* OVERALL INDEX */}
            <div className="bg-slate-900 border border-white/10 p-4.5 rounded-xl flex flex-col justify-between relative overflow-hidden">
              <div className="absolute right-2 top-2 text-indigo-500/10 font-mono text-4xl select-none font-black text-right">R_IDX</div>
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold text-slate-500 font-mono tracking-wider block">Unified Reality Index</span>
                <span className={`text-3xl font-black font-mono tracking-tight block ${report.overallRealityIndex !== null && report.overallRealityIndex >= 90 ? 'text-indigo-400' : 'text-amber-400'}`}>
                  {report.overallRealityIndex != null ? report.overallRealityIndex : "—"}<span className="text-xs text-slate-500 font-normal">/100</span>
                </span>
              </div>
              <div className="w-full bg-slate-950 h-1 rounded-full mt-3 overflow-hidden">
                <div
                  className={`h-full ${report.overallRealityIndex !== null && report.overallRealityIndex >= 90 ? 'bg-indigo-400' : 'bg-amber-400'}`}
                  style={{ width: `${report.overallRealityIndex ?? 0}%` }}
                />
              </div>
            </div>

            {/* PREDICTION ACCURACY */}
            <div className="bg-slate-900 border border-white/10 p-4.5 rounded-xl flex flex-col justify-between relative overflow-hidden">
              <div className="absolute right-2 top-2 text-emerald-500/10 font-mono text-4xl select-none font-black text-right">ACC_T</div>
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold text-slate-500 font-mono tracking-wider block">Prediction Accuracy</span>
                <span className="text-3xl font-black font-mono text-emerald-400 tracking-tight block">
                  {report.realityAccuracyScore != null ? report.realityAccuracyScore : "—"}<span className="text-xs text-slate-500 font-normal">%</span>
                </span>
              </div>
              <div className="w-full bg-slate-950 h-1 rounded-full mt-3 overflow-hidden">
                <div
                  className="h-full bg-emerald-500"
                  style={{ width: `${report.realityAccuracyScore ?? 0}%` }}
                />
              </div>
            </div>

            {/* FRESHNESS */}
            <div className="bg-slate-900 border border-white/10 p-4.5 rounded-xl flex flex-col justify-between relative overflow-hidden">
              <div className="absolute right-2 top-2 text-amber-500/10 font-mono text-4xl select-none font-black text-right">FRS_N</div>
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold text-slate-500 font-mono tracking-wider block">Telemetry Freshness</span>
                <span className="text-3xl font-black font-mono text-amber-400 tracking-tight block">
                  {report.realityFreshnessScore != null ? report.realityFreshnessScore : "—"}<span className="text-xs text-slate-500 font-normal">%</span>
                </span>
              </div>
              <div className="w-full bg-slate-950 h-1 rounded-full mt-3 overflow-hidden">
                <div
                  className="h-full bg-amber-400"
                  style={{ width: `${report.realityFreshnessScore ?? 0}%` }}
                />
              </div>
            </div>

            {/* MODEL VARIATION DRIFT */}
            <div className="bg-slate-900 border border-white/10 p-4.5 rounded-xl flex flex-col justify-between relative overflow-hidden">
              <div className="absolute right-2 top-2 text-indigo-500/10 font-mono text-4xl select-none font-black text-right">DFT_S</div>
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold text-slate-500 font-mono tracking-wider block">Model Drift Score</span>
                <span className="text-3xl font-black font-mono text-slate-100 tracking-tight block">
                  {report.realityDriftScore != null ? report.realityDriftScore : "—"}<span className="text-xs text-slate-500 font-normal">/100</span>
                </span>
              </div>
              <div className="w-full bg-slate-950 h-1 rounded-full mt-3 overflow-hidden">
                <div
                  className="h-full bg-indigo-500"
                  style={{ width: `${report.realityDriftScore ?? 0}%` }}
                />
              </div>
            </div>

          </div>

          {validations.length === 0 && (
            <div className="bg-slate-900 border border-white/10 p-4 rounded-xl text-center text-slate-400 text-xs font-mono">
              Belum ada data — belum ada prediksi yang tervalidasi terhadap outcome nyata. Daftarkan prediksi atau jalankan audit setelah channel tersinkron.
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            
            {/* MANAGE RECALIBRATION TAB SHEETS (7/12) */}
            <div className="lg:col-span-8 bg-slate-900/60 backdrop-blur-md border border-white/10 p-5 rounded-2xl flex flex-col space-y-4">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-3 gap-2">
                <span className="text-xs font-bold text-slate-100 font-mono uppercase flex items-center gap-1.5ClassName">
                  <Sliders className="w-4 h-4 text-indigo-400" />
                  Telemetry Collections Data
                </span>

                <div className="flex bg-slate-950 p-1 border border-white/5 rounded-lg text-[10px] font-mono">
                  <button
                    onClick={() => setActiveTab('validations')}
                    className={`px-3 py-1.5 rounded transition ${activeTab === 'validations' ? 'bg-indigo-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                  >
                    Prediction Validations ({validations.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('calibrations')}
                    className={`px-3 py-1.5 rounded transition ${activeTab === 'calibrations' ? 'bg-indigo-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                  >
                    Auto Calibrations ({calibrations.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('drifts')}
                    className={`px-3 py-1.5 rounded transition relative ${activeTab === 'drifts' ? 'bg-indigo-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                  >
                    Drift Real-Time Index ({drifts.length})
                    {drifts.some(d => d.driftSeverity === 'high') && (
                      <span className="h-2 w-2 rounded-full bg-red-500 absolute -top-0.5 -right-0.5 animate-ping" />
                    )}
                  </button>
                </div>
              </div>

              {/* VALIDATIONS LIST */}
              {activeTab === 'validations' && (
                <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                  {validations.length > 0 ? (
                    validations.map((v, i) => {
                      const avgErr = getAverageError(v);
                      return (
                        <div key={v.validationId} className="bg-slate-950/80 p-3.5 border border-white/5 rounded-xl space-y-2.5 font-mono text-[11px]">
                          <div className="flex justify-between items-start">
                            <div className="space-y-0.5">
                              <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-black max-w-max uppercase tracking-wider">{v.sourceModule}</span>
                              <span className="text-slate-500 block text-[9.5px] mt-1">ID: {v.predictionId}</span>
                            </div>
                            <div className="text-right">
                              <span className={`text-xs font-bold block ${v.validationAccuracy !== null && v.validationAccuracy >= 90 ? 'text-emerald-400' : 'text-amber-450'}`}>
                                Accuracy: {v.validationAccuracy != null ? `${v.validationAccuracy}%` : "—"}
                              </span>
                              <span className="text-[10px] text-slate-500">Avg Error: {avgErr != null ? `${avgErr}%` : "—"}</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-5 gap-2 bg-slate-900/60 p-2 rounded border border-white/5 text-center text-[10px]">
                            <div>
                              <span className="text-slate-500 block">CTR</span>
                              <strong className="text-slate-300">{v.ctrError != null ? `${v.ctrError}%` : "—"}</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block">RET</span>
                              <strong className="text-slate-300">{v.retentionError != null ? `${v.retentionError}%` : "—"}</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block">W_TIME</span>
                              <strong className="text-slate-300">{v.watchTimeError != null ? `${v.watchTimeError}%` : "—"}</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block">SUBS</span>
                              <strong className="text-slate-300">{v.subscriberError != null ? `${v.subscriberError}%` : "—"}</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block">VIEWS</span>
                              <strong className="text-slate-300">{v.viewsError != null ? `${v.viewsError}%` : "—"}</strong>
                            </div>
                          </div>

                          <div className="flex justify-between items-center text-[10px] text-slate-500 border-t border-white/5 pt-2">
                            <span>Reliability Index: <strong className="text-indigo-400">{v.predictionReliability != null ? `${v.predictionReliability}%` : "—"}</strong></span>
                            <div className="flex gap-2">
                              {v.rewardApplied && <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">✓ REWARDED PATTERN</span>}
                              {v.penaltyApplied && <span className="bg-red-500/15 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">✗ PENALIZED</span>}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-16 text-slate-500 border border-dashed border-white/5 rounded-xl font-mono text-xs italic">
                      No matching validated predictions logged yet. Run Recalibration.
                    </div>
                  )}
                </div>
              )}

              {/* CALIBRATIONS LIST */}
              {activeTab === 'calibrations' && (
                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                  {calibrations.length > 0 ? (
                    calibrations.map((c) => (
                      <div key={c.calibrationId} className="bg-slate-950 p-3 rounded-lg border border-white/5 font-mono text-[11px] flex justify-between items-center gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-slate-200 font-bold">{c.targetLayer}</span>
                            {c.modificationType === 'reward' ? (
                              <span className="text-[8px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 uppercase font-black">REWARD</span>
                            ) : (
                              <span className="text-[8px] px-1.5 py-0.5 rounded bg-red-500/15 text-red-400 border border-red-500/20 uppercase font-black">PENALTY</span>
                            )}
                          </div>
                          <p className="text-slate-400 text-[10.5px] leading-relaxed max-w-xl">{c.reason}</p>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="flex items-center gap-1.5 justify-end">
                            <span className="text-slate-500 line-through">{c.previousValue}</span>
                            <span className="text-slate-500">→</span>
                            <span className={c.modificationType === 'reward' ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>{c.newValue}</span>
                          </div>
                          <span className="text-[9px] text-slate-600 block mt-0.5">{new Date(c.timestamp).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-16 text-slate-500 border border-dashed border-white/5 rounded-xl font-mono text-xs italic">
                      No calibrator parameter logs logged yet.
                    </div>
                  )}
                </div>
              )}

              {/* DRIFTS LIST */}
              {activeTab === 'drifts' && (
                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                  {drifts.length > 0 ? (
                    drifts.map((d) => (
                      <div key={d.eventId} className="bg-slate-950 p-3 rounded-lg border border-white/5 font-mono text-[11px] flex justify-between items-center">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-slate-100 font-bold">{d.driftType}</span>
                            <span className={`text-[8px] px-2 py-0.5 rounded font-black uppercase ${
                              d.driftSeverity === 'high' 
                                ? 'bg-red-500/15 text-red-400 border border-red-500/25' 
                                : d.driftSeverity === 'medium'
                                ? 'bg-amber-500/15 text-amber-400 border border-amber-505/25'
                                : 'bg-slate-800 text-slate-350 border border-white/5'
                            }`}>
                              {d.driftSeverity}
                            </span>
                          </div>
                          <p className="text-slate-400 text-[10.5px] leading-normal">{d.message}</p>
                        </div>

                        <div className="text-right font-mono text-[10px]">
                          <span className="text-slate-500 block">Risk: <strong className={d.driftRisk > 40 ? 'text-red-400' : 'text-slate-300'}>{d.driftRisk}%</strong></span>
                          <span className="text-[9px] text-slate-600 block">Vel: {d.driftVelocity} pt</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-16 text-slate-500 border border-dashed border-white/5 rounded-xl font-mono text-xs italic">
                      Zero active model drift events tracked in telemetry index list.
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* PREDICTIVE BENCHMARK SIMULATOR SLIDERS (5/12) */}
            <div className="lg:col-span-4 bg-slate-900 border border-white/10 p-5 rounded-2xl flex flex-col justify-between">
              
              <form onSubmit={handlePostPrediction} className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-indigo-400 font-mono tracking-widest block">Model Predictor Simulator</span>
                  <p className="text-[11px] text-slate-500 font-mono leading-relaxed">
                    Broadcast a dry-run prediction schema to trigger real-time error computation, penalty, and reward feedback loop events.
                  </p>
                </div>

                <div className="space-y-3 border-t border-white/5 pt-3.5 font-mono text-xs">
                  
                  {/* SELECT LAYER SOURCE */}
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Predictive Module Layer</label>
                    <select
                      value={simSource}
                      onChange={(e: any) => setSimSource(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 px-2 py-1.5 rounded text-white text-xs outline-none"
                    >
                      <option value="Learning Brain">Learning Brain</option>
                      <option value="Channel Twin">Channel Twin</option>
                      <option value="Counterfactual Simulator">Counterfactual Simulator</option>
                    </select>
                  </div>

                  {/* CTR SLIDER */}
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-slate-400">Predicted CTR (%)</span>
                      <strong className="text-indigo-400">{simCTR}%</strong>
                    </div>
                    <input 
                      type="range" min="1" max="25" step="0.1"
                      value={simCTR}
                      onChange={(e) => setSimCTR(parseFloat(e.target.value))}
                      className="w-full accent-indigo-500"
                    />
                  </div>

                  {/* RETENTION SLIDER */}
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-slate-400">Predicted Audience Retention (%)</span>
                      <strong className="text-indigo-400">{simRetention}%</strong>
                    </div>
                    <input 
                      type="range" min="10" max="95" step="0.5"
                      value={simRetention}
                      onChange={(e) => setSimRetention(parseFloat(e.target.value))}
                      className="w-full accent-indigo-500"
                    />
                  </div>

                  {/* WATCH TIME DURATION */}
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-slate-400">Averaged WatchTime (hrs)</span>
                      <strong className="text-indigo-400">{simWatchTime} hrs</strong>
                    </div>
                    <input 
                      type="range" min="10" max="600" step="5"
                      value={simWatchTime}
                      onChange={(e) => setSimWatchTime(parseInt(e.target.value))}
                      className="w-full accent-indigo-500"
                    />
                  </div>

                  {/* VIEWS COUNT */}
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-slate-400">Target Metric average Views</span>
                      <strong className="text-indigo-400">{simViews}</strong>
                    </div>
                    <input 
                      type="range" min="100" max="15000" step="100"
                      value={simViews}
                      onChange={(e) => setSimViews(parseInt(e.target.value))}
                      className="w-full accent-indigo-500"
                    />
                  </div>

                  {/* CONFIDENCE SLIDER */}
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-slate-400">Generator Model Confidence (%)</span>
                      <strong className="text-indigo-400">{simConfidence}%</strong>
                    </div>
                    <input 
                      type="range" min="50" max="100" step="1"
                      value={simConfidence}
                      onChange={(e) => setSimConfidence(parseInt(e.target.value))}
                      className="w-full accent-indigo-500"
                    />
                  </div>

                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-slate-100 hover:bg-white text-slate-950 font-bold font-mono text-xs py-2 rounded-xl transition mt-2 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Push Prediction benchmark</span>
                </button>
              </form>

            </div>

          </div>
        </>
      )}

    </div>
  );
}
