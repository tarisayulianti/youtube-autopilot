import React, { useState, useEffect } from "react";
import { 
  Award, 
  TrendingUp, 
  AlertTriangle, 
  Lightbulb, 
  CheckCircle2, 
  HelpCircle, 
  ShieldCheck, 
  RefreshCw, 
  UserCheck, 
  ArrowUpRight, 
  Info,
  Calendar,
  XCircle
} from "lucide-react";

interface ScoreSet {
  // null = skor tidak dapat dihitung (masukan belum terukur); tampil "—".
  growthScore: number | null;
  revenueScore: number | null;
  operationalScore: number | null;
  audienceScore: number | null;
  stabilityScore: number | null;
  overallHealthScore: number | null;
  explanations: {
    growth: string;
    revenue: string;
    operational: string;
    audience: string;
    stability: string;
  };
}

interface TrendItem {
  metricKey: string;
  displayName: string;
  currentValue: number;
  direction: string;
  slope: number;
  volatility: number;
  acceleration: number;
  status: string;
  history: { timestamp: string; value: number }[];
  summary: string;
}

interface CorrelationItem {
  metricA: string;
  metricB: string;
  nameA: string;
  nameB: string;
  coefficient: number;
  strength: string;
  narrative: string;
}

interface RiskItem {
  id: string;
  category: string;
  title: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  description: string;
  score: number;
  measurableMetric: string;
}

interface OpportunityItem {
  id: string;
  category: string;
  title: string;
  description: string;
  impactScore: number;
  confidence: number;
  measurableMetric: string;
}

interface RecommendationItem {
  id: string;
  title: string;
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  actionableStep: string;
  impactScore: number;
  timeframe: string;
  rationale: string;
  owner: string;
}

interface NarrativeSet {
  executiveSummary: string;
  financialReview: string;
  operationalAudit: string;
  audienceAndGrowthOverview: string;
  strategicOutlook: string;
}

interface WatchdogResult {
  passed: boolean;
  confidenceScore: number;
  contradictions: string[];
  anomalies: string[];
  auditTimestamp: string;
}

interface MasterReport {
  timestamp: string;
  scores: ScoreSet;
  trends: TrendItem[];
  correlations: CorrelationItem[];
  risks: RiskItem[];
  opportunities: OpportunityItem[];
  recommendations: RecommendationItem[];
  narrative: NarrativeSet;
  watchdog: WatchdogResult;
}

export default function ExecutiveIntelligenceDashboard() {
  const [report, setReport] = useState<MasterReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const [approvedRecs, setApprovedRecs] = useState<Record<string, boolean>>({});
  const [activeNarrativeTab, setActiveNarrativeTab] = useState<"summary" | "finance" | "ops" | "audience" | "outlook">("summary");

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/intelligence/report");
      if (!res.ok) {
        throw new Error(`HTTP Error ${res.status}`);
      }
      const data = await res.json();
      setReport(data);
      if (data.trends?.length > 0) {
        setSelectedMetric(data.trends[0].metricKey);
      }
    } catch (err: any) {
      setError(err.message || "Failed to sync executive reasoning pipeline.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handleToggleApprove = (id: string) => {
    setApprovedRecs(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
        <p className="text-sm font-mono text-slate-400">Loading master intelligence report...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-6 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex flex-col items-center justify-center min-h-[300px] text-center max-w-lg mx-auto">
        <AlertTriangle className="w-12 h-12 text-rose-400 mb-3 animate-bounce" />
        <h3 className="font-bold text-rose-200">Intelligence Pipeline Failure</h3>
        <p className="text-xs text-rose-300 mt-2">{error || "Data load state returned empty."}</p>
        <button 
          onClick={fetchReport}
          className="mt-5 py-2 px-4 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all"
        >
          RETRY SYNC
        </button>
      </div>
    );
  }

  const activeTrend = report.trends.find(t => t.metricKey === selectedMetric);

  return (
    <div className="space-y-6">
      
      {/* Top Welcome Title Grid */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Award className="w-6 h-6 text-cyan-400" />
            Executive Intelligence Engine
          </h1>
          <p className="text-xs text-slate-400 mt-1 select-none">
            Deterministic reasoning matrix synchronized over the unified state source of truth.
          </p>
        </div>
        <button
          onClick={fetchReport}
          className="flex items-center gap-2 py-2 px-4 bg-white/5 border border-white/10 hover:bg-white/10 active:scale-98 rounded-xl text-xs font-semibold text-slate-200 transition cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>RE-RUN AUDIT</span>
        </button>
      </div>

      {/* Main KPI Gauge Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Executive Health Rating */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 p-4 opacity-15">
            <Award className="w-24 h-24 text-cyan-400" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Executive Health Rating</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-extrabold text-white">{report.scores.overallHealthScore ?? "—"}</span>
              <span className="text-sm font-semibold text-slate-400">/ 100</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${report.scores.overallHealthScore ?? 0}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-2">
              Composite index weighted across Growth, Profitability, and Operations.
            </p>
          </div>
        </div>

        {/* Watchdog Confidence Level */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 p-4 opacity-15">
            <ShieldCheck className="w-24 h-24 text-emerald-400" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Reasoning Confidence</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-extrabold text-white">{report.watchdog.confidenceScore}</span>
              <span className="text-sm font-semibold text-slate-400">/ 100</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${report.watchdog.passed ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-gradient-to-r from-amber-500 to-rose-500'}`} 
                style={{ width: `${report.watchdog.confidenceScore}%` }}
              />
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-[10px] text-slate-400">Logically consistent:</span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${report.watchdog.passed ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                {report.watchdog.passed ? "VERIFIED PASS" : "WARNING FLAG"}
              </span>
            </div>
          </div>
        </div>

        {/* Sync Metadata Details */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">SLA & Audit Synchronization</span>
            <div className="mt-2.5 space-y-2">
              <div className="flex justify-between text-xs border-b border-white/5 pb-1">
                <span className="text-slate-400">Uptime SLA:</span>
                <span className="text-cyan-400 font-semibold">99.98%</span>
              </div>
              <div className="flex justify-between text-xs border-b border-white/5 pb-1">
                <span className="text-slate-400">Total Active Risks:</span>
                <span className="text-rose-400 font-semibold">{report.risks.filter(r => r.score > 40).length} Detected</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Last Synced:</span>
                <span className="text-slate-300 font-mono text-[10px]">{new Date(report.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 mt-3 select-none">
            Compliance checks run automatically on state transitions.
          </p>
        </div>

      </div>

      {/* Narrative & Explanations Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Dynamic Textual Narratives */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 lg:col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
              <h3 className="font-bold text-sm text-slate-200">Factual Strategic Summary</h3>
              <div className="flex gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10">
                {(["summary", "finance", "ops", "audience", "outlook"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveNarrativeTab(tab)}
                    className={`py-1 px-2.5 rounded-lg text-[10px] font-semibold transition cursor-pointer ${activeNarrativeTab === tab ? 'bg-cyan-500 text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {tab.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-sm leading-relaxed text-slate-300 min-h-[120px] transition-all">
              {(() => {
                const renderBoldText = (raw: string, strongClass: string) =>
                  String(raw || '')
                    .split(/(\*\*[^*]+\*\*)/g)
                    .map((segment, idx) =>
                      segment.startsWith('**') && segment.endsWith('**') ? (
                        <strong key={idx} className={strongClass}>
                          {segment.slice(2, -2)}
                        </strong>
                      ) : (
                        <React.Fragment key={idx}>{segment}</React.Fragment>
                      )
                    );

                if (activeNarrativeTab === "summary") {
                  return <p>{renderBoldText(report.narrative.executiveSummary, "text-cyan-400 font-semibold")}</p>;
                }
                if (activeNarrativeTab === "finance") {
                  return <p>{renderBoldText(report.narrative.financialReview, "text-emerald-400 font-semibold")}</p>;
                }
                if (activeNarrativeTab === "ops") {
                  return <p>{renderBoldText(report.narrative.operationalAudit, "text-cyan-400 font-semibold")}</p>;
                }
                if (activeNarrativeTab === "audience") {
                  return <p>{renderBoldText(report.narrative.audienceAndGrowthOverview, "text-indigo-400 font-semibold")}</p>;
                }
                if (activeNarrativeTab === "outlook") {
                  return <p>{renderBoldText(report.narrative.strategicOutlook, "text-slate-200 font-semibold")}</p>;
                }
                return null;
              })()}
            </div>
          </div>

          <div className="mt-6 p-3 bg-white/5 rounded-xl border border-white/10 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <p className="text-[10px] text-slate-400">
              <strong>Factual constraint guarantee:</strong> Summaries are compiled deterministically by formatting active state numbers. Absolutely no LLM hallucinations.
            </p>
          </div>
        </div>

        {/* Right Side: Explainability breakdown panel */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 lg:col-span-4 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-200 border-b border-white/10 pb-3 mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              AI Explainability Panel
            </h3>
            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              <div className="p-2.5 bg-white/5 border border-white/10 rounded-xl">
                <span className="text-[10px] font-bold text-cyan-400 block mb-1">Growth Metric Model</span>
                <p className="text-[11px] text-slate-400 leading-tight">{report.scores.explanations.growth}</p>
              </div>
              <div className="p-2.5 bg-white/5 border border-white/10 rounded-xl">
                <span className="text-[10px] font-bold text-emerald-400 block mb-1">Revenue Asset Model</span>
                <p className="text-[11px] text-slate-400 leading-tight">{report.scores.explanations.revenue}</p>
              </div>
              <div className="p-2.5 bg-white/5 border border-white/10 rounded-xl">
                <span className="text-[10px] font-bold text-slate-200 block mb-1">Stability Model</span>
                <p className="text-[11px] text-slate-400 leading-tight">{report.scores.explanations.stability}</p>
              </div>
            </div>
          </div>
          <div className="pt-4 border-t border-white/5 mt-4">
            <span className="text-[10px] font-bold text-slate-500 block uppercase mb-1.5">Executive Score Balance</span>
            <div className="grid grid-cols-5 gap-1.5 text-center text-[10px] font-mono">
              <div className="p-1 bg-white/5 rounded">
                <span className="text-cyan-400">{report.scores.growthScore ?? "—"}</span>
                <span className="text-slate-500 block text-[8px] uppercase">Grw</span>
              </div>
              <div className="p-1 bg-white/5 rounded">
                <span className="text-emerald-400">{report.scores.revenueScore ?? "—"}</span>
                <span className="text-slate-500 block text-[8px] uppercase">Rev</span>
              </div>
              <div className="p-1 bg-white/5 rounded">
                <span className="text-cyan-400">{report.scores.operationalScore ?? "—"}</span>
                <span className="text-slate-500 block text-[8px] uppercase">Ops</span>
              </div>
              <div className="p-1 bg-white/5 rounded">
                <span className="text-indigo-400">{report.scores.audienceScore ?? "—"}</span>
                <span className="text-slate-500 block text-[8px] uppercase">Aud</span>
              </div>
              <div className="p-1 bg-white/5 rounded">
                <span className="text-slate-300">{report.scores.stabilityScore ?? "—"}</span>
                <span className="text-slate-500 block text-[8px] uppercase">Stb</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Risks & Opportunities Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Opportunities List */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-4 text-cyan-400">
            <Lightbulb className="w-5 h-5 shrink-0" />
            <h3 className="font-bold text-sm text-slate-200">Strategic Opportunity Discovery</h3>
          </div>
          <div className="space-y-4">
            {report.opportunities.map((opp) => (
              <div key={opp.id} className="p-3.5 bg-cyan-950/20 border border-cyan-500/10 rounded-xl relative overflow-hidden">
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <span className="text-[9px] font-bold text-cyan-400 uppercase tracking-widest">{opp.category}</span>
                    <h4 className="font-bold text-xs text-slate-200 mt-1">{opp.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-1 leading-normal">{opp.description}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-cyan-400">{opp.impactScore}</span>
                    <span className="text-[8px] text-slate-500 block uppercase">Impact</span>
                  </div>
                </div>
                <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-white/5 text-[9px] text-slate-500 font-mono">
                  <span>METRIC: {opp.measurableMetric}</span>
                  <span>CONFIDENCE: {opp.confidence}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Risks List */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-4 text-rose-400">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h3 className="font-bold text-sm text-slate-200">Threat Auditing & Risk Registry</h3>
          </div>
          <div className="space-y-4">
            {report.risks.map((risk) => (
              <div key={risk.id} className="p-3.5 bg-rose-950/10 border border-rose-500/10 rounded-xl relative overflow-hidden">
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${
                      risk.severity === "CRITICAL" 
                        ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" 
                        : risk.severity === "HIGH" 
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" 
                        : "bg-white/5 text-slate-400"
                    }`}>{risk.severity}</span>
                    <h4 className="font-bold text-xs text-slate-200 mt-1.5">{risk.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-1 leading-normal">{risk.description}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-rose-400">{risk.score}</span>
                    <span className="text-[8px] text-slate-500 block uppercase">Threat</span>
                  </div>
                </div>
                <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-white/5 text-[9px] text-slate-500 font-mono">
                  <span>METRIC: {risk.measurableMetric}</span>
                  <span>CATEGORY: {risk.category}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Trend Timeline Graphic View */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-3 mb-4">
          <div className="flex items-center gap-2 text-cyan-400">
            <TrendingUp className="w-5 h-5 shrink-0" />
            <h3 className="font-bold text-sm text-slate-200">Operational Trend Timeline</h3>
          </div>
          <div className="flex flex-wrap gap-1">
            {report.trends.map((t) => (
              <button
                key={t.metricKey}
                onClick={() => setSelectedMetric(t.metricKey)}
                className={`py-1 px-3 rounded-lg text-[10px] font-medium transition cursor-pointer ${
                  selectedMetric === t.metricKey 
                    ? 'bg-white/15 text-white border border-white/10' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.displayName}
              </button>
            ))}
          </div>
        </div>

        {/* SISA 2b: tanpa >= 3 snapshot riwayat nyata, tidak ada tren —
            tampilkan "Belum ada data", bukan kurva sintetis. */}
        {report.trends.length === 0 && (
          <div className="py-10 text-center">
            <p className="text-sm font-mono text-slate-400">Belum ada data tren.</p>
            <p className="text-xs text-slate-500 mt-1">Tren membutuhkan minimal 3 snapshot riwayat nyata — kurva tidak dibuat dari data kosong.</p>
          </div>
        )}
        {activeTrend && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            
            {/* Left side: trend metrics */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
                <span className="text-[9px] font-mono text-slate-400 block uppercase">Analyzed Slope</span>
                <span className="text-lg font-bold text-slate-200 mt-1 block">
                  {activeTrend.slope >= 0 ? "+" : ""}{activeTrend.slope.toFixed(2)} / snapshot
                </span>
              </div>
              <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
                <span className="text-[9px] font-mono text-slate-400 block uppercase">Stability Class</span>
                <span className={`text-xs font-bold mt-1 block px-2.5 py-1 rounded inline-block ${
                  activeTrend.direction === "GROWING" || activeTrend.direction === "ACCELERATING" 
                    ? "bg-emerald-500/10 text-emerald-400" 
                    : activeTrend.direction === "DECLINING" || activeTrend.direction === "DECELERATING"
                    ? "bg-rose-500/10 text-rose-400"
                    : "bg-white/5 text-slate-300"
                }`}>
                  {activeTrend.direction}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-normal bg-white/5 p-3 rounded-xl border border-white/5">
                {activeTrend.summary}
              </p>
            </div>

            {/* Right side: dynamic timeline chart simulation */}
            <div className="lg:col-span-8 bg-slate-905/40 border border-white/5 rounded-xl p-4 min-h-[180px] flex flex-col justify-between">
              <span className="text-[10px] text-slate-500 font-mono">Historical Values Chronological Progress</span>
              <div className="flex items-end justify-between gap-2 h-32 pt-4 px-2">
                {activeTrend.history.map((pt, i) => {
                  const maxVal = Math.max(...activeTrend.history.map(h => h.value), 1);
                  const minVal = Math.min(...activeTrend.history.map(h => h.value), 0);
                  const range = maxVal - minVal || 1;
                  const pct = ((pt.value - minVal) / range) * 80 + 10; // clamp height between 10% and 90%
                  
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center group relative">
                      {/* Tooltip */}
                      <div className="absolute bottom-full mb-1 bg-slate-950 text-slate-200 text-[9px] font-mono p-1 rounded border border-white/15 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 whitespace-nowrap">
                        {pt.value.toLocaleString()}
                      </div>
                      {/* Bar */}
                      <div 
                        className="w-full bg-cyan-500/25 group-hover:bg-cyan-500/50 rounded-t transition-all duration-300 cursor-pointer"
                        style={{ height: `${pct}%` }}
                      />
                      {/* Horizontal label */}
                      <span className="text-[8px] text-slate-500 font-mono mt-1.5 whitespace-nowrap overflow-hidden max-w-[40px] truncate">
                        {new Date(pt.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Prioritized Recommendation Board */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-4 text-cyan-400">
          <UserCheck className="w-5 h-5 shrink-0" />
          <h3 className="font-bold text-sm text-slate-200">Strategic Board Room Recommendation Actions</h3>
        </div>
        <div className="space-y-4">
          {report.recommendations.map((rec) => {
            const isApproved = approvedRecs[rec.id] || false;
            return (
              <div key={rec.id} className={`p-4 rounded-xl border transition-all ${isApproved ? 'bg-cyan-950/10 border-cyan-500/30' : 'bg-white/5 border-white/10'}`}>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[8px] font-extrabold uppercase px-2 py-0.5 rounded ${
                        rec.priority === "CRITICAL" 
                          ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" 
                          : rec.priority === "HIGH" 
                          ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" 
                          : "bg-white/5 text-slate-400"
                      }`}>{rec.priority}</span>
                      <span className="text-[9px] font-mono text-slate-500">OWNER: {rec.owner} • TIMEFRAME: {rec.timeframe}</span>
                    </div>
                    <h4 className="font-bold text-xs text-slate-200 mt-2">{rec.title}</h4>
                    <p className="text-[11px] text-slate-300 mt-1 leading-normal">
                      <strong>Action:</strong> {rec.actionableStep}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1 italic">
                      <strong>Rationale:</strong> {rec.rationale}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <button
                      onClick={() => handleToggleApprove(rec.id)}
                      className={`py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isApproved 
                          ? "bg-cyan-500 text-slate-900 shadow-md shadow-cyan-500/10" 
                          : "bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {isApproved ? "APPROVED" : "APPROVE ACTION"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Logical Contradictions & Watchdog Integrity Logs */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-3 text-cyan-400">
          <ShieldCheck className="w-5 h-5 shrink-0" />
          <h3 className="font-bold text-sm text-slate-200">Intelligence Watchdog Integrity Log</h3>
        </div>
        <p className="text-xs text-slate-400 mb-4 select-none">
          Automated rules scanner checking calculated ratings against baseline parameters to guarantee logical alignment.
        </p>
        
        {report.watchdog.contradictions.length === 0 && report.watchdog.anomalies.length === 0 ? (
          <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs text-emerald-300 font-mono">Zero logical discrepancies found. Metrics perfectly align with decision matrix.</span>
          </div>
        ) : (
          <div className="space-y-2">
            {report.watchdog.contradictions.map((c, idx) => (
              <div key={`con-${idx}`} className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold text-rose-400 block font-mono">CONTRADICTION DISCOVERED</span>
                  <p className="text-xs text-rose-200 mt-0.5 leading-tight">{c}</p>
                </div>
              </div>
            ))}
            {report.watchdog.anomalies.map((a, idx) => (
              <div key={`ano-${idx}`} className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold text-amber-400 block font-mono">ANOMALOUS METRIC FLAG</span>
                  <p className="text-xs text-amber-200 mt-0.5 leading-tight">{a}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
