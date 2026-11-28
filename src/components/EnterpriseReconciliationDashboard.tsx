import React, { useState, useEffect } from "react";
import { dedupedFetch } from "../utils/api-stream";
import { MeasurableChartContainer } from "./MeasurableChartContainer";
import { 
  GitMerge, 
  AlertTriangle, 
  RefreshCw, 
  CheckCircle2, 
  GitFork, 
  Target,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Activity,
  Layers
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from "recharts";

interface ReconciliationFinding {
  id: string;
  ruleId: string;
  description: string;
  expectedValue: number | string;
  actualValue: number | string;
  delta: number;
  confidence: number;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  rootCauseCandidates: string[];
  timestamp: string;
}

interface ReconciliationAlert {
  id: string;
  findingId: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message: string;
  timestamp: string;
}

interface DependencyGraphEdge {
  source: string;
  target: string;
  category: string;
}

interface ReconciliationSummary {
  reconciliationScore: number;
  timestamp: string;
  rulesEvaluated: number;
  findingCount: number;
  alertCount: number;
}

export default function EnterpriseReconciliationDashboard() {
  const [summary, setSummary] = useState<ReconciliationSummary | null>(null);
  const [findings, setFindings] = useState<ReconciliationFinding[]>([]);
  const [alerts, setAlerts] = useState<ReconciliationAlert[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [dependencyGraph, setDependencyGraph] = useState<DependencyGraphEdge[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [reportData, findingsData, alertsData, historyData] = await Promise.all([
        dedupedFetch("/api/reconciliation/report"),
        dedupedFetch("/api/reconciliation/findings"),
        dedupedFetch("/api/reconciliation/watchdog"),
        dedupedFetch("/api/reconciliation/history")
      ]);

      if (reportData) {
        setSummary({
          reconciliationScore: reportData.reconciliationScore || 0,
          timestamp: reportData.timestamp || new Date().toISOString(),
          rulesEvaluated: reportData.rulesEvaluated || 0,
          findingCount: reportData.findings ? reportData.findings.length : 0,
          alertCount: reportData.activeAlerts ? reportData.activeAlerts.length : 0,
        });
      }
      if (Array.isArray(findingsData)) setFindings(findingsData);
      if (Array.isArray(alertsData)) setAlerts(alertsData);
      if (Array.isArray(historyData)) setHistory(historyData);
      if (reportData && reportData.dependencyGraph) setDependencyGraph(reportData.dependencyGraph);
    } catch (err) {
      console.error("Failed to load reconciliation data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 0.9) return "text-emerald-400";
    if (score >= 0.7) return "text-amber-400";
    return "text-rose-400";
  };
  
  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "CRITICAL": return "bg-rose-500/10 text-rose-400 border border-rose-500/20";
      case "HIGH": return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
      case "MEDIUM": return "bg-blue-500/10 text-blue-400 border border-blue-500/20";
      case "LOW": return "bg-slate-500/10 text-slate-400 border border-slate-500/20";
      default: return "bg-slate-500/10 text-slate-400 border border-slate-500/20";
    }
  };

  if (loading && !summary) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        <RefreshCw className="w-6 h-6 animate-spin mr-3" />
        <span className="font-mono text-sm uppercase tracking-wider">Reconciling Enterprise Data Sources...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-[-50%] left-[-20%] w-[40%] h-[150%] bg-blue-500/10 rounded-full blur-[80px] pointer-events-none"></div>
        <div>
          <span className="py-1 px-3 rounded-full text-[10px] font-bold tracking-widest uppercase bg-blue-500/15 text-blue-400 border border-blue-500/25">
            Executive Intelligence Core
          </span>
          <h1 className="text-xl md:text-2xl font-bold font-sans tracking-tight text-white mt-2">
            Cross-Source Reconciliation
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Validating operational consistency across disconnected SaaS providers before generating executive summaries.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={fetchData}
            className="flex items-center gap-2 py-2 px-4 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Run Reconciliation</span>
          </button>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1.5"><Target className="w-3.5 h-3.5"/> Alignment Score</span>
          <span className={`text-4xl font-extrabold tracking-tighter mt-2 ${getScoreColor(summary?.reconciliationScore || 0)}`}>
            {((summary?.reconciliationScore || 0) * 100).toFixed(1)}%
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1.5"><Layers className="w-3.5 h-3.5"/> Validation Rules</span>
          <span className="text-4xl font-extrabold tracking-tighter text-white mt-2">
            {summary?.rulesEvaluated || 0}
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1.5"><GitFork className="w-3.5 h-3.5"/> Discrepancies</span>
          <span className={`text-4xl font-extrabold tracking-tighter mt-2 ${(summary?.findingCount || 0) > 0 ? "text-amber-400" : "text-emerald-400"}`}>
            {summary?.findingCount || 0}
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5"/> Active Watchdogs</span>
          <span className={`text-4xl font-extrabold tracking-tighter mt-2 ${(summary?.alertCount || 0) > 0 ? "text-rose-400" : "text-emerald-400"}`}>
            {summary?.alertCount || 0}
          </span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Historical Reconciliation Trend */}
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          <div className="mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-400"/> Cross-System Alignment (14 Days)
            </h3>
          </div>
          <div>
            <MeasurableChartContainer height={224}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={9} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={9} tickLine={false} domain={[0, 1]} tickFormatter={v => (v*100).toFixed(0) + '%'} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "12px" }}
                    labelStyle={{ color: "#94a3b8", fontSize: "11px", fontWeight: "bold" }}
                    itemStyle={{ color: "#38bdf8", fontSize: "11px" }}
                  />
                  <ReferenceLine y={0.8} stroke="rgba(245, 158, 11, 0.5)" strokeDasharray="3 3" />
                  <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </MeasurableChartContainer>
          </div>
        </div>

        {/* Watchdog Incident Reports */}
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-col">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-400"/> Anomaly Diagnostics
            </h3>
            <span className="text-[10px] py-1 px-2 bg-white/10 rounded-full font-mono">{alerts.length} signals</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 max-h-56 pr-1">
            {alerts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500">
                <CheckCircle2 className="w-8 h-8 mb-2 text-emerald-500/50" />
                <span className="text-xs font-mono">100% Data Alignment</span>
              </div>
            ) : (
              alerts.map(alt => (
                <div key={alt.id} className="p-3 rounded-xl border bg-white/5 border-white/5 flex gap-3">
                  <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${alt.severity === "CRITICAL" ? "text-rose-500" : alt.severity === "HIGH" ? "text-amber-500" : "text-blue-400"}`} />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-slate-200">Reconciliation Anomaly</span>
                      <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono ${getSeverityBadge(alt.severity)}`}>
                        {alt.severity}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{alt.message}</p>
                    <span className="text-[9px] text-slate-500 block mt-1.5 font-mono">{new Date(alt.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      
      {/* Connector Dependency Graph & Funnel Integrity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
           <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-4 flex items-center gap-2">
            <GitMerge className="w-4 h-4 text-indigo-400"/> Dependency Pathways
          </h3>
          <div className="space-y-3">
            {dependencyGraph.map((edge, i) => (
              <div key={i} className="flex flex-col p-3 rounded-xl bg-white/5 border border-white/5 text-[10px] font-mono">
                 <span className="text-indigo-400 mb-1">{edge.category}</span>
                 <div className="flex items-center justify-between text-slate-300">
                   <span className="truncate max-w-[40%]">{edge.source}</span>
                   <ArrowRight className="w-3 h-3 text-slate-500" />
                   <span className="truncate max-w-[40%] text-right">{edge.target}</span>
                 </div>
              </div>
            ))}
          </div>
        </div>

        {/* Executive Validation Findings */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-col">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400"/> Validation Findings
            </h3>
            <span className="text-[10px] py-1 px-2 bg-white/10 rounded-full font-mono">{findings.length} findings</span>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[300px]">
            {findings.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 min-h-[150px]">
                <CheckCircle2 className="w-8 h-8 mb-2 text-emerald-500/50" />
                <span className="text-xs font-mono">No validation anomalies found.</span>
              </div>
            ) : (
              findings.map(finding => (
                <div key={finding.id} className="p-4 rounded-xl border bg-white/5 border-white/5 relative overflow-hidden group">
                  {/* Visual severity strip */}
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                    finding.severity === "CRITICAL" ? "bg-rose-500" :
                    finding.severity === "HIGH" ? "bg-amber-500" :
                    "bg-blue-500"
                  }`}></div>
                  
                  <div className="pl-3">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-xs font-bold text-slate-200">{finding.description}</h4>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${getSeverityBadge(finding.severity)}`}>
                        {finding.severity}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 py-3 border-y border-white/5 my-3">
                      <div>
                        <span className="text-[9px] font-mono text-slate-500 block uppercase mb-0.5">Expected</span>
                        <span className="text-[11px] font-mono text-slate-300">
                          {typeof finding.expectedValue === 'number' ? finding.expectedValue.toLocaleString() : finding.expectedValue}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] font-mono text-slate-500 block uppercase mb-0.5">Actual</span>
                        <span className="text-[11px] font-mono text-slate-300">
                           {typeof finding.actualValue === 'number' ? finding.actualValue.toLocaleString() : finding.actualValue}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] font-mono text-slate-500 block uppercase mb-0.5">Variance (Δ)</span>
                        <span className={`text-[11px] font-mono ${finding.delta > (finding.expectedValue as number * 0.2) ? "text-rose-400" : "text-amber-400"}`}>
                          {finding.delta.toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] font-mono text-slate-500 block uppercase mb-0.5">Confidence</span>
                        <span className="text-[11px] font-mono text-emerald-400">
                          {(finding.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 block uppercase mb-1">Root Cause Candidates</span>
                      <div className="flex flex-wrap gap-1.5">
                        {finding.rootCauseCandidates.map((rc, i) => (
                          <span key={i} className="text-[9px] bg-slate-800/50 text-slate-300 border border-slate-700/50 px-2 py-0.5 rounded-full">
                            {rc}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
