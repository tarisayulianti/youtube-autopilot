import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Award, 
  PieChart as PieChartIcon, 
  Layers, 
  ShieldAlert, 
  Zap, 
  CheckCircle2, 
  AlertTriangle, 
  BrainCircuit, 
  RefreshCw, 
  Clock, 
  FileText, 
  Activity, 
  Grid, 
  Crosshair, 
  Sliders, 
  BarChart2, 
  ArrowUpRight, 
  Compass, 
  Briefcase 
} from 'lucide-react';

export default function StrategicIntelligenceDashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'NICHES' | 'ROI' | 'PORTFOLIO' | 'DECISIONS' | 'REPORTS'>('OVERVIEW');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/strategy/dashboard');
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      } else {
        setError(json.message || json.error || 'Failed to load strategic intelligence data');
      }
    } catch (err: any) {
      setError(err.message || 'Error connecting to strategy endpoint');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const triggerAnalysis = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/strategy/analyze', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      } else {
        setError(json.message || json.error || 'Failed to run strategic analysis');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="bg-slate-900 rounded-xl p-8 border border-slate-800 text-center text-slate-400">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-400 mb-3" />
        <p className="text-sm font-mono">Running Autonomous Strategic Intelligence Engine Analysis...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="bg-slate-900 rounded-xl p-6 border border-red-900/50 text-red-400 flex items-center justify-between">
        <div>
          <h4 className="font-semibold text-red-300">Strategic Intelligence Error</h4>
          <p className="text-xs">{error}</p>
        </div>
        <button 
          onClick={fetchDashboardData}
          className="px-3 py-1.5 bg-red-950 hover:bg-red-900 border border-red-800 rounded text-xs text-red-200"
        >
          Retry
        </button>
      </div>
    );
  }

  const score = data?.strategicScore;
  const channel = data?.channelPerformance;
  const decisions = data?.executiveDecisions || [];
  const longTerm = data?.longTermForecast;
  const niches = data?.nicheMatrix || [];
  const roiList = data?.roiMetrics || [];
  const portfolio = data?.portfolioAllocation;
  const budget = data?.budgetPlan;
  const upload = data?.uploadStrategy;
  const report = data?.latestReport;

  return (
    <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6 space-y-6 text-slate-100">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl shadow-lg shadow-indigo-900/30">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-200 via-purple-200 to-pink-200 bg-clip-text text-transparent">
                Strategic Intelligence Engine
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-950 text-indigo-300 border border-indigo-800/60">
                SPRINT C5.3
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Autonomous Business-Level Evaluation & Executive Portfolio Governance
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={triggerAnalysis}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-semibold text-white shadow-md transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Run Business Analysis</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Header Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Channel Health Score Gauge */}
        <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 opacity-10">
            <Award className="w-16 h-16 text-indigo-400" />
          </div>
          <span className="text-xs text-slate-400 font-medium">Channel Strategic Score</span>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-3xl font-extrabold text-indigo-300">{score?.overallScore ?? '—'}</span>
            <span className="text-xs font-mono text-slate-500">/ 100</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-3 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1.5 rounded-full"
              style={{ width: `${score?.overallScore ?? 0}%` }}
            />
          </div>
          <span className="text-[10px] text-indigo-400 mt-1 block">{score?.overallScore == null ? 'Belum ada data' : 'Peak Strategic Readiness'}</span>
        </div>

        {/* Monthly Revenue & Growth */}
        <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-4">
          <span className="text-xs text-slate-400 font-medium">Monthly Revenue (ARR Pace)</span>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl font-extrabold text-emerald-400">
              {channel?.revenue == null ? '—' : `$${channel.revenue.toLocaleString()}`}
            </span>
            {channel?.growthVelocity != null && (
              <span className="text-xs font-semibold text-emerald-500 flex items-center">
                <ArrowUpRight className="w-3 h-3 mr-0.5" /> +{channel.growthVelocity}%
              </span>
            )}
          </div>
          <span className="text-[10px] text-slate-500 mt-2 block">
            Avg RPM: <strong className="text-slate-300">{channel?.rpm == null ? '—' : `$${channel.rpm}`}</strong>
          </span>
        </div>

        {/* Audience Growth Velocity */}
        <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-4">
          <span className="text-xs text-slate-400 font-medium">Audience Velocity (Subs/Mo)</span>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl font-extrabold text-purple-300">
              {channel?.subscribersGained == null ? '—' : `+${channel.subscribersGained.toLocaleString()}`}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 mt-2 block">
            Views: <strong className="text-slate-300">{channel?.views == null ? '—' : channel.views.toLocaleString()}</strong>
          </span>
        </div>

        {/* Portfolio Health */}
        <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-4">
          <span className="text-xs text-slate-400 font-medium">Portfolio Risk & Diversification</span>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-xl font-bold text-amber-300">
              {portfolio?.portfolioHealth ?? 'Belum ada data'}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 mt-2 block">
            Risk: <strong className="text-slate-300">{portfolio?.overallRiskScore ?? '—'}/100</strong> | Div: <strong className="text-slate-300">{portfolio?.diversificationScore ?? '—'}/100</strong>
          </span>
        </div>
      </div>

      {/* Dashboard Sub-Tabs Navigation */}
      <div className="flex items-center space-x-1 border-b border-slate-800 pb-2 overflow-x-auto text-xs font-medium">
        {[
          { id: 'OVERVIEW', label: 'Strategic Overview', icon: Activity },
          { id: 'NICHES', label: 'Niche Matrix', icon: Grid },
          { id: 'ROI', label: 'ROI & Format Engine', icon: DollarSign },
          { id: 'PORTFOLIO', label: 'Portfolio & Budget', icon: PieChartIcon },
          { id: 'DECISIONS', label: 'Executive Decisions', icon: BrainCircuit },
          { id: 'REPORTS', label: 'CEO Report', icon: FileText }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg transition-all ${
                isActive 
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 font-semibold' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT 1: OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* Channel Health Score Component Breakdown */}
          <div className="bg-slate-900 rounded-xl p-5 border border-slate-800">
            <h3 className="text-sm font-semibold text-indigo-200 flex items-center space-x-2 mb-4">
              <Award className="w-4 h-4 text-indigo-400" />
              <span>Strategic Component Score Matrix</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {score?.components && Object.entries(score.components).map(([key, val]: [string, any]) => (
                <div key={key} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono block">
                    {key}
                  </span>
                  <span className="text-base font-bold text-slate-200 mt-1 block">{val ?? '—'} / 100</span>
                </div>
              ))}
            </div>
          </div>

          {/* Long Term Growth Forecast Cards */}
          <div>
            <h3 className="text-sm font-semibold text-slate-200 flex items-center space-x-2 mb-3">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Autonomous Long-Term Growth Forecasts</span>
            </h3>
            {!longTerm ? (
              <p className="text-xs text-slate-400">Belum ada data</p>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* 3 Months */}
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 relative">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800/50 absolute top-3 right-3">
                  3 Months
                </span>
                <span className="text-xs text-slate-400">Quarterly Outlook</span>
                <div className="mt-2 space-y-1">
                  <div className="text-lg font-bold text-emerald-400">
                    ${longTerm?.period3Months?.expectedRevenue?.expected?.toLocaleString()} EST. REVENUE
                  </div>
                  <div className="text-xs text-slate-300">
                    {longTerm?.period3Months?.expectedViews?.expected?.toLocaleString()} Views
                  </div>
                  <div className="text-xs text-purple-300">
                    +{longTerm?.period3Months?.expectedSubscribers?.expected?.toLocaleString()} Subscribers
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span>Confidence: {longTerm?.period3Months?.confidenceLevel ?? '—'}%</span>
                  <span>Health: {longTerm?.period3Months?.channelHealthScore ?? '—'}/100</span>
                </div>
              </div>

              {/* 6 Months */}
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 relative">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-950 text-indigo-300 border border-indigo-800/50 absolute top-3 right-3">
                  6 Months
                </span>
                <span className="text-xs text-slate-400">Semi-Annual Outlook</span>
                <div className="mt-2 space-y-1">
                  <div className="text-lg font-bold text-indigo-300">
                    ${longTerm?.period6Months?.expectedRevenue?.expected?.toLocaleString()} EST. REVENUE
                  </div>
                  <div className="text-xs text-slate-300">
                    {longTerm?.period6Months?.expectedViews?.expected?.toLocaleString()} Views
                  </div>
                  <div className="text-xs text-purple-300">
                    +{longTerm?.period6Months?.expectedSubscribers?.expected?.toLocaleString()} Subscribers
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span>Confidence: {longTerm?.period6Months?.confidenceLevel ?? '—'}%</span>
                  <span>Health: {longTerm?.period6Months?.channelHealthScore ?? '—'}/100</span>
                </div>
              </div>

              {/* 12 Months */}
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 relative">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-950 text-purple-300 border border-purple-800/50 absolute top-3 right-3">
                  12 Months
                </span>
                <span className="text-xs text-slate-400">Annual Outlook</span>
                <div className="mt-2 space-y-1">
                  <div className="text-lg font-bold text-purple-300">
                    ${longTerm?.period12Months?.expectedRevenue?.expected?.toLocaleString()} EST. REVENUE
                  </div>
                  <div className="text-xs text-slate-300">
                    {longTerm?.period12Months?.expectedViews?.expected?.toLocaleString()} Views
                  </div>
                  <div className="text-xs text-purple-300">
                    +{longTerm?.period12Months?.expectedSubscribers?.expected?.toLocaleString()} Subscribers
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span>Confidence: {longTerm?.period12Months?.confidenceLevel ?? '—'}%</span>
                  <span>Health: {longTerm?.period12Months?.channelHealthScore ?? '—'}/100</span>
                </div>
              </div>
            </div>)}
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: NICHES */}
      {activeTab === 'NICHES' && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
            <Grid className="w-4 h-4 text-indigo-400" />
            <span>Niche Matrix & Strategic Recommendation</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {niches.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada data</p>
            ) : niches.map((n: any, i: number) => (
              <div key={i} className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-slate-200">{n.nicheName}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    n.recommendation === 'INCREASE' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                    n.recommendation === 'STOP' ? 'bg-red-950 text-red-300 border border-red-800' :
                    'bg-slate-800 text-slate-300'
                  }`}>
                    {n.recommendation}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs pt-1 text-slate-400 font-mono">
                  <div>Avg Views: <span className="text-slate-200">{n.avgViews?.toLocaleString()}</span></div>
                  <div>Avg RPM: <span className="text-emerald-400">{n.avgRPM == null ? '—' : `$${n.avgRPM}`}</span></div>
                  <div>Growth: <span className="text-purple-300">{n.growthRate == null ? '—' : `${n.growthRate}%`}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: ROI */}
      {activeTab === 'ROI' && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>ROI per Topic & Format Breakdown</span>
          </h3>
          <div className="space-y-3">
            {roiList.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada data</p>
            ) : roiList.map((r: any, i: number) => (
              <div key={i} className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-sm text-slate-100">{r.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400">{r.format}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{r.recommendation}</p>
                </div>
                <div className="flex items-center space-x-6 text-xs font-mono">
                  <div>
                    <span className="text-slate-500 block text-[10px]">TOTAL COST</span>
                    <span className="text-slate-300">${r.totalCostUSD}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">REVENUE</span>
                    <span className="text-emerald-400">${r.revenueUSD}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">ROI</span>
                    <span className="text-indigo-300 font-bold">+{r.roiPercentage}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: PORTFOLIO & BUDGET */}
      {activeTab === 'PORTFOLIO' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Portfolio */}
          <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 space-y-3">
            <h3 className="text-sm font-semibold text-indigo-300 flex items-center space-x-2">
              <PieChartIcon className="w-4 h-4" />
              <span>Investment Portfolio Allocation</span>
            </h3>
            <div className="space-y-2">
              {portfolio == null ? (
                <p className="text-xs text-slate-400">Belum ada data</p>
              ) : portfolio.categories.map((cat: any, i: number) => (
                <div key={i} className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-200">{cat.name}</span>
                    <span className="text-slate-500 block text-[10px]">Risk: {cat.riskLevel}</span>
                  </div>
                  <div className="text-right font-mono">
                    <span className="text-indigo-300 font-bold">{cat.percentage}%</span>
                    <span className="text-emerald-400 block text-[10px]">{cat.expectedReturnUSD == null ? '—' : `$${cat.expectedReturnUSD.toLocaleString()} EST.`}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Budget */}
          <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 space-y-3">
            <h3 className="text-sm font-semibold text-purple-300 flex items-center space-x-2">
              <Sliders className="w-4 h-4" />
              <span>Resource & Budget Allocation Plan</span>
            </h3>
            <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800/80 space-y-2 text-xs">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Total Monthly Budget:</span>
                <span className="font-bold text-emerald-400 font-mono">{budget == null ? '—' : `$${budget.totalBudgetUSD}`}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-slate-300 pt-1">
                <div>GPU Rendering: ${budget?.renderingBudgetUSD ?? '—'}</div>
                <div>AI Generation: ${budget?.aiGenerationBudgetUSD ?? '—'}</div>
                <div>Thumbnails: ${budget?.thumbnailBudgetUSD ?? '—'}</div>
                <div>Voice Synth: ${budget?.voiceBudgetUSD ?? '—'}</div>
              </div>
            </div>
            <p className="text-xs text-slate-400 italic font-mono bg-slate-950/60 p-2.5 rounded border border-slate-800">
              {budget?.notes ?? 'Belum ada data'}
            </p>
          </div>
        </div>
      )}

      {/* TAB CONTENT 5: DECISIONS */}
      {activeTab === 'DECISIONS' && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
            <BrainCircuit className="w-4 h-4 text-indigo-400" />
            <span>Autonomous CEO Executive Decisions</span>
          </h3>
          <div className="space-y-3">
            {decisions.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada data</p>
            ) : decisions.map((dec: any, i: number) => (
              <div key={i} className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      dec.priority === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-800' :
                      dec.priority === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                      'bg-slate-800 text-slate-300'
                    }`}>
                      {dec.priority}
                    </span>
                    <span className="font-bold text-sm text-slate-100">{dec.title}</span>
                  </div>
                  <span className="text-xs font-mono text-indigo-300">Confidence: {dec.confidence ?? '—'}%</span>
                </div>
                <p className="text-xs text-slate-300 font-mono bg-slate-950 p-2 rounded border border-slate-800">
                  <strong>Action:</strong> {dec.action}
                </p>
                <div className="text-xs text-slate-400 space-y-0.5">
                  <div><strong>Reason:</strong> {dec.reason}</div>
                  <div className="text-emerald-400"><strong>Impact:</strong> {dec.expectedImpact}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 6: CEO REPORT */}
      {activeTab === 'REPORTS' && (
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-100">Executive CEO Strategic Report</h3>
              <p className="text-xs text-slate-400">{report == null ? 'Belum ada data' : `Type: ${report.reportType} | Version: v${report.version}`}</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono bg-indigo-950 text-indigo-300 border border-indigo-800">
              Score: {report?.strategicScore?.overallScore ?? '—'}/100
            </span>
          </div>

          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-xs text-slate-300 leading-relaxed">
            <h4 className="font-semibold text-indigo-200 mb-1">Executive Summary</h4>
            <p>{report?.executiveSummary ?? 'Belum ada data'}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800/80">
              <h5 className="font-semibold text-emerald-300 mb-2">Strengths</h5>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                {report?.strengths?.map((s: string, idx: number) => <li key={idx}>{s}</li>)}
              </ul>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800/80">
              <h5 className="font-semibold text-amber-300 mb-2">Opportunities</h5>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                {report?.opportunities?.map((o: string, idx: number) => <li key={idx}>{o}</li>)}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
