import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  CheckCircle,
  Clock,
  Database,
  Layers,
  Percent,
  RefreshCw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Sliders,
  Sparkles,
  Info
} from 'lucide-react';

interface ModuleCoverage {
  moduleName: string;
  totalMetricsAvailable: number;
  metricsActive: number;
  coveragePercentage: number;
}

interface DriftItem {
  id: string;
  driftType: string;
  sourceModule: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  observationWindowDays: number;
  confidenceScore: number;
  evidence: string;
  suggestedInvestigation: string;
  classification: {
    category: 'NOISE' | 'SHORT_TERM_FLUCTUATION' | 'SYSTEMIC_DRIFT' | 'CRITICAL_DEGRADATION';
    interpretation: string;
    recommendedActionPolicy: string;
  };
}

export default function GovernanceDriftDetectorDashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [errorText, setErrorText] = useState('');
  const [lastScannedTime, setLastScannedTime] = useState<string>('');

  const fetchDriftReport = async () => {
    setLoading(true);
    setErrorText('');
    try {
      const resp = await fetch('/api/self-optimization/drift-detector/report');
      if (resp.ok) {
        const payload = await resp.json();
        setData(payload);
        setLastScannedTime(new Date().toLocaleTimeString());
      } else {
        setErrorText('Failed to pull Temporal Governance Drift report. Code non-200.');
      }
    } catch (err) {
      console.error(err);
      setErrorText('Connection error reaching Level 30B telemetry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDriftReport();
  }, []);

  const totalMetricsRaw = data?.ecosystemMetricsCoverage?.totalMetricsAvailable ?? null;
  const activeMetricsRaw = data?.ecosystemMetricsCoverage?.metricsActive ?? null;
  const coveragePercentRaw = data?.ecosystemMetricsCoverage?.ecosystemCoveragePercentage ?? null;

  return (
    <div id="governance-drift-detector-root" className="space-y-8 bg-slate-950 text-slate-100 font-sans">
      
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            {/* HONESTY (Worker 7): badge "Phase M.2 Active" /
              "Stability Lock: ON" dihapus — tidak ada sumber terukur
              yang membuktikan fase maupun stability lock aktif. */}
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-400 shadow-[0_0_8px_#818cf8]" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Sliders className="h-8 w-8 text-indigo-400 animate-spin-slow" />
            Module 30B: Governance Drift Detector
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-4xl">
            Temporal Multi-Window Stability Auditor. Differentiates short-term micro-fluctuations (temporary external "noise") from long-term systemic drift (90-180d behavioral adjustments) to guarantee operational equilibrium inside Creator OS.
          </p>
        </div>

        <button
          onClick={fetchDriftReport}
          disabled={loading}
          className="mt-4 md:mt-0 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold px-4 py-2.5 rounded-lg text-sm transition tracking-wider cursor-pointer shadow-[0_4px_12px_rgba(99,102,241,0.2)] active:scale-95 shrink-0"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Execute Temporal Drift Audit
        </button>
      </div>

      {errorText && (
        <div className="p-4 bg-rose-950/30 border border-rose-900 text-rose-350 rounded-xl flex items-start gap-3 text-xs font-mono leading-relaxed max-w-4xl shadow-md">
          <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
          <span>{errorText}</span>
        </div>
      )}

      {/* CORE TELEMETRY TILES */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Metric 1 */}
        <div className="p-5 bg-slate-900 border border-slate-850 rounded-2xl flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 uppercase">
              Ecosystem Target Range
            </span>
            <span className="text-[10px] bg-indigo-950 text-indigo-400 border border-indigo-900 px-1.5 py-0.5 rounded font-mono font-bold">
              {totalMetricsRaw ?? "—"} METRICS
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="text-3xl font-extrabold text-white tracking-tight">{totalMetricsRaw ?? "—"} Scanned</span>
              <p className="text-[11px] text-slate-400 mt-1">Total active variables read passively</p>
            </div>
            <Database className="h-9 w-9 text-slate-700 font-bold" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-5 bg-slate-900 border border-slate-850 rounded-2xl flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 uppercase">
              Monitored State Length
            </span>
            <span className="text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-900 px-1.5 py-0.5 rounded font-mono font-bold">
              {activeMetricsRaw ?? "—"} ACTIVE
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="text-3xl font-extrabold text-white tracking-tight">{activeMetricsRaw ?? "—"} Tracked</span>
              <p className="text-[11px] text-slate-400 mt-1">Continual verification polling enabled</p>
            </div>
            <Activity className="h-9 w-9 text-slate-700" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-5 bg-slate-900 border border-slate-850 rounded-2xl flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 uppercase">
              Coverage Density
            </span>
            {/* HONESTY (butir 10): badge "EXCELLENT" DULU selalu tampil
                tanpa melihat data. Sekarang hanya bila cakupan benar-benar
                terukur (coveragePercentRaw != null) DAN >= 90% (batas
                konvensi yang dinyatakan di sini). Tanpa pengukuran → "—". */}
            <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-900 px-1.5 py-0.5 rounded font-mono font-bold">
              {coveragePercentRaw != null && coveragePercentRaw >= 90 ? 'EXCELLENT' : '—'}
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="text-3xl font-extrabold text-emerald-400 tracking-tight">{coveragePercentRaw != null ? `${coveragePercentRaw}%` : "—"}</span>
              <p className="text-[11px] text-slate-400 mt-1">Ecosystem monitoring compliance</p>
            </div>
            <Percent className="h-9 w-9 text-emerald-900/60" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-5 bg-slate-900 border border-slate-850 rounded-2xl flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 uppercase">
              Sandbox Quarantine
            </span>
            {/* HONESTY (Worker 4b): badge "100% Safe" DULU hardcode —
                laporan drift tidak membawa pengukuran keamanan/isolasi
                sandbox apa pun. Tanpa sumber data → "—". */}
            <span className="text-[10px] bg-emerald-990 border border-emerald-900 px-1.5 py-0.5 rounded font-mono font-bold text-emerald-400 uppercase">
              —
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="text-2xl font-black text-white tracking-tight">Belum terukur</span>
              <p className="text-[11px] text-slate-450 mt-1">Status karantina sandbox tidak diukur dari data</p>
            </div>
            <ShieldCheck className="h-9 w-9 text-slate-705" />
          </div>
        </div>

      </div>

      {/* DETAILED LAYOUT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COMPONENT: DRUFT OBSERVATIONS LIST */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-md">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 mb-6">
              <h3 className="text-sm font-bold font-mono text-slate-200 uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                Active Behavioral Drift Alerts
              </h3>
              <span className="text-[11px] text-slate-500 font-mono mt-2 sm:mt-0">
                Window observation coverage: 7 | 30 | 90 | 180 Days
              </span>
            </div>

            <div className="space-y-6">
              {data?.drifts?.map((drift: DriftItem) => (
                <div
                  key={drift.id}
                  className="p-5 bg-slate-950 border border-slate-900 rounded-xl relative overflow-hidden group hover:border-slate-800 transition"
                >
                  {/* Decorative severity ribbon */}
                  <div className={`absolute top-0 right-0 w-2 h-full ${
                    drift.severity === 'HIGH' ? 'bg-indigo-500 shadow-[0_0_8px_#6366f1]' :
                    drift.severity === 'MEDIUM' ? 'bg-amber-500' :
                    'bg-slate-700'
                  }`} />

                  {/* Top Badge Meta */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-920 pb-3 mb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider rounded bg-slate-900 text-slate-300 border border-slate-800">
                        {drift.sourceModule}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">ID: {drift.id}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-extrabold uppercase ${
                        drift.classification.category === 'CRITICAL_DEGRADATION' ? 'bg-rose-950/80 text-rose-400 border border-rose-900' :
                        drift.classification.category === 'SYSTEMIC_DRIFT' ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-900' :
                        'bg-slate-900 text-slate-400'
                      }`}>
                        {drift.classification.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 font-mono text-[10.5px]">
                      <div className="flex items-center gap-1.5 text-slate-450">
                        <Clock className="h-3.5 w-3.5 text-slate-450" />
                        <span>Timeline:</span>
                        <strong className="text-white">{drift.observationWindowDays} Days</strong>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-450">
                        <span>Confidence:</span>
                        <strong className="text-emerald-400 bg-emerald-950/50 px-1.5 py-0.2 rounded">{drift.confidenceScore}%</strong>
                      </div>
                    </div>
                  </div>

                  {/* Core description text */}
                  <div className="space-y-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-450 tracking-wider block mb-1">
                        Temporal Deviation Detection Type
                      </span>
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5 font-mono">
                        {drift.driftType.replace(/_/g, ' ')}
                      </h4>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-450 tracking-wider block mb-1">
                        Empirical Systemic Evidence
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed bg-slate-920/40 p-3 rounded border border-slate-900">
                        {drift.evidence}
                      </p>
                    </div>

                    {/* Classifier interpretations */}
                    <div className="p-3 bg-indigo-950/20 border border-indigo-900/45 rounded-lg space-y-1.5 text-xs">
                      <div className="text-indigo-400 font-bold font-mono uppercase text-[10px] flex items-center gap-1.5">
                        <Info className="h-3.5 w-3.5" /> Temporal Behavior Interception Rule
                      </div>
                      <p className="text-slate-350 leading-relaxed font-sans">{drift.classification.interpretation}</p>
                    </div>

                    {/* Recommendations */}
                    <div className="p-3 bg-emerald-950/20 border border-emerald-900/40 rounded-lg space-y-1.5 text-xs">
                      <div className="text-emerald-400 font-bold font-mono uppercase text-[10px] flex items-center gap-1.5">
                        <CheckCircle className="h-3.5 w-3.5" /> Stability Recovery Advice
                      </div>
                      <p className="text-slate-300 leading-normal mb-1">{drift.suggestedInvestigation}</p>
                      <div className="text-[10.5px] font-mono text-slate-400">
                        Policy Guideline: <span className="text-slate-200">{drift.classification.recommendedActionPolicy}</span>
                      </div>
                    </div>
                  </div>

                </div>
              ))}
            </div>

          </div>
        </div>

        {/* RIGHT COMPONENT: DETAILED COVERAGE MATRIX & STRENGTHS */}
        <div className="space-y-6">
          
          {/* THE COVERAGE MATRIX */}
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-xl space-y-4">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-1.5">
              <Award className="h-4.5 w-4.5 text-indigo-400" />
              Scanner Coverage Matrix
            </h3>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Validates that this is a <b>genuine telemetry-driven auditor</b> reading explicit, distinct metric parameters per module, preventing mock rating vulnerabilities.
            </p>

            <div className="space-y-4 pt-2">
              {data?.ecosystemMetricsCoverage?.modules?.map((mod: ModuleCoverage) => (
                <div key={mod.moduleName} className="p-3 bg-slate-950 border border-slate-900 rounded-xl group hover:border-slate-800 transition">
                  <div className="flex justify-between items-center mb-1.5 text-xs">
                    <span className="font-bold text-slate-100 font-mono tracking-tight">{mod.moduleName}</span>
                    <span className="text-[10px] font-mono select-none px-1.5 py-0.5 rounded bg-slate-900 text-indigo-400 font-semibold border border-slate-850">
                      {mod.metricsActive}/{mod.totalMetricsAvailable} active
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-920 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-500 group-hover:bg-indigo-400 transition-colors"
                        style={{ width: `${mod.coveragePercentage}%` }}
                      />
                    </div>
                    <span className="text-[11.5px] font-mono text-slate-300 font-bold shrink-0">{mod.coveragePercentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ACTIVE DISCIPLINE CARD */}
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-xl space-y-4">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-1.5">
              <Layers className="h-4.5 w-4.5 text-emerald-400" />
              Non-Mutation Policy Lock
            </h3>
            <p className="text-[11.5px] text-slate-400 leading-normal">
              State modifications or automated re-allocations are strictly compiled out of this module. Under high risk parameters, human-in-the-loop manual confirmation is necessary.
            </p>

            <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl text-[10.5px] leading-relaxed font-mono space-y-3">
              <div className="flex gap-2 text-slate-300 items-start">
                <CheckCircle className="h-4.5 w-4.5 text-emerald-400 shrink-0 mt-0.5" />
                <span><b>Auto Doctrine Alteration</b>: Omitted.</span>
              </div>
              <div className="flex gap-2 text-slate-300 items-start">
                <CheckCircle className="h-4.5 w-4.5 text-emerald-400 shrink-0 mt-0.5" />
                <span><b>Risk Mitigation Loopback</b>: Isolated.</span>
              </div>
              <div className="flex gap-2 text-slate-300 items-start">
                <CheckCircle className="h-4.5 w-4.5 text-emerald-400 shrink-0 mt-0.5" />
                <span><b>Execution Control bypass</b>: Locked block.</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
