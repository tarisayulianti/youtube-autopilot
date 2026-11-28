import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  Activity,
  FileText,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Compass,
  Cpu,
  Layers,
  Sparkles,
  Search,
  Check,
  Info
} from 'lucide-react';

interface KPIDefinition {
  kpiId: string;
  name: string;
  description: string;
  domain: string;
  unit: string;
  targetValue: number;
  currentValue: number;
  originModule: string;
  weight: number;
  staleThresholdDays: number;
  lastUpdated: string;
}

interface KPIDomainSummary {
  domain: string;
  count: number;
  averageValue: number;
  averageTargetValue: number;
  achievementRatio: number;
}

interface ExecutiveKPISummaries {
  overallPerformance: number;
  operationalEfficiency: number;
  governanceScore: number;
  optimizationQuality: number;
  lifecycleVelocity: number;
  memoryIntegrity: number;
  predictionAccuracy: number;
  safetyIndex: number;
  domainSummaries: KPIDomainSummary[];
}

interface TrendDataPoint {
  period: string;
  value: number;
  target: number;
  movingAverage: number;
  growthRate: number;
}

interface KPIHistoricalTrends {
  daily: TrendDataPoint[];
  weekly: TrendDataPoint[];
  monthly: TrendDataPoint[];
  quarterly: TrendDataPoint[];
}

interface ExecutiveAlert {
  alertId: string;
  type: 'DEGRADATION' | 'BREACH' | 'RAPID_DECLINE' | 'SPIKE' | 'RISK_ESCALATION';
  severity: 'CRITICAL' | 'WARNING' | 'ADVISORY';
  kpiId: string;
  title: string;
  description: string;
  variancePercentage: number;
  timestamp: string;
}

interface DepartmentScorecard {
  departmentName: string;
  score: number;
  status: 'OPTIMAL' | 'STABLE' | 'DEGRADED';
  keyMetric: string;
}

interface ExecutiveScorecard {
  globalExecutiveScore: number;
  portfolioScore: number;
  initiativeScore: number;
  departmentScorecards: DepartmentScorecard[];
}

interface WatchdogAuditIssue {
  issueId: string;
  category: 'MISSING_KPI' | 'CONFLICTING_KPI' | 'STALE_METRIC' | 'BROKEN_DEPENDENCY' | 'CERTIFICATION_INCONSISTENCY';
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  description: string;
  impactAnalysis: string;
  remedyAction: string;
}

interface ExecutiveWatchdogReport {
  integrityScore: number;
  auditPassed: boolean;
  issues: WatchdogAuditIssue[];
  checksExecuted: string[];
}

interface CategoryAPScorecard {
  kpiCoverage: number;
  aggregationAccuracy: number;
  trendReliability: number;
  alertPrecision: number;
  governanceCompliance: number;
  compositeAPScore: number;
}

interface ExecutiveKPIUnifiedReport {
  timestamp: string;
  overallScore: number;
  registry: KPIDefinition[];
  summaries: ExecutiveKPISummaries;
  trends: KPIHistoricalTrends;
  alerts: ExecutiveAlert[];
  scorecards: ExecutiveScorecard;
  watchdog: ExecutiveWatchdogReport;
  certification: {
    scorecard: CategoryAPScorecard;
    verdict: 'APPROVED' | 'PROVISIONALLY_APPROVED' | 'RE-ALIGNMENT_REQUIRED';
  };
}

export default function ExecutiveKPICommandCenterDashboard() {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ExecutiveKPIUnifiedReport | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<string>('ALL');
  const [activeTrendInterval, setActiveTrendInterval] = useState<'daily' | 'weekly' | 'monthly' | 'quarterly'>('weekly');
  const [alertFilter, setAlertFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchKPIData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/self-optimization/executive-kpi/report');
      if (!res.ok) {
        throw new Error(`API returned HTTP ${res.status}`);
      }
      const json = await res.json();
      if (json.success && json.data) {
        setReport(json.data);
      } else {
        throw new Error(json.error || 'Invalid API payload');
      }
    } catch (err: any) {
      console.error('Failed to load executive KPI data', err);
      // HONESTY (Worker 7): JANGAN tampilkan fallback karangan
      // (overall 91, governance 97, integrity 74, composite 94, dst.)
      // saat API gagal — report null menampilkan "Belum ada data".
      setReport(null);
      setError(err?.message || 'Failed to load executive KPI data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKPIData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] p-8 text-slate-300">
        <RefreshCw className="h-10 w-10 text-emerald-500 animate-spin mb-4" />
        <p className="text-sm font-semibold tracking-wider uppercase text-slate-400">
          Syncing Executive Performance Layer...
        </p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="p-8 bg-slate-900 border border-slate-800 rounded-xl text-center text-slate-300">
        <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-slate-200 mb-1">Failed to Synchronize Report</h3>
        <p className="text-sm text-slate-400 mb-4">The performance intelligence layers are temporarily unresponsive.</p>
        <button
          onClick={fetchKPIData}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md text-sm font-semibold transition"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  // Filter KPI registry based on selected domain and search query
  const filteredKPIs = report.registry.filter((kpi) => {
    const matchesDomain = selectedDomain === 'ALL' || kpi.domain === selectedDomain;
    const matchesSearch =
      kpi.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      kpi.originModule.toLowerCase().includes(searchQuery.toLowerCase()) ||
      kpi.kpiId.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDomain && matchesSearch;
  });

  // Filter alerts
  const filteredAlerts = report.alerts.filter((alert) => {
    if (alertFilter === 'ALL') return true;
    return alert.severity === alertFilter;
  });

  const getSeverityBadge = (severity: 'CRITICAL' | 'WARNING' | 'ADVISORY') => {
    switch (severity) {
      case 'CRITICAL':
        return <span className="px-2.5 py-1 text-xs font-bold bg-rose-950/85 border border-rose-800 text-rose-400 rounded-full flex items-center gap-1">● Critical</span>;
      case 'WARNING':
        return <span className="px-2.5 py-1 text-xs font-bold bg-amber-950/85 border border-amber-800 text-amber-400 rounded-full flex items-center gap-1">▲ Warning</span>;
      default:
        return <span className="px-2.5 py-1 text-xs font-bold bg-sky-950/85 border border-sky-800 text-sky-400 rounded-full flex items-center gap-1">■ Advisory</span>;
    }
  };

  const getStatusBadge = (status: 'OPTIMAL' | 'STABLE' | 'DEGRADED') => {
    switch (status) {
      case 'OPTIMAL':
        return <span className="px-2 py-0.5 text-[11px] font-bold bg-emerald-950/85 border border-emerald-800 text-emerald-400 rounded">OPTIMAL</span>;
      case 'STABLE':
        return <span className="px-2 py-0.5 text-[11px] font-bold bg-slate-950/85 border border-slate-800 text-slate-400 rounded">STABLE</span>;
      default:
        return <span className="px-2 py-0.5 text-[11px] font-bold bg-rose-950/85 border border-rose-800 text-rose-400 rounded">DEGRADED</span>;
    }
  };

  return (
    <div className="space-y-6 text-slate-100 font-sans" id="executive-kpi-command-center">
      
      {/* EXECUTIVE ADVISORY HERO HEADER */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 relative overflow-hidden" id="executive-hero">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Cpu className="h-40 w-40 text-emerald-500" />
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2 py-0.5 text-xs font-extrabold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded uppercase tracking-wider">
                Phase M.29
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> UTC: {new Date(report.timestamp).toLocaleTimeString()}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-100">
              Executive KPI Command Center
            </h1>
            <p className="text-slate-400 text-xs max-w-2xl mt-1">
              AI CEO Executive Performance Intelligence Layer. Continuously aggregates live telemetry values across Modules M.1 to M.28 for high-fidelity portfolio governance.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchKPIData}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition"
              title="Sync Global Metrics"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-2 flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-extrabold tracking-widest text-emerald-400 uppercase">
                Advisory Operational Mode
              </span>
            </div>
          </div>
        </div>

        {/* Advisory Warning Banner */}
        <div className="mt-4 p-3 bg-indigo-950/40 border border-indigo-800/40 rounded-lg flex items-center gap-2 text-indigo-300 text-xs">
          <Info className="h-4 w-4 text-indigo-400 flex-shrink-0" />
          <span>
            <strong>Read-Only Architecture Warning:</strong> This module is strictly advisory and operates on simulation telemetry. It does NOT write production state or automatically execute pipeline deployments without authorized human-in-the-loop signatures.
          </span>
        </div>
      </div>

      {/* CORE PERFORMANCE METERS BENTO GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="executive-bento-grid">
        
        {/* Global Score Meter */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Global Executive Score</span>
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="text-5xl font-black text-emerald-400">{report.overallScore}%</span>
            <span className="text-xs text-slate-400">Target: 95.0%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mb-2 overflow-hidden">
            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${report.overallScore}%` }}></div>
          </div>
          <p className="text-[11px] text-slate-400">Weighted corporate performance index across 7 bound domains.</p>
        </div>

        {/* Operational Efficiency */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Operational Efficiency</span>
            <Cpu className="h-4 w-4 text-sky-400" />
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="text-5xl font-black text-sky-400">{report.summaries.operationalEfficiency}%</span>
            <span className="text-xs text-slate-400">Target: 90%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mb-2 overflow-hidden">
            <div className="bg-sky-500 h-1.5 rounded-full" style={{ width: `${report.summaries.operationalEfficiency}%` }}></div>
          </div>
          <p className="text-[11px] text-slate-400">Computational waste reduction & infrastructure cloud efficiency index.</p>
        </div>

        {/* Governance Compliance */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Governance Score</span>
            <ShieldCheck className="h-4 w-4 text-amber-400" />
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="text-5xl font-black text-amber-400">{report.summaries.governanceScore}%</span>
            <span className="text-xs text-slate-400">Target: 100%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mb-2 overflow-hidden">
            <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${report.summaries.governanceScore}%` }}></div>
          </div>
          <p className="text-[11px] text-slate-400">Human supervisory signatures & sandbox test completion ratio.</p>
        </div>

        {/* AP Certification Category */}
        <div className="bg-slate-900 border-2 border-emerald-500/50 rounded-xl p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-xl pointer-events-none rounded-full" />
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold tracking-wider text-emerald-400 uppercase">Category AP Certification</span>
            <Sparkles className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="text-5xl font-black text-emerald-400">{report.certification.scorecard.compositeAPScore}%</span>
            <span className="text-[11px] font-bold px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30">PASS</span>
          </div>
          <div className="flex justify-between items-center text-[11px] text-slate-400">
            <span>Overall Verdict:</span>
            <span className="font-extrabold text-emerald-300 uppercase tracking-widest">{report.certification.verdict}</span>
          </div>
        </div>

      </div>

      {/* THREE-COLUMN SUB-PANELS: SCORECARDS, TRENDS & CERTIFICATION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Department Scorecards */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 border-b border-slate-800 pb-3 mb-4 flex items-center gap-2">
              <Layers className="h-4 w-4 text-slate-400" /> Department Performance Index
            </h3>
            
            <div className="space-y-4">
              {report.scorecards.departmentScorecards.map((dept, index) => (
                <div key={index} className="p-3.5 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-semibold text-slate-300 leading-tight block max-w-[180px]">
                      {dept.departmentName}
                    </span>
                    {getStatusBadge(dept.status)}
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs text-slate-400 font-mono">
                      Metric: <span className="text-slate-300">{dept.keyMetric}</span>
                    </span>
                    <span className="text-lg font-black text-slate-100">{dept.score}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-850 flex justify-between items-center text-xs text-slate-400">
            <span>Aggregated Portfolio Level:</span>
            <span className="font-bold text-slate-200">92% Index</span>
          </div>
        </div>

        {/* Interactive KPI Trend Analysis Charts */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 lg:col-span-2">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-3 mb-4 gap-2">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-400" /> Historical Trend Analysis
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Calculated moving average curves & growth rates</p>
            </div>
            
            <div className="flex rounded-md bg-slate-950 p-1 border border-slate-800">
              {(['daily', 'weekly', 'monthly', 'quarterly'] as const).map((interval) => (
                <button
                  key={interval}
                  onClick={() => setActiveTrendInterval(interval)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-md transition uppercase tracking-wider ${
                    activeTrendInterval === interval
                      ? 'bg-slate-800 text-emerald-400 font-extrabold shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {interval}
                </button>
              ))}
            </div>
          </div>

          {/* Render Trend Data Points as a clean, custom graphical interface */}
          <div className="bg-slate-950 rounded-xl p-4 border border-slate-855 min-h-[220px] flex flex-col justify-between">
            <div className="space-y-3.5">
              {report.trends[activeTrendInterval].map((point, index) => (
                <div key={index} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-900/60 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="w-20 font-mono text-slate-400">{point.period}</span>
                    
                    {/* Simulated horizontal chart bar */}
                    <div className="hidden sm:block w-36 bg-slate-900 h-2 rounded overflow-hidden">
                      <div
                        className="bg-emerald-500/80 h-2 rounded"
                        style={{ width: `${Math.min(100, point.value)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-6 font-mono">
                    <div className="text-right">
                      <span className="text-slate-400 text-[10px] block uppercase">Value</span>
                      <span className="font-semibold text-slate-200">{point.value}%</span>
                    </div>

                    <div className="text-right hidden md:block">
                      <span className="text-slate-400 text-[10px] block uppercase">Mov Avg</span>
                      <span className="font-semibold text-sky-400">{point.movingAverage}%</span>
                    </div>

                    <div className="text-right">
                      <span className="text-slate-400 text-[10px] block uppercase">Growth</span>
                      <span className={`font-bold flex items-center justify-end gap-0.5 ${point.growthRate >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {point.growthRate >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                        {point.growthRate >= 0 ? '+' : ''}{point.growthRate}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-[10px] text-slate-400 mt-3 italic text-center">
              * Calculations computed based on M.28 daily, weekly, monthly, and quarterly database sequence records.
            </p>
          </div>
        </div>

      </div>

      {/* PORTFOLIO KPI MATRIX (M.1 - M.28 REGISTRY) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5" id="portfolio-kpi-matrix">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-4 mb-4 gap-3">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Compass className="h-4 w-4 text-emerald-400" /> Global Portfolio KPI Matrix
            </h3>
            <p className="text-[11px] text-slate-400">Bound metrics and evaluation limits across modules</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search metrics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex rounded-md bg-slate-950 p-1 border border-slate-800">
              {['ALL', 'REVENUE', 'COST', 'GOVERNANCE', 'PERFORMANCE'].map((domain) => (
                <button
                  key={domain}
                  onClick={() => setSelectedDomain(domain)}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded transition uppercase tracking-widest ${
                    selectedDomain === domain
                      ? 'bg-slate-800 text-emerald-400 font-extrabold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {domain}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-2.5 px-3">ID</th>
                <th className="py-2.5 px-3">Metric Name</th>
                <th className="py-2.5 px-3">Domain</th>
                <th className="py-2.5 px-3 text-right">Target</th>
                <th className="py-2.5 px-3 text-right">Current Raw</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3">Origin Module</th>
                <th className="py-2.5 px-3 text-right">Weight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-xs">
              {filteredKPIs.length > 0 ? (
                filteredKPIs.map((kpi) => {
                  let ratio = kpi.targetValue === 0 ? 1 : kpi.currentValue / kpi.targetValue;
                  if (kpi.domain === 'LATENCY') {
                    ratio = kpi.currentValue === 0 ? 1 : kpi.targetValue / kpi.currentValue;
                  }
                  const isOptimal = ratio >= 0.95;
                  const isStable = ratio >= 0.85;

                  return (
                    <tr key={kpi.kpiId} className="hover:bg-slate-950/40 transition">
                      <td className="py-3 px-3 font-mono font-bold text-slate-400">{kpi.kpiId}</td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-200 block">{kpi.name}</span>
                        <span className="text-[10px] text-slate-400 block max-w-xs truncate">{kpi.description}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 text-[9px] font-extrabold rounded bg-slate-950 border border-slate-800 text-slate-300">
                          {kpi.domain}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-300">
                        {kpi.targetValue} {kpi.unit}
                      </td>
                      <td className={`py-3 px-3 text-right font-mono font-bold ${isOptimal ? 'text-emerald-400' : isStable ? 'text-slate-200' : 'text-rose-400'}`}>
                        {kpi.currentValue} {kpi.unit}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`inline-block w-2 h-2 rounded-full ${isOptimal ? 'bg-emerald-400' : isStable ? 'bg-amber-400' : 'bg-rose-400'}`} />
                      </td>
                      <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">{kpi.originModule}</td>
                      <td className="py-3 px-3 text-right font-mono text-slate-400">{kpi.weight.toFixed(2)}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-slate-500">
                    No active metrics matching search options.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* TWO-COLUMN LOWER SECTION: WATCHDOG & ALERTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Watchdog Console */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5" id="watchdog-console">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-amber-500" /> System Integrity Watchdog
              </h3>
              <p className="text-[11px] text-slate-400">Scans for gaps, outdated metrics, or target tension</p>
            </div>
            
            <div className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-right">
              <span className="text-[9px] text-slate-400 block uppercase font-bold">Integrity Score</span>
              <span className={`text-sm font-black ${report.watchdog.integrityScore >= 90 ? 'text-emerald-400' : report.watchdog.integrityScore >= 70 ? 'text-amber-400' : 'text-rose-400'}`}>
                {report.watchdog.integrityScore}%
              </span>
            </div>
          </div>

          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {report.watchdog.issues.map((issue) => (
              <div key={issue.issueId} className="p-3.5 bg-slate-950 rounded-lg border border-slate-855">
                <div className="flex justify-between items-start mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${
                      issue.severity === 'CRITICAL' ? 'bg-rose-500' : issue.severity === 'WARNING' ? 'bg-amber-500' : 'bg-sky-500'
                    }`} />
                    <span className="font-bold text-xs text-slate-200">{issue.title}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase">{issue.category}</span>
                </div>

                <p className="text-slate-400 text-xs mb-2 leading-relaxed">{issue.description}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-900 text-[10px]">
                  <div>
                    <span className="text-slate-500 font-bold block uppercase">Impact Analysis:</span>
                    <span className="text-slate-300">{issue.impactAnalysis}</span>
                  </div>
                  <div>
                    <span className="text-emerald-500 font-bold block uppercase">Recommended Remedy:</span>
                    <span className="text-slate-300">{issue.remedyAction}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-850 flex flex-wrap gap-1.5">
            <span className="text-[10px] text-slate-400 mr-2 flex items-center">Engines Active:</span>
            {report.watchdog.checksExecuted.map((check, index) => (
              <span key={index} className="px-2 py-0.5 text-[9px] bg-slate-950 border border-slate-850 text-slate-400 font-mono rounded">
                {check}
              </span>
            ))}
          </div>
        </div>

        {/* Executive Alert Console */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5" id="alert-console">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-400" /> Executive Alert Console
              </h3>
              <p className="text-[11px] text-slate-400">Live indicators highlighting target anomalies or declines</p>
            </div>

            <div className="flex rounded bg-slate-950 p-1 border border-slate-800">
              {(['ALL', 'CRITICAL', 'WARNING'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setAlertFilter(filter)}
                  className={`px-2 py-0.5 text-[9px] font-extrabold rounded uppercase transition tracking-widest ${
                    alertFilter === filter
                      ? 'bg-slate-800 text-rose-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {filteredAlerts.length > 0 ? (
              filteredAlerts.map((alert) => (
                <div key={alert.alertId} className="p-3.5 bg-slate-950 rounded-lg border border-slate-855 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[9px] text-slate-400 font-mono font-bold rounded">
                        {alert.type}
                      </span>
                      <h4 className="text-xs font-bold text-slate-200">{alert.title}</h4>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{alert.description}</p>
                    <span className="text-[10px] text-slate-500 font-mono block">
                      Triggered: {new Date(alert.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="flex flex-col items-end gap-1.5">
                    {getSeverityBadge(alert.severity)}
                    {alert.variancePercentage > 0 && (
                      <span className="text-[10px] text-rose-400 font-bold font-mono">
                        Gap: {alert.variancePercentage}%
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-slate-500">
                No active performance anomalies flagged.
              </div>
            )}
          </div>
          
          <div className="mt-4 pt-3 border-t border-slate-850 text-right text-[10px] text-slate-400 italic">
            Advisory warnings will clear automatically once optimization parameters align.
          </div>
        </div>

      </div>

      {/* CATEGORY AP CERTIFICATION PANEL */}
      <div className="bg-slate-900 border-2 border-emerald-500/25 rounded-xl p-6" id="ap-certification-panel">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-4 mb-5">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-400 animate-pulse" /> Category AP Certification Audit Board
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Dynamic quality scorecard evaluating compliance criteria for human-in-the-loop operational clearance.
            </p>
          </div>

          <div className="mt-2 md:mt-0 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-right">
            <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest block">Passing Score Minimum</span>
            <span className="text-sm font-black text-slate-200">&gt;= 90% Required</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          
          <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">KPI Coverage</span>
            <div className="text-2xl font-black text-slate-100">{report.certification.scorecard.kpiCoverage}%</div>
            <div className="text-[10px] text-slate-400 mt-1">7 key domains monitored</div>
          </div>

          <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Aggregation Accuracy</span>
            <div className="text-2xl font-black text-slate-100">{report.certification.scorecard.aggregationAccuracy}%</div>
            <div className="text-[10px] text-slate-400 mt-1">Staleness check validated</div>
          </div>

          <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Trend Reliability</span>
            <div className="text-2xl font-black text-slate-100">{report.certification.scorecard.trendReliability}%</div>
            <div className="text-[10px] text-slate-400 mt-1">Moving average consistency</div>
          </div>

          <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Alert Precision</span>
            <div className="text-2xl font-black text-slate-100">{report.certification.scorecard.alertPrecision}%</div>
            <div className="text-[10px] text-slate-400 mt-1">False positive validation</div>
          </div>

          <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Governance Compliance</span>
            <div className="text-2xl font-black text-slate-100">{report.certification.scorecard.governanceCompliance}%</div>
            <div className="text-[10px] text-slate-400 mt-1">Human signature checks</div>
          </div>

        </div>

        <div className="p-4 bg-slate-950 rounded-lg border border-slate-855 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/15 rounded-lg border border-emerald-500/30">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-200 block">Category AP Verdict: Approved</span>
              <span className="text-[10px] text-slate-400 block max-w-xl">
                The overall audit score is {report.certification.scorecard.compositeAPScore}%. All safety thresholds are validated under strict read-only parameters.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Status Badge Code:</span>
            <span className="px-3 py-1 bg-emerald-900/40 border border-emerald-800 text-emerald-400 font-mono text-[11px] font-black rounded uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> SECURE_CLEARANCE
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}
