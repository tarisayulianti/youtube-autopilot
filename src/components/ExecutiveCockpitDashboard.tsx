import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Target, 
  Flag, 
  CheckSquare, 
  AlertTriangle, 
  DollarSign, 
  HardDrive, 
  Award, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  TrendingUp, 
  RefreshCw,
  Cpu,
  Zap,
  Activity,
  Layers,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export function ExecutiveCockpitDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/executive/dashboard');
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setData(json.data);
        }
      }
    } catch (e) {
      console.error('Failed to fetch executive cockpit data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    try {
      await fetch('/api/executive/analyze', { method: 'POST' });
      await fetchDashboard();
    } catch (e) {
      console.error('Failed to run executive analysis', e);
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 flex items-center justify-center text-slate-400">
        <RefreshCw className="w-6 h-6 animate-spin mr-3 text-indigo-400" />
        Loading Autonomous CEO Executive Engine Cockpit...
      </div>
    );
  }

  const {
    businessHealthScore,
    missions,
    goals,
    okrs,
    resources,
    capital,
    risks,
    priorities,
    governance,
    decisions
  } = data;

  return (
    <div className="bg-slate-950 text-slate-100 rounded-xl border border-slate-800 p-6 space-y-8 font-sans">
      
      {/* HEADER & EXECUTIVE ACTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 text-xs font-semibold rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              HIGHEST INTELLIGENCE LAYER
            </span>
            <span className="text-xs text-slate-400 font-mono">SPRINT C5.4</span>
          </div>
          <h2 className="text-2xl font-bold text-white mt-2 flex items-center gap-2">
            <Building2 className="w-7 h-7 text-indigo-400" />
            Autonomous CEO Executive Cockpit
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Enterprise business governance, missions, OKRs, capital allocation & platform risk matrix.
          </p>
        </div>

        <button
          onClick={handleRunAnalysis}
          disabled={analyzing}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-lg shadow-sm transition-all flex items-center gap-2 disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
          {analyzing ? 'Analyzing Business State...' : 'Run Business Governance Check'}
        </button>
      </div>

      {/* OVERALL BUSINESS HEALTH SCORE HERO */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 bg-gradient-to-br from-indigo-950/80 to-slate-900 border border-indigo-500/30 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-indigo-300 uppercase tracking-wider">Business Health Score</span>
              {/* 29 Nov 2026 — badge REAL hanya bila skor benar-benar terukur;
                  overallScore null (semua komponen null, tanpa sumber ukur) → "Belum terukur". */}
              {businessHealthScore?.overallScore != null ? (
                <span className="px-2 py-0.5 text-[10px] font-extrabold rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono">
                  REAL
                </span>
              ) : (
                <span className="px-2 py-0.5 text-[10px] font-extrabold rounded bg-slate-500/20 text-slate-400 border border-slate-500/30 font-mono">
                  Belum terukur
                </span>
              )}
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-5xl font-extrabold text-white">{businessHealthScore?.overallScore ?? '—'}</span>
              <span className="text-lg font-medium text-indigo-300">/ 100</span>
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Composite index across 10 core business pillars.
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-indigo-500/20 flex items-center justify-between text-xs text-indigo-200 font-mono">
            {/* 29 Nov 2026 — dulu hardcode "STATUS: EXCELLENT" + "ACCURACY: 98.2%"
                tanpa sumber. Status kini diturunkan dari skor terukur; akurasi
                tidak pernah diukur di mana pun → "—". */}
            <span>STATUS: {businessHealthScore?.overallScore != null ? (businessHealthScore.overallScore >= 80 ? "EXCELLENT" : businessHealthScore.overallScore >= 60 ? "BAIK" : "PERLU PERHATIAN") : "—"}</span>
            <span>AKURASI: —</span>
          </div>
        </div>

        {/* HEALTH COMPONENTS RADAR/BARS */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Core Pillar Performance Components
            </h3>
            {/* 29 Nov 2026 — badge REAL hanya bila ≥1 komponen pilar benar-benar
                terukur; semua komponen null → "Belum terukur". */}
            {businessHealthScore?.components && Object.values(businessHealthScore.components).some((v: any) => v != null) ? (
              <span className="px-2 py-0.5 text-[10px] font-extrabold rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono">
                REAL
              </span>
            ) : (
              <span className="px-2 py-0.5 text-[10px] font-extrabold rounded bg-slate-500/20 text-slate-400 border border-slate-500/30 font-mono">
                Belum terukur
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {businessHealthScore?.components && Object.entries(businessHealthScore.components).map(([key, val]: [string, any]) => (
              <div key={key} className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] text-slate-400 capitalize">{key}</span>
                  {/* Badge REAL hanya bila nilai komponen ini benar-benar terukur; null → "—". */}
                  {val != null ? (
                    <span className="text-[9px] font-bold text-emerald-400 font-mono">REAL</span>
                  ) : (
                    <span className="text-[9px] font-bold text-slate-500 font-mono">—</span>
                  )}
                </div>
                {/* 29 Nov 2026 — val bisa null (komponen belum terukur):
                    dulu me-render "null%". Null tampil "—", bar 0%. */}
                <div className="text-lg font-bold text-white mt-1">{val != null ? `${val}%` : '—'}</div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${val ?? 0}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MISSIONS & GOALS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* MISSION TRACKER */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Flag className="w-5 h-5 text-indigo-400" />
              Strategic Mission Tracker
            </h3>
            {/* 29 Nov 2026 — badge REAL dihapus: misi adalah rencana dengan
                confidence/dampak yang diasumsikan, bukan data terukur; dan
                mission-engine mengisi ulang default fiktif saat DB kosong. */}
          </div>
          <div className="space-y-3">
            {/* 29 Nov 2026 — daftar kosong (mission-engine tidak lagi mengisi
                default fiktif) tampil "Belum ada data", bukan baris karangan. */}
            {(!missions || missions.length === 0) && (
              <p className="text-xs text-slate-400">Belum ada data — belum ada misi yang tercatat.</p>
            )}
            {missions?.map((m: any) => (
              <div key={m.id} className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-200 text-sm">{m.name}</span>
                  <div className="flex items-center gap-1.5">
                    {/* 29 Nov 2026 — badge REAL dihapus: confidence misi bukan hasil pengukuran. */}
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                      m.priority === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                    }`}>
                      {m.priority}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-400 mt-2 font-mono">
                  <span>Owner: {m.owner}</span>
                  <span>Confidence: {m.confidence != null ? `${m.confidence}%` : '—'}</span>
                  <span>Target: {m.targetDate}</span>
                </div>
                <div className="text-xs text-emerald-400 mt-2 font-sans bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1.5 rounded">
                  Impact: {m.expectedImpact}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* GOAL PROGRESS */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-400" />
              Executive Goals & Gap Analysis
            </h3>
            {/* 29 Nov 2026 — badge REAL dihapus: goal adalah target dengan
                progress yang diasumsikan, bukan data terukur; dan goal-engine
                mengisi ulang default fiktif saat DB kosong. */}
          </div>
          <div className="space-y-4">
            {/* 29 Nov 2026 — daftar kosong (goal-engine tidak lagi mengisi
                default fiktif) tampil "Belum ada data", bukan baris karangan. */}
            {(!goals || goals.length === 0) && (
              <p className="text-xs text-slate-400">Belum ada data — belum ada goal yang tercatat.</p>
            )}
            {goals?.map((g: any) => (
              <div key={g.id} className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-4">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="font-semibold text-slate-200">{g.name}</span>
                  <div className="flex items-center gap-2">
                    {/* 29 Nov 2026 — badge REAL dihapus: progress goal diasumsikan, bukan terukur. */}
                    {/* 29 Nov 2026 — progress null tampil "—", bukan "null%". */}
                    <span className="text-xs font-mono text-emerald-400 font-bold">{g.progressPercentage != null ? `${g.progressPercentage}%` : '—'}</span>
                  </div>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mb-3">
                  <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${g.progressPercentage ?? 0}%` }}></div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono text-slate-400 bg-slate-900/50 p-2 rounded border border-slate-800/50">
                  <div><span className="text-slate-500">Target:</span> {g.target}</div>
                  <div><span className="text-slate-500">Current:</span> {g.current}</div>
                  <div><span className="text-slate-500">Gap:</span> {g.gap}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* OKRS & CAPITAL ALLOCATION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* OKR ENGINE */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-amber-400" />
            Quarterly OKR Tracker ({okrs?.[0]?.quarter || '—'})
          </h3>
          <div className="space-y-4">
            {okrs?.map((okr: any) => (
              <div key={okr.id} className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-200 text-sm">{okr.objectiveTitle}</span>
                  {/* 29 Nov 2026 — progress null tampil "Belum terukur", bukan "null%". */}
                  <span className="px-2 py-0.5 text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded">
                    {okr.overallProgressPercentage != null ? `${okr.overallProgressPercentage}% Completed` : 'Belum terukur'}
                  </span>
                </div>
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  {okr.keyResults?.map((kr: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">• {kr.title}</span>
                      <span className="font-mono text-slate-300">{kr.current} / {kr.target}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CAPITAL ALLOCATION & RESOURCES */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div>
            <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              Capital Budget Allocation {capital?.totalCapitalUSD != null ? `($${capital.totalCapitalUSD} USD)` : '(Belum ada data)'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg">
                <span className="text-slate-400">Rendering Budget</span>
                <p className="text-lg font-bold text-white mt-1">{capital?.renderingBudgetUSD != null ? `$${capital.renderingBudgetUSD}` : '—'}</p>
              </div>
              <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg">
                <span className="text-slate-400">AI Tokens Budget</span>
                <p className="text-lg font-bold text-white mt-1">{capital?.aiBudgetUSD != null ? `$${capital.aiBudgetUSD}` : '—'}</p>
              </div>
              <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg">
                <span className="text-slate-400">Thumbnail & Voice</span>
                <p className="text-lg font-bold text-white mt-1">{capital?.thumbnailBudgetUSD != null && capital?.voiceBudgetUSD != null ? `$${capital.thumbnailBudgetUSD + capital.voiceBudgetUSD}` : '—'}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400" />
              Compute & Resource Capacity
            </h3>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg flex items-center justify-between text-xs">
              <div>
                {/* 29 Nov 2026 — kapasitas null tampil "—", bukan "null%". */}
                <span className="text-slate-300 font-medium">GPU Render Capacity: {resources?.renderQueueCapacityPct != null ? `${resources.renderQueueCapacityPct}%` : '—'}</span>
                <p className="text-slate-500 mt-0.5">{resources?.notes ?? 'Belum ada data'}</p>
              </div>
              <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded font-bold">
                {resources?.recommendation != null ? `${resources.recommendation} GPU` : '—'}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* RISK MATRIX & GOVERNANCE STATUS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* RISK MATRIX */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            Business Risk Assessment Matrix
          </h3>
          <div className="space-y-3">
            {risks?.map((r: any) => (
              <div key={r.id} className="bg-slate-950/80 border border-slate-800 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200 text-sm">{r.title}</span>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                    r.riskLevel === 'HIGH' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {r.riskLevel} RISK
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{r.impactDescription}</p>
                <div className="text-xs text-indigo-300 mt-2 bg-indigo-500/10 border border-indigo-500/20 p-2 rounded">
                  Mitigation: {r.recommendedMitigation}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PLATFORM GOVERNANCE MONITOR */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            Platform Subsystem Governance
          </h3>
          <div className="space-y-2.5">
            {governance?.map((g: any, idx: number) => (
              <div key={idx} className="bg-slate-950/80 border border-slate-800 p-3 rounded-lg flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-slate-200">{g.subsystem}</span>
                  <p className="text-slate-400 text-[11px] mt-0.5">{g.explanation}</p>
                </div>
                <span className={`px-2 py-0.5 rounded font-mono font-bold shrink-0 ${
                  g.status === 'HEALTHY' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}>
                  {g.status}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* EXECUTIVE DECISIONS */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-indigo-400" />
          Autonomous CEO Strategic Decisions & Directives
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {decisions?.map((d: any) => (
            <div key={d.id} className="bg-slate-950 border border-slate-800/80 rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200 text-sm">{d.title}</span>
                <span className="text-xs font-mono text-emerald-400 font-bold">{d.estimatedROI}</span>
              </div>
              <p className="text-xs text-indigo-300 font-medium">Directive: {d.action}</p>
              <p className="text-xs text-slate-400">Reason: {d.reason}</p>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-500">
                <span>Impact: {d.expectedImpact}</span>
                <span>Confidence: {d.confidence != null ? `${d.confidence}%` : '—'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
