import React, { useState, useEffect } from "react";
import { MeasurableChartContainer } from "./MeasurableChartContainer";
import { 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Sparkles, 
  ShieldCheck, 
  RefreshCw, 
  ArrowUpRight, 
  ArrowDownRight, 
  Info, 
  Calendar, 
  Search, 
  FileText, 
  Layers, 
  Eye, 
  Shield, 
  Database,
  Sliders,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from "recharts";

// Types matching backend history structures
// Nullable: null = salah satu sisi belum terukur, delta tidak dapat dihitung.
// direction null = belum terukur (bukan FLAT).
interface MetricDelta {
  key: string;
  displayName: string;
  beforeValue: number | null;
  afterValue: number | null;
  absoluteChange: number | null;
  percentageChange: number | null;
  direction: "UPWARD" | "DOWNWARD" | "FLAT" | null;
  velocityPerDay: number | null;
}

interface SchemaStructuralDelta {
  addedPaths: string[];
  removedPaths: string[];
  changedPaths: { path: string; before: any; after: any }[];
}

interface DetailedDeltaReport {
  horizon: string;
  timestampBefore: string;
  timestampAfter: string;
  timeDifferenceDays: number;
  kpiDeltas: MetricDelta[];
  structuralDelta: SchemaStructuralDelta;
}

interface ForecastPoint {
  timestamp: string;
  value: number;
  isForecast?: boolean;
}

interface ForecastResult {
  metricKey: string;
  displayName: string;
  methodUsed: "MOVING_AVERAGE" | "LINEAR_REGRESSION" | "EXPONENTIAL_SMOOTHING";
  historicalPoints: { timestamp: string; value: number }[];
  forecastPoints: { timestamp: string; value: number }[];
  // null = belum terukur (server: tidak cukup data historis).
  confidenceScore: number | null;
  explanation: string;
  rSquared?: number;
  mape?: number;
}

interface HistoricalWatchdogIncident {
  id: string;
  type: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  title: string;
  description: string;
  detectedAt: string;
}

interface WatchdogAuditSummary {
  passed: boolean;
  score: number;
  incidents: HistoricalWatchdogIncident[];
  auditTimestamp: string;
}

interface MasterHistoryReport {
  timestamp: string;
  totalSnapshots: number;
  watchdog: WatchdogAuditSummary;
  deltas: {
    today: DetailedDeltaReport;
    sevenDays: DetailedDeltaReport;
    thirtyDays: DetailedDeltaReport;
  };
  forecasts: {
    mrrLR: ForecastResult;
    mrrES: ForecastResult;
    mrrMA: ForecastResult;
    healthLR: ForecastResult;
  };
}

interface VersionedStateSnapshot {
  versionMetadata: {
    stateVersion: string;
    timestamp: string;
    connectorSource: string;
    changeSummary: string;
    checksum: string;
  };
  state: any;
}

export default function HistoricalIntelligenceDashboard() {
  const [report, setReport] = useState<MasterHistoryReport | null>(null);
  const [snapshots, setSnapshots] = useState<VersionedStateSnapshot[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeHorizon, setActiveHorizon] = useState<"TODAY" | "LAST_7_DAYS" | "LAST_30_DAYS">("LAST_7_DAYS");
  
  // Forecast config
  const [forecastMetric, setForecastMetric] = useState<string>("finance.revenue.monthlyRecurringRevenueMRR");
  const [forecastMethod, setForecastMethod] = useState<"MOVING_AVERAGE" | "LINEAR_REGRESSION" | "EXPONENTIAL_SMOOTHING">("LINEAR_REGRESSION");
  const [forecastResult, setForecastResult] = useState<ForecastResult | null>(null);
  const [forecastLoading, setForecastLoading] = useState<boolean>(false);

  // Snapshot ledger config
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedSnapshotId, setExpandedSnapshotId] = useState<string | null>(null);
  
  // Custom manual snapshot trigger
  const [snapshotSummary, setSnapshotSummary] = useState("");
  const [isCapturing, setIsCapturing] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Fetch initial analytical states
  const loadHistoryData = async () => {
    setLoading(true);
    try {
      const [resReport, resSnaps] = await Promise.all([
        fetch("/api/history/report").then(r => r.json()),
        fetch("/api/history/snapshots").then(r => r.json())
      ]);
      setReport(resReport);
      setSnapshots(resSnaps);
    } catch (err) {
      console.error("Failed to load historical database layers.", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch dynamic forecasts whenever configuration changes
  const loadForecast = async () => {
    setForecastLoading(true);
    try {
      const dispName = forecastMetric === "finance.revenue.monthlyRecurringRevenueMRR" ? "Monthly Recurring Revenue" : "Global Health Score";
      const url = `/api/history/forecast?metricKey=${forecastMetric}&displayName=${encodeURIComponent(dispName)}&method=${forecastMethod}&days=14`;
      const res = await fetch(url).then(r => r.json());
      setForecastResult(res);
    } catch (err) {
      console.error("Forecast synthesis failed.", err);
    } finally {
      setForecastLoading(false);
    }
  };

  useEffect(() => {
    loadHistoryData();
  }, []);

  useEffect(() => {
    loadForecast();
  }, [forecastMetric, forecastMethod, report]);

  // Capture Ad-Hoc Snapshot
  const handleCaptureSnapshot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!snapshotSummary.trim()) return;
    setIsCapturing(true);
    try {
      const response = await fetch("/api/history/snapshots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "manual_executive_console",
          summary: snapshotSummary
        })
      }).then(r => r.json());

      if (response.success) {
        setSuccessBanner(`Snapshot version tag committed: ${response.snapshot.versionMetadata.stateVersion.slice(0, 8)}`);
        setSnapshotSummary("");
        setTimeout(() => setSuccessBanner(null), 6000);
        // Refresh
        await loadHistoryData();
      }
    } catch (err) {
      console.error("Manual snapshot capture failed.", err);
    } finally {
      setIsCapturing(false);
    }
  };

  if (loading || !report) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[400px] text-slate-400">
        <RefreshCw className="w-8 h-8 animate-spin text-cyan-400 mb-3" />
        <p className="text-sm font-mono tracking-widest uppercase">Initializing Historical Intelligence Systems...</p>
      </div>
    );
  }

  // Get active delta report based on activeHorizon
  let currentDeltaReport: DetailedDeltaReport = report.deltas.sevenDays;
  if (activeHorizon === "TODAY") currentDeltaReport = report.deltas.today;
  if (activeHorizon === "LAST_30_DAYS") currentDeltaReport = report.deltas.thirtyDays;

  // Filter snapshots
  const filteredSnapshots = snapshots.filter(snap => {
    const term = searchTerm.toLowerCase();
    return (
      snap.versionMetadata.stateVersion.toLowerCase().includes(term) ||
      snap.versionMetadata.changeSummary.toLowerCase().includes(term) ||
      snap.versionMetadata.connectorSource.toLowerCase().includes(term)
    );
  });

  // Prepare chart data combining past (historical) and future (forecast)
  const chartPoints: (ForecastPoint & { displayTimestamp: string })[] = [];
  if (forecastResult) {
    forecastResult.historicalPoints.forEach(pt => {
      const dt = new Date(pt.timestamp);
      chartPoints.push({
        timestamp: pt.timestamp,
        displayTimestamp: `${dt.getMonth() + 1}/${dt.getDate()}`,
        value: pt.value,
        isForecast: false
      });
    });

    forecastResult.forecastPoints.forEach(pt => {
      const dt = new Date(pt.timestamp);
      chartPoints.push({
        timestamp: pt.timestamp,
        displayTimestamp: `${dt.getMonth() + 1}/${dt.getDate()} (F)`,
        value: pt.value,
        isForecast: true
      });
    });
  }

  return (
    <div className="flex-1 p-6 space-y-6 text-slate-100 max-w-7xl mx-auto">
      {/* Top Breadcrumb Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-widest">
            <Clock className="w-4 h-4 animate-pulse" />
            <span>Layer 6 Enterprise Archival Intelligence</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-1">Enterprise Historical Intelligence</h2>
          <p className="text-slate-400 text-xs mt-0.5">Immutable state ledger auditing, timeline analytics, differential deltas, and deterministic forecasting.</p>
        </div>

        {/* Sync Status Badge */}
        <div className="flex items-center gap-3">
          <button 
            onClick={loadHistoryData}
            className="p-2.5 bg-white/5 hover:bg-white/10 active:scale-95 text-slate-300 rounded-xl border border-white/10 flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refreshed: {new Date(report.timestamp).toLocaleTimeString()}</span>
          </button>
        </div>
      </div>

      {/* SUCCESS BANNER */}
      {successBanner && (
        <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-2xl flex items-start gap-3 text-green-300 text-xs shadow-lg animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold uppercase tracking-wider block mb-0.5">Snapshot Capture Succeeded</span>
            <span>{successBanner}</span>
          </div>
        </div>
      )}

      {/* Grid: Watchdog Audit + Ad-Hoc Snapshot Capture */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Watchdog Status Card */}
        <div className="lg:col-span-7 bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-cyan-400" />
                <h3 className="font-bold text-sm tracking-tight text-white">Historical Watchdog Audit Console</h3>
              </div>
              <div className={`px-2.5 py-1 text-[10px] font-mono border rounded-full font-bold uppercase tracking-widest flex items-center gap-1.5 ${
                report.watchdog.passed 
                  ? "bg-green-500/10 border-green-500/20 text-green-400" 
                  : "bg-red-500/10 border-red-500/20 text-red-400"
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${report.watchdog.passed ? "bg-green-500 animate-pulse" : "bg-red-500 animate-ping"}`}></span>
                <span>{report.watchdog.passed ? "Audit Passed" : "Incident Alerts Raised"}</span>
              </div>
            </div>

            {/* Audit Score Circle & Brief Summary */}
            <div className="flex items-center gap-5 bg-white/5 border border-white/5 rounded-xl p-4 mb-4">
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                {/* Simulated circular progress */}
                <svg className="absolute w-full h-full transform -rotate-90">
                  <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                  <circle cx="32" cy="32" r="28" fill="none" stroke="#22d3ee" strokeWidth="4" 
                    strokeDasharray={`${2 * Math.PI * 28}`}
                    strokeDashoffset={`${2 * Math.PI * 28 * (1 - report.watchdog.score / 100)}`}
                  />
                </svg>
                <span className="font-mono font-bold text-white text-base">{report.watchdog.score}</span>
              </div>
              <div>
                <h4 className="font-semibold text-xs text-slate-200">Historical Integrity Verification Coefficient</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  The cryptographic ledger validation engine analyzed {report.totalSnapshots} state files. {report.watchdog.incidents.length === 0 ? "Zero discrepancies or gaps detected. State-transition correctness matches theoretical bounds." : `Found ${report.watchdog.incidents.length} anomalies tracking history sequence.`}
                </p>
              </div>
            </div>

            {/* Incident Logs */}
            <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
              {report.watchdog.incidents.length === 0 ? (
                <div className="flex items-center gap-2 p-2 bg-green-500/5 text-green-400 text-xs rounded-xl font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Ledger Cryptographic Audit Status: 100% verified. No gaps.</span>
                </div>
              ) : (
                report.watchdog.incidents.map((inc) => (
                  <div key={inc.id} className={`flex items-start gap-2.5 p-2.5 rounded-xl text-xs border ${
                    inc.severity === "CRITICAL" || inc.severity === "HIGH"
                      ? "bg-red-500/5 border-red-500/10 text-red-300"
                      : "bg-amber-500/5 border-amber-500/10 text-amber-300"
                  }`}>
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold truncate">{inc.title}</span>
                        <span className="text-[9px] font-mono opacity-60 bg-white/10 px-1 rounded uppercase tracking-wider">{inc.severity}</span>
                      </div>
                      <p className="text-[11px] opacity-80 mt-0.5 leading-relaxed">{inc.description}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="text-[10px] font-mono text-slate-500 mt-3 pt-3 border-t border-white/5">
            Audit Engine Tag: V-9.4 // Sync Interval Target: 60 minutes
          </div>
        </div>

        {/* Ad-Hoc Snapshot Capture Card */}
        <div className="lg:col-span-5 bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Database className="w-4 h-4 text-cyan-400" />
              <h3 className="font-bold text-sm tracking-tight text-white">Capture Ad-Hoc State Snapshot</h3>
            </div>
            <p className="text-slate-400 text-xs mb-4">
              Commit an immutable archive of the active EnterpriseState. This calculates current cryptographic signatures to lock down values in state progression history.
            </p>

            <form onSubmit={handleCaptureSnapshot} className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono text-cyan-400 uppercase tracking-widest mb-1.5">Audit Action Narrative</label>
                <textarea 
                  value={snapshotSummary}
                  onChange={(e) => setSnapshotSummary(e.target.value)}
                  placeholder="Describe what triggered this manual snapshot (e.g. Ad-hoc verification of financial metrics before Q3 closing)..."
                  className="w-full h-20 px-3 py-2 bg-white/5 hover:bg-white/10 focus:bg-white/10 border border-white/10 focus:border-cyan-400/50 rounded-xl text-xs text-white placeholder-slate-500 outline-none resize-none transition-all"
                  maxLength={180}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isCapturing || !snapshotSummary.trim()}
                className="w-full bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:hover:bg-cyan-500 active:scale-98 text-slate-900 rounded-xl py-2 px-4 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/10"
              >
                {isCapturing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Sealing State...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Trigger Manual Snapshot</span>
                  </>
                )}
              </button>
            </form>
          </div>
          <div className="text-[10px] font-mono text-slate-500 mt-4 leading-normal">
            * Snapshots lock the active state. All downstream analytics instantly incorporate new records.
          </div>
        </div>
      </div>

      {/* SECTION: Comparative Horizon Deltas */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <div>
              <h3 className="font-bold text-sm tracking-tight text-white">Comparative Horizon Delta Explorer</h3>
              <p className="text-slate-400 text-xs mt-0.5">Track growth velocity and absolute KPI movements relative to time-series baselines.</p>
            </div>
          </div>

          {/* Horizon Selection Buttons */}
          <div className="flex gap-1.5 p-1 bg-white/5 rounded-xl border border-white/5">
            {(["TODAY", "LAST_7_DAYS", "LAST_30_DAYS"] as const).map((h) => {
              const label = h === "TODAY" ? "Today (vs 24h ago)" : h === "LAST_7_DAYS" ? "Last 7 Days" : "Last 30 Days";
              const isActive = activeHorizon === h;
              return (
                <button
                  key={h}
                  onClick={() => setActiveHorizon(h)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                    isActive 
                      ? "bg-white/10 text-cyan-400 font-bold" 
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Delta Horizon Metadata */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mb-4 p-3 bg-white/5 rounded-xl border border-white/5 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>Baseline Reference Timestamp:</span>
            <span className="text-slate-200">{new Date(currentDeltaReport.timestampBefore).toLocaleString()}</span>
          </div>
          <div className="hidden md:block text-slate-600">|</div>
          <div>
            <span>Span Length:</span>
            <span className="text-slate-200"> {currentDeltaReport.timeDifferenceDays} Days</span>
          </div>
        </div>

        {/* KPI Deltas Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {currentDeltaReport.kpiDeltas.map((kpi) => {
            const isUp = kpi.direction === "UPWARD";
            const isFlat = kpi.direction === "FLAT";
            const isUnmeasured = kpi.direction == null;

            // Determine styling colors
            const changeColor = isUnmeasured || isFlat ? "text-slate-400" : isUp ? "text-green-400" : "text-red-400";
            const badgeBg = isUnmeasured || isFlat ? "bg-slate-500/10 border-slate-500/10 text-slate-400" : isUp ? "bg-green-500/10 border-green-500/10 text-green-400" : "bg-red-500/10 border-red-500/10 text-red-400";
            const Icon = isUnmeasured || isFlat ? Sparkles : isUp ? ArrowUpRight : ArrowDownRight;

            // Format numbers nicely; null = belum ada data ("—"), bukan 0.
            const formatVal = (val: number | null) => {
              if (val == null) return "—";
              if (kpi.key.includes("Revenue") || kpi.key.includes("MRR")) {
                return `$${val.toLocaleString()}`;
              }
              if (kpi.key.includes("Percent") || kpi.key.includes("Score") || kpi.key.includes("health")) {
                return `${val}%`;
              }
              return val.toLocaleString();
            };

            return (
              <div key={kpi.key} className="bg-white/5 border border-white/5 hover:border-white/10 rounded-xl p-4 transition duration-200">
                <span className="text-[11px] font-mono text-slate-400 truncate block">{kpi.displayName}</span>
                
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-lg font-bold text-white">{formatVal(kpi.afterValue)}</span>
                  <div className={`flex items-center gap-0.5 px-2 py-0.5 text-xs font-mono font-bold border rounded-lg ${badgeBg}`}>
                    <Icon className="w-3 h-3" />
                    <span>{kpi.percentageChange == null || isUnmeasured ? "—" : isFlat ? "0%" : `${isUp ? "+" : ""}${kpi.percentageChange}%`}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span>Previous: {formatVal(kpi.beforeValue)}</span>
                  {!isFlat && kpi.velocityPerDay != null && (
                    <span className="text-[10px] opacity-80">
                      V: {kpi.velocityPerDay > 0 ? "+" : ""}{kpi.velocityPerDay.toFixed(1)}/day
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Structural Delta Subsection */}
        {currentDeltaReport.structuralDelta && (currentDeltaReport.structuralDelta.addedPaths.length > 0 || currentDeltaReport.structuralDelta.changedPaths.length > 0) && (
          <div className="mt-5 p-4 bg-white/5 rounded-xl border border-white/5 text-xs">
            <h4 className="font-bold text-white mb-2 flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-cyan-400">
              <Layers className="w-3.5 h-3.5" />
              <span>Structural State Schema Modulations</span>
            </h4>
            <div className="space-y-2 font-mono">
              {currentDeltaReport.structuralDelta.addedPaths.map(path => (
                <div key={path} className="flex items-center gap-2 text-green-300">
                  <span className="bg-green-500/20 text-green-400 px-1 py-0.5 rounded text-[10px] font-bold">ADDED</span>
                  <span>{path}</span>
                </div>
              ))}
              {currentDeltaReport.structuralDelta.changedPaths.map(change => (
                <div key={change.path} className="flex items-start gap-2 text-slate-300 leading-normal">
                  <span className="bg-cyan-500/20 text-cyan-400 px-1 py-0.5 rounded text-[10px] font-bold shrink-0 mt-0.5">MODIFIED</span>
                  <div className="min-w-0 flex-1">
                    <span className="text-slate-100 font-bold">{change.path}:</span>
                    <span className="text-slate-400 ml-1.5">"{String(change.before).slice(0,35)}" → "{String(change.after).slice(0,35)}"</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SECTION: Deterministic Forecasting Simulator */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400 animate-pulse" />
              <h3 className="font-bold text-sm tracking-tight text-white font-sans">Deterministic Business Forecasting Engine</h3>
            </div>
            <p className="text-slate-400 text-xs mt-0.5">
              Extrapolate operational KPIs over future intervals using proven mathematical models. No stochastic LLMs used.
            </p>

            {/* Selection Controls */}
            <div className="flex flex-wrap gap-4 mt-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">Target Parameter</label>
                <select 
                  value={forecastMetric}
                  onChange={(e) => setForecastMetric(e.target.value)}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white outline-none cursor-pointer"
                >
                  <option className="bg-slate-900 text-slate-100" value="finance.revenue.monthlyRecurringRevenueMRR">Monthly Recurring Revenue (MRR)</option>
                  <option className="bg-slate-900 text-slate-100" value="globalHealthScore">Global Health Score</option>
                  <option className="bg-slate-900 text-slate-100" value="product.engagement.dailyActiveUsersDAU">Daily Active Users (DAU)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">Mathematical Method</label>
                <div className="flex gap-1 bg-white/5 border border-white/10 p-1 rounded-xl">
                  {(["LINEAR_REGRESSION", "EXPONENTIAL_SMOOTHING", "MOVING_AVERAGE"] as const).map(method => (
                    <button
                      key={method}
                      onClick={() => setForecastMethod(method)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
                        forecastMethod === method 
                          ? "bg-white/10 text-cyan-400 font-bold" 
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {method.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Confidence Score Display */}
          {forecastResult && (
            <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex flex-col items-center justify-center text-center lg:w-48 shrink-0">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Confidence Score</span>
              <span className="text-3xl font-extrabold text-cyan-400 mt-1 font-mono">{forecastResult.confidenceScore ?? "—"}{forecastResult.confidenceScore != null ? "%" : ""}</span>

              <div className="mt-2 w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-cyan-400 h-full rounded-full"
                  style={{ width: `${forecastResult.confidenceScore ?? 0}%` }}
                />
              </div>

              <span className="text-[9px] font-mono text-slate-500 mt-2">
                {forecastResult.rSquared !== undefined ? `R² Fit Coefficient: ${forecastResult.rSquared}` : `MAPE Error Rating: ${forecastResult.mape}%`}
              </span>
            </div>
          )}
        </div>

        {/* Forecast Narrative Explanation */}
        {forecastResult && (
          <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs mb-5 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span className="text-slate-300 leading-relaxed font-mono">{forecastResult.explanation}</span>
          </div>
        )}

        {/* Charts Container */}
        <div className="h-[280px] w-full mt-2 relative">
          {forecastLoading ? (
            <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center text-slate-400">
              <RefreshCw className="w-6 h-6 animate-spin text-cyan-400" />
            </div>
          ) : null}

          <MeasurableChartContainer height={320}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartPoints} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="displayTimestamp" stroke="#64748b" style={{ fontSize: "10px", fontFamily: "monospace" }} />
                <YAxis stroke="#64748b" style={{ fontSize: "10px", fontFamily: "monospace" }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "rgba(255,255,255,0.1)", borderRadius: "12px" }}
                  labelStyle={{ color: "#38bdf8", fontWeight: "bold", fontSize: "11px", fontFamily: "monospace" }}
                  itemStyle={{ color: "#ffffff", fontSize: "12px" }}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: "11px", fontFamily: "monospace" }} />
                
                <Line 
                  name="Historical Baseline"
                  type="monotone" 
                  dataKey="value" 
                  stroke="#22d3ee" 
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#22d3ee", strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                  // filter history points only
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </MeasurableChartContainer>
        </div>
        <div className="flex justify-end gap-5 text-[10px] font-mono text-slate-500 mt-2">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-[#22d3ee] rounded-sm"></span> Trailing Time-Series Past</span>
        </div>
      </div>

      {/* SECTION: Immutable Snapshot Ledger */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <div>
              <h3 className="font-bold text-sm tracking-tight text-white">Immutable Snapshot Audit Ledger</h3>
              <p className="text-slate-400 text-xs mt-0.5">Explore full chronological records and cryptographic metadata tags.</p>
            </div>
          </div>

          {/* Search Inputs */}
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search version ID or text..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 hover:bg-white/10 focus:bg-white/10 border border-white/10 focus:border-cyan-400/50 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white placeholder-slate-500 outline-none transition-all"
            />
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-bold">Version ID</th>
                <th className="py-3 px-4 font-bold">Timestamp</th>
                <th className="py-3 px-4 font-bold">Source</th>
                <th className="py-3 px-4 font-bold">Change Narrative Summary</th>
                <th className="py-3 px-4 font-bold text-right">Verification</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody>
              {filteredSnapshots.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 text-xs">
                    No state snapshots found matching search criteria.
                  </td>
                </tr>
              ) : (
                filteredSnapshots.map((snap) => {
                  const isExpanded = expandedSnapshotId === snap.versionMetadata.stateVersion;
                  const dt = new Date(snap.versionMetadata.timestamp);
                  
                  return (
                    <React.Fragment key={snap.versionMetadata.stateVersion}>
                      {/* Base Row */}
                      <tr 
                        onClick={() => setExpandedSnapshotId(isExpanded ? null : snap.versionMetadata.stateVersion)}
                        className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition"
                      >
                        <td className="py-3 px-4 font-bold text-cyan-400">{snap.versionMetadata.stateVersion.slice(0, 8)}</td>
                        <td className="py-3 px-4 text-slate-300">{dt.toLocaleDateString()} {dt.toLocaleTimeString()}</td>
                        <td className="py-3 px-4">
                          <span className="px-1.5 py-0.5 bg-white/5 rounded text-[10px] text-slate-400 uppercase tracking-wider border border-white/5">
                            {snap.versionMetadata.connectorSource}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-200 max-w-xs truncate">{snap.versionMetadata.changeSummary}</td>
                        <td className="py-3 px-4 text-right font-mono text-[10px] text-slate-400">
                          {snap.versionMetadata.checksum ? `${snap.versionMetadata.checksum.slice(0, 8)}...` : "NO_SIG"}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400 inline" /> : <ChevronDown className="w-4 h-4 text-slate-400 inline" />}
                        </td>
                      </tr>

                      {/* Expanded Panel */}
                      {isExpanded && (
                        <tr>
                          <td colSpan={6} className="bg-slate-900/40 p-4 border-b border-white/5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* Metadata list */}
                              <div className="space-y-2 text-xs">
                                <h5 className="font-bold text-white mb-2 font-sans flex items-center gap-1.5 uppercase text-[10px] tracking-wider text-cyan-400">
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  <span>Snapshot Integrity Parameters</span>
                                </h5>
                                <div>
                                  <span className="text-slate-400">Full Version UUID:</span>
                                  <span className="text-slate-200 block font-mono select-all text-[11px]">{snap.versionMetadata.stateVersion}</span>
                                </div>
                                <div>
                                  <span className="text-slate-400">Cryptographic Checksum SHA256:</span>
                                  <span className="text-slate-200 block font-mono select-all text-[11px]">{snap.versionMetadata.checksum || "Uncalculated"}</span>
                                </div>
                                <div>
                                  <span className="text-slate-400">Source Agent/Connector:</span>
                                  <span className="text-slate-200 block">{snap.versionMetadata.connectorSource}</span>
                                </div>
                                <div>
                                  <span className="text-slate-400">Archival ISO-8601 Timestamp:</span>
                                  <span className="text-slate-200 block font-mono">{snap.versionMetadata.timestamp}</span>
                                </div>
                              </div>

                              {/* Snapshot Metric values summary */}
                              <div className="bg-black/20 p-3 rounded-xl border border-white/5">
                                <h5 className="font-bold text-white mb-2 font-sans flex items-center gap-1.5 uppercase text-[10px] tracking-wider text-cyan-400">
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Sealed Core Metric Snapshots</span>
                                </h5>
                                <div className="grid grid-cols-2 gap-2 text-[11px]">
                                  <div className="flex justify-between py-1 border-b border-white/5">
                                    <span className="text-slate-400">Global Health Score:</span>
                                    <span className="text-white font-bold">{snap.state?.globalHealthScore ?? "—"}{snap.state?.globalHealthScore != null ? "%" : ""}</span>
                                  </div>
                                  <div className="flex justify-between py-1 border-b border-white/5">
                                    <span className="text-slate-400">MRR (USD):</span>
                                    <span className="text-white font-bold">{snap.state?.finance?.revenue?.monthlyRecurringRevenueMRR != null ? `$${snap.state.finance.revenue.monthlyRecurringRevenueMRR.toLocaleString()}` : "—"}</span>
                                  </div>
                                  <div className="flex justify-between py-1 border-b border-white/5">
                                    <span className="text-slate-400">Gross Margin:</span>
                                    <span className="text-white font-bold">{snap.state?.finance?.profitability?.grossMarginPercent ?? "—"}{snap.state?.finance?.profitability?.grossMarginPercent != null ? "%" : ""}</span>
                                  </div>
                                  <div className="flex justify-between py-1 border-b border-white/5">
                                    <span className="text-slate-400">Runway (Months):</span>
                                    <span className="text-white font-bold">{snap.state?.finance?.profitability?.runwayMonths ?? "—"}{snap.state?.finance?.profitability?.runwayMonths != null ? "m" : ""}</span>
                                  </div>
                                  <div className="flex justify-between py-1 border-b border-white/5">
                                    <span className="text-slate-400">YouTube Subs:</span>
                                    <span className="text-white font-bold">{snap.state?.marketing?.channels?.youtubeSubscriberCount != null ? snap.state.marketing.channels.youtubeSubscriberCount.toLocaleString() : "—"}</span>
                                  </div>
                                  <div className="flex justify-between py-1 border-b border-white/5">
                                    <span className="text-slate-400">Product DAU:</span>
                                    <span className="text-white font-bold">{snap.state?.product?.engagement?.dailyActiveUsersDAU != null ? snap.state.product.engagement.dailyActiveUsersDAU.toLocaleString() : "—"}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
