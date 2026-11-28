import React, { useState, useEffect } from "react";
import { MeasurableChartContainer } from "./MeasurableChartContainer";
import { 
  ShieldCheck, 
  AlertTriangle, 
  Activity, 
  Clock, 
  Server, 
  Database, 
  CheckCircle2, 
  RefreshCw,
  Globe,
  Github,
  CreditCard,
  Network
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

interface ReliabilityProfile {
  connectorId: string;
  // HONESTY (K4): null = input tidak pernah diukur (backend tidak lagi
  // mengarang latensi/drift/duplikat dengan Math.random()). UI menampilkan "—".
  confidenceScore: number | null;
  freshnessScore: number;
  latencyScore: number | null;
  completenessScore: number | null;
  consistencyScore: number | null;
  integrityScore: number | null;
  availability: number;
  schemaVersion: string;
  clockDriftMs: number | null;
  duplicateCount: number | null;
  missingDataCount: number | null;
  lastEvaluatedAt: string;
}

interface Incident {
  id: string;
  connectorId: string;
  type: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message: string;
  timestamp: string;
}

interface ReliabilitySummary {
  overallReliabilityScore: number | null;
  timestamp: string;
  connectorCount: number;
  incidentCount: number;
}

export default function EnterpriseDataReliabilityDashboard() {
  const [summary, setSummary] = useState<ReliabilitySummary | null>(null);
  const [connectors, setConnectors] = useState<ReliabilityProfile[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [summaryRes, connectorsRes, incidentsRes, historyRes] = await Promise.all([
        fetch("/api/reliability/summary"),
        fetch("/api/reliability/connectors"),
        fetch("/api/reliability/incidents"),
        fetch("/api/reliability/history")
      ]);

      setSummary(await summaryRes.json());
      setConnectors(await connectorsRes.json());
      setIncidents(await incidentsRes.json());
      setHistory(await historyRes.json());
    } catch (err) {
      console.error("Failed to load reliability data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getConnectorIcon = (id: string) => {
    if (id.includes("analytics")) return <Globe className="w-5 h-5 text-indigo-400" />;
    if (id.includes("search")) return <Server className="w-5 h-5 text-amber-400" />;
    if (id.includes("github")) return <Github className="w-5 h-5 text-purple-400" />;
    if (id.includes("cloudflare")) return <Network className="w-5 h-5 text-orange-400" />;
    if (id.includes("stripe")) return <CreditCard className="w-5 h-5 text-emerald-400" />;
    if (id.includes("supabase")) return <Database className="w-5 h-5 text-sky-400" />;
    return <Database className="w-5 h-5 text-slate-400" />;
  };

  const getScoreColor = (score: number | null) => {
    if (score === null || score === undefined) return "text-slate-400";
    if (score >= 0.9) return "text-emerald-400";
    if (score >= 0.7) return "text-amber-400";
    return "text-rose-400";
  };

  // null = belum ada data → "—" (bukan 0.0% yang menyesatkan).
  const pct = (score: number | null, digits = 1) =>
    score === null || score === undefined ? "—" : `${(score * 100).toFixed(digits)}%`;
  const barWidth = (score: number | null) => `${(score ?? 0) * 100}%`;

  if (loading && !summary) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        <RefreshCw className="w-6 h-6 animate-spin mr-3" />
        <span className="font-mono text-sm uppercase tracking-wider">Evaluating Enterprise Data Quality...</span>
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
            Enterprise Observability
          </span>
          <h1 className="text-xl md:text-2xl font-bold font-sans tracking-tight text-white mt-2">
            Data Reliability Layer
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Continuous evaluation of data quality, freshness, and structural integrity across all connected sources.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={fetchData}
            className="flex items-center gap-2 py-2 px-4 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Rescore Health</span>
          </button>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Overall Confidence</span>
          <span className={`text-4xl font-extrabold tracking-tighter mt-2 ${getScoreColor(summary?.overallReliabilityScore ?? null)}`}>
            {summary?.overallReliabilityScore != null ? `${(summary.overallReliabilityScore * 100).toFixed(1)}%` : "—"}
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Active Pipelines</span>
          <span className="text-4xl font-extrabold tracking-tighter text-white mt-2">
            {summary?.connectorCount || 0}
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Quality Incidents</span>
          <span className={`text-4xl font-extrabold tracking-tighter mt-2 ${(summary?.incidentCount || 0) > 0 ? "text-amber-400" : "text-emerald-400"}`}>
            {summary?.incidentCount || 0}
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Evaluation Time</span>
          <span className="text-sm font-bold text-slate-300 mt-2 font-mono">
            {summary?.timestamp ? new Date(summary.timestamp).toLocaleTimeString() : "—"}
          </span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Historical Reliability Trend */}
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          <div className="mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
              Confidence Trend (14-Day)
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
            {history.length === 0 && (
              <p className="text-[11px] text-slate-500 mt-2 font-mono">Belum ada data riwayat — tidak ada seri historis yang tersimpan.</p>
            )}
          </div>
        </div>

        {/* Quality Incidents */}
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-col">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
              Active Watchdog Incidents
            </h3>
            <span className="text-[10px] py-1 px-2 bg-white/10 rounded-full font-mono">{incidents.length} logs</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 max-h-56 pr-1">
            {incidents.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500">
                <CheckCircle2 className="w-8 h-8 mb-2 text-emerald-500/50" />
                <span className="text-xs font-mono">No active incidents</span>
              </div>
            ) : (
              incidents.map(inc => (
                <div key={inc.id} className="p-3 rounded-xl border bg-white/5 border-white/5 flex gap-3">
                  <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${inc.severity === "CRITICAL" ? "text-rose-500" : inc.severity === "HIGH" ? "text-amber-500" : "text-blue-400"}`} />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-slate-200">{inc.type}</span>
                      <span className="text-[9px] font-mono text-slate-500">{inc.connectorId}</span>
                    </div>
                    <p className="text-[11px] text-slate-400">{inc.message}</p>
                    <span className="text-[9px] text-slate-500 block mt-1.5 font-mono">{new Date(inc.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Connectors Health Grid */}
      <div>
        <h3 className="text-sm font-bold tracking-tight text-white mb-4">Pipeline Quality Matrix</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {connectors.map(c => (
            <div key={c.connectorId} className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
              <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                    {getConnectorIcon(c.connectorId)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{c.connectorId}</h4>
                    <span className={`text-[10px] font-mono uppercase tracking-wider ${getScoreColor(c.confidenceScore)}`}>
                      Score: {pct(c.confidenceScore)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {/* Score Bars */}
                <div>
                  <div className="flex justify-between text-[9px] font-mono mb-1 text-slate-400 uppercase tracking-widest">
                    <span>Integrity</span>
                    <span>{pct(c.integrityScore, 0)}</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${getScoreColor(c.integrityScore).replace("text-", "bg-")}`} style={{ width: barWidth(c.integrityScore) }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[9px] font-mono mb-1 text-slate-400 uppercase tracking-widest">
                    <span>Freshness</span>
                    <span>{pct(c.freshnessScore, 0)}</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${getScoreColor(c.freshnessScore).replace("text-", "bg-")}`} style={{ width: barWidth(c.freshnessScore) }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[9px] font-mono mb-1 text-slate-400 uppercase tracking-widest">
                    <span>Completeness</span>
                    <span>{pct(c.completenessScore, 0)}</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${getScoreColor(c.completenessScore).replace("text-", "bg-")}`} style={{ width: barWidth(c.completenessScore) }}></div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-2 gap-2 text-[10px] font-mono">
                <div className="flex flex-col">
                  <span className="text-slate-500">Clock Drift</span>
                  <span className={(c.clockDriftMs ?? 0) > 1000 ? "text-amber-400" : "text-slate-300"}>{c.clockDriftMs != null ? `${Math.round(c.clockDriftMs)}ms` : "—"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-500">Duplicates</span>
                  <span className={(c.duplicateCount ?? 0) > 0 ? "text-amber-400" : "text-slate-300"}>{c.duplicateCount ?? "—"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-500">Missing Data</span>
                  <span className={(c.missingDataCount ?? 0) > 0 ? "text-amber-400" : "text-slate-300"}>{c.missingDataCount ?? "—"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-500">Schema</span>
                  <span className={c.schemaVersion === "drifted" ? "text-rose-400" : "text-slate-300"}>{c.schemaVersion}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
