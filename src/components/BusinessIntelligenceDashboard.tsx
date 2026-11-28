import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  PieChart, 
  BarChart3, 
  Users, 
  Globe2, 
  Target, 
  Award, 
  RefreshCw, 
  ArrowUpRight, 
  ArrowDownRight, 
  Zap, 
  FileText, 
  Calendar, 
  Sparkles,
  ShieldAlert,
  Clock,
  Briefcase
} from 'lucide-react';

export function BusinessIntelligenceDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [noData, setNoData] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchDashboard = async () => {
    setNoData(false);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/business/dashboard');
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) {
        setData(json.data);
      } else {
        // 503 INSUFFICIENT_DATA: belum ada data bisnis nyata — bukan error loading.
        setData(null);
        setNoData(true);
        setErrorMsg(json?.message || 'Belum ada data bisnis nyata.');
      }
    } catch (e) {
      console.error('Failed to fetch business intelligence data', e);
      setData(null);
      setNoData(true);
      setErrorMsg('Gagal memuat data bisnis. Coba lagi.');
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
      await fetch('/api/business/analyze', { method: 'POST' });
      await fetchDashboard();
    } catch (e) {
      console.error('Failed to run business intelligence analysis', e);
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 flex items-center justify-center text-slate-400">
        <RefreshCw className="w-6 h-6 animate-spin mr-3 text-emerald-400" />
        Loading Autonomous Business Intelligence Engine Cockpit...
      </div>
    );
  }

  if (noData || !data) {
    return (
      <div className="bg-slate-950 text-slate-100 rounded-xl border border-slate-800 p-6 space-y-4 font-sans">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mt-2 flex items-center gap-2">
              <Briefcase className="w-7 h-7 text-emerald-400" />
              Autonomous Business Intelligence Cockpit
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Executive financial intelligence, ARR forecasting, profit metrics, market insights & CEO recommendations.
            </p>
          </div>
          <button
            onClick={handleRunAnalysis}
            disabled={analyzing}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm rounded-lg shadow-sm transition-all flex items-center gap-2 disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
            {analyzing ? 'Analyzing Business State...' : 'Run Business Analysis'}
          </button>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center">
          <p className="text-lg font-semibold text-white">Belum ada data</p>
          <p className="text-sm text-slate-400 mt-2">{errorMsg || 'Belum ada data bisnis nyata untuk ditampilkan.'}</p>
          <p className="text-xs text-slate-500 mt-1">Hubungkan sumber data pendapatan dan audiens terlebih dahulu, lalu jalankan analisis lagi.</p>
        </div>
      </div>
    );
  }

  const {
    businessScore,
    analytics,
    financials,
    costs,
    profitability,
    trends,
    audience,
    market,
    benchmarks,
    forecasts,
    recommendations,
    latestReport
  } = data;

  return (
    <div className="bg-slate-950 text-slate-100 rounded-xl border border-slate-800 p-6 space-y-8 font-sans">
      
      {/* HEADER & ACTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 text-xs font-semibold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              BUSINESS INTELLIGENCE LAYER
            </span>
            <span className="text-xs text-slate-400 font-mono">SPRINT C5.5</span>
          </div>
          <h2 className="text-2xl font-bold text-white mt-2 flex items-center gap-2">
            <Briefcase className="w-7 h-7 text-emerald-400" />
            Autonomous Business Intelligence Cockpit
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Executive financial intelligence, ARR forecasting, profit metrics, market insights & CEO recommendations.
          </p>
        </div>

        <button
          onClick={handleRunAnalysis}
          disabled={analyzing}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm rounded-lg shadow-sm transition-all flex items-center gap-2 disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
          {analyzing ? 'Analyzing Business State...' : 'Run Business Analysis'}
        </button>
      </div>

      {/* TOP METRICS & SCORE HERO */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* BUSINESS SCORE */}
        <div className="bg-gradient-to-br from-emerald-950/80 to-slate-900 border border-emerald-500/30 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center text-xs text-emerald-300 font-medium">
              <span>BUSINESS SCORE</span>
              <Award className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-4xl font-extrabold text-white mt-3">{businessScore ?? '—'} <span className="text-base font-normal text-emerald-400">/ 100</span></div>
            <p className="text-xs text-slate-400 mt-1">Overall Business Solvency & Growth Index</p>
          </div>
          <div className="mt-4 pt-3 border-t border-emerald-500/20 flex justify-between text-xs font-mono text-emerald-300">
            <span>TREND: {trends?.businessOverallTrend ?? '—'}</span>
            <span>PROFITABILITY: {profitability?.grossMarginPct != null ? `${profitability.grossMarginPct}%` : '—'}</span>
          </div>
        </div>

        {/* ARR & MRR */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>ANNUAL RUN RATE (ARR)</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-3">{financials?.arrUSD != null ? `$${financials.arrUSD.toLocaleString()}` : '—'}</div>
          <div className="flex items-center gap-1 text-xs text-emerald-400 mt-1 font-mono">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>MRR: {financials?.mrrUSD != null ? `$${financials.mrrUSD.toLocaleString()}` : '—'} ({financials?.revenueGrowthPct != null ? `+${financials.revenueGrowthPct}%` : '—'})</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Projected 12-month ARR trajectory</p>
        </div>

        {/* NET PROFIT & MARGIN */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>NET MONTHLY PROFIT</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-3">{profitability?.netProfitUSD != null ? `$${profitability.netProfitUSD.toLocaleString()}` : '—'}</div>
          <div className="flex items-center gap-1 text-xs text-indigo-400 mt-1 font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Margin: {profitability?.grossMarginPct ?? '—'}% | ROI: {profitability?.roiPct ?? '—'}%</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Monthly net profit after compute costs</p>
        </div>

        {/* TOTAL EXPENSES */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>MONTHLY COMPUTE EXPENSE</span>
            <PieChart className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-3">{costs?.totalExpenseUSD != null ? `$${costs.totalExpenseUSD.toLocaleString()}` : '—'}</div>
          <div className="text-xs text-slate-400 mt-1 font-mono">
            <span>Cost/Video: {costs?.costPerVideoUSD != null ? `$${costs.costPerVideoUSD.toFixed(2)}` : '—'}</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">AI tokens, GPU render & storage spend</p>
        </div>
      </div>

      {/* FORECAST & GROWTH PROJECTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* FORECAST TABLE */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            Financial & Growth Forecast Engine
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-2 font-medium">HORIZON</th>
                  <th className="pb-2 font-medium">EXPECTED REVENUE</th>
                  <th className="pb-2 font-medium">PROJECTED VIEWS</th>
                  <th className="pb-2 font-medium">NET SUBS</th>
                  <th className="pb-2 font-medium">CONFIDENCE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {forecasts?.projections?.length ? forecasts.projections.map((f: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-800/30">
                    <td className="py-2.5 font-bold text-emerald-400">{f.days} Days</td>
                    <td className="py-2.5">${f.revenue?.expected?.toLocaleString()} <span className="text-slate-500 text-[10px]">(${f.revenue?.bestCase?.toLocaleString()})</span></td>
                    <td className="py-2.5">{f.views?.expected?.toLocaleString()}</td>
                    <td className="py-2.5">+{f.subscribers?.expected?.toLocaleString()}</td>
                    <td className="py-2.5 text-indigo-400">{f.confidenceIntervalPct}%</td>
                  </tr>
                )) : (
                  <tr><td colSpan={5} className="py-2.5 text-center text-slate-400">Belum ada data</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* BENCHMARK COMPARISONS */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            Historical Benchmarks & Delta Comparison
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg">
              <span className="text-slate-400">vs Previous Week</span>
              <p className="text-lg font-bold text-emerald-400 mt-1">{benchmarks?.vsPreviousWeekPct != null ? `+${benchmarks.vsPreviousWeekPct}%` : '—'}</p>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg">
              <span className="text-slate-400">vs Previous Month</span>
              <p className="text-lg font-bold text-emerald-400 mt-1">{benchmarks?.vsPreviousMonthPct != null ? `+${benchmarks.vsPreviousMonthPct}%` : '—'}</p>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg">
              <span className="text-slate-400">vs Previous Quarter</span>
              <p className="text-lg font-bold text-emerald-400 mt-1">{benchmarks?.vsPreviousQuarterPct != null ? `+${benchmarks.vsPreviousQuarterPct}%` : '—'}</p>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg">
              <span className="text-slate-400">vs Previous Year</span>
              <p className="text-lg font-bold text-emerald-400 mt-1">{benchmarks?.vsPreviousYearPct != null ? `+${benchmarks.vsPreviousYearPct}%` : '—'}</p>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg text-xs space-y-2">
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-500">Top Performing Video:</span>
              <span className="font-semibold text-emerald-400">{benchmarks?.bestPerformingVideoRevenueUSD != null ? `$${benchmarks.bestPerformingVideoRevenueUSD}` : '—'}</span>
            </div>
            <p className="text-slate-400 text-[11px] font-mono">{benchmarks?.bestPerformingVideoTitle ?? 'Belum ada data'}</p>
          </div>
        </div>

      </div>

      {/* AUDIENCE DEMOGRAPHICS & MARKET DYNAMICS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* AUDIENCE INSIGHTS */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            Audience Demographics & Loyalty
          </h3>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">Top Geography</span>
              {audience?.topCountries?.slice(0, 4).map((c: any, i: number) => (
                <div key={i} className="flex justify-between items-center text-slate-300">
                  <span>{c.country}</span>
                  <span className="font-mono text-indigo-400">{c.percentage}%</span>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">Age Distribution</span>
              {audience?.ageDistribution?.map((a: any, i: number) => (
                <div key={i} className="flex justify-between items-center text-slate-300">
                  <span>{a.ageGroup}</span>
                  <span className="font-mono text-emerald-400">{a.percentage}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-3 gap-2 text-center text-xs font-mono">
            <div className="bg-slate-950 p-2 rounded border border-slate-800">
              <span className="text-slate-500 text-[10px]">Returning Viewers</span>
              <p className="font-bold text-white mt-0.5">{audience?.returningViewersPct ?? '—'}%</p>
            </div>
            <div className="bg-slate-950 p-2 rounded border border-slate-800">
              <span className="text-slate-500 text-[10px]">Avg Session</span>
              <p className="font-bold text-white mt-0.5">{audience?.avgSessionTimeMinutes ?? '—'}m</p>
            </div>
            <div className="bg-slate-950 p-2 rounded border border-slate-800">
              <span className="text-slate-500 text-[10px]">Loyalty Score</span>
              <p className="font-bold text-emerald-400 mt-0.5">{audience?.audienceLoyaltyScore ?? '—'}/100</p>
            </div>
          </div>
        </div>

        {/* MARKET ANALYSIS */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <Globe2 className="w-5 h-5 text-emerald-400" />
            Market Dynamics & Opportunity Matrix
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center bg-slate-950 p-3 rounded border border-slate-800">
              <span className="text-slate-300">Estimated Niche Market Share:</span>
              <span className="font-mono font-bold text-emerald-400">{market?.marketSharePct ?? '—'}%</span>
            </div>

            <div>
              <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">Emerging High-RPM Niches</span>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {market?.emergingNiches?.map((n: string, i: number) => (
                  <span key={i} className="px-2.5 py-1 bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 rounded text-[11px]">
                    + {n}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">Declining Low-ROI Topics</span>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {market?.decliningNiches?.map((n: string, i: number) => (
                  <span key={i} className="px-2.5 py-1 bg-rose-500/10 text-rose-300 border border-rose-500/20 rounded text-[11px]">
                    - {n}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* RECOMMENDATION FEED */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-emerald-400" />
          Autonomous Business Intelligence Recommendations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendations?.length ? recommendations.map((r: any) => (
            <div key={r.id} className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200 text-sm">{r.title}</span>
                <span className="text-xs font-mono text-emerald-400 font-bold">+{r.estimatedROI}</span>
              </div>
              <p className="text-xs text-emerald-300 font-medium">Directive: {r.action}</p>
              <p className="text-xs text-slate-400">Impact: {r.expectedImpact}</p>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-500">
                <span>Priority: {r.priority}</span>
                <span>Est Revenue: {r.estimatedRevenueIncreaseUSD != null ? `+$${r.estimatedRevenueIncreaseUSD}/mo` : '—'}</span>
              </div>
            </div>
          )) : (
            <p className="text-sm text-slate-400 col-span-full">Belum ada data</p>
          )}
        </div>
      </div>

    </div>
  );
}
