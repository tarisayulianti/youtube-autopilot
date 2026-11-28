import React, { useState, useEffect } from "react";
import { notifyAuthRequired } from "../utils/auth-required";
import { MeasurableChartContainer } from "./MeasurableChartContainer";
import { 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  Database, 
  Github, 
  Shield, 
  CreditCard, 
  Globe, 
  Activity, 
  Zap,
  Check,
  Server,
  CloudLightning,
  AlertCircle
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface ConnectorMetric {
  id: string;
  name: string;
  icon: React.ReactNode;
  category: string;
  authStatus: "VALID" | "UNCONFIGURED" | "EXPIRED";
  connectionState: "CONNECTED" | "DISCONNECTED" | "ERROR" | "NOT_CONFIGURED";
  healthStatus: "HEALTHY" | "UNHEALTHY" | "DEGRADED" | "UNKNOWN";
  lastSync: string | null;
  // JUJUR: metrik yang tidak disediakan API = null (tampil "—"), bukan angka karangan.
  latencyMs: number | null;
  uptime: number | null;
  quotaUsedPercent: number | null;
  requestsCount: number | null;
  confidenceScore: number | null;
  notConfigured: boolean;
  missingCredentials: string[];
  statusMessage: string | null;
  alerts: Array<{
    id: string;
    severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    message: string;
    timestamp: string;
  }>;
}

export default function EnterpriseConnectorCenter() {
  const [connectors, setConnectors] = useState<ConnectorMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [globalMessage, setGlobalMessage] = useState<string | null>(null);

  // Load connector states — JUJUR: endpoint /status menolak (503) bila
  // kredensial belum dihubungkan; tampilkan "Belum dikonfigurasi", jangan
  // karang angka. ID target HARUS id route (/api/connectors/<id>), bukan id
  // registry ("github-enterprise" dst. dulu 404 lalu jatuh ke fallback palsu).
  const fetchConnectorStates = async () => {
    try {
      setLoading(true);
      const targets = [
        { id: "google-analytics-4", name: "Google Analytics 4", cat: "Marketing", icon: <Globe className="w-5 h-5 text-indigo-400" /> },
        { id: "google-search-console", name: "Google Search Console", cat: "Marketing", icon: <Server className="w-5 h-5 text-amber-400" /> },
        { id: "github", name: "GitHub Enterprise", cat: "DevOps", icon: <Github className="w-5 h-5 text-purple-400" /> },
        { id: "cloudflare", name: "Cloudflare CDN Edge", cat: "Infrastructure", icon: <Shield className="w-5 h-5 text-orange-400" /> },
        { id: "stripe", name: "Stripe Revenue Ingest", cat: "Financial", icon: <CreditCard className="w-5 h-5 text-emerald-400" /> },
        { id: "supabase", name: "Supabase DB Core", cat: "Infrastructure", icon: <Database className="w-5 h-5 text-sky-400" /> }
      ];

      const results = await Promise.all(
        targets.map(async (t) => {
          const base: ConnectorMetric = {
            id: t.id,
            name: t.name,
            category: t.cat,
            icon: t.icon,
            authStatus: "UNCONFIGURED",
            connectionState: "NOT_CONFIGURED",
            healthStatus: "UNKNOWN",
            lastSync: null,
            latencyMs: null,
            uptime: null,
            quotaUsedPercent: null,
            requestsCount: null,
            confidenceScore: null,
            notConfigured: true,
            missingCredentials: [],
            statusMessage: null,
            alerts: [],
          };
          try {
            // Pakai fetch biasa (bukan dedupedFetch) supaya body error 503
            // (daftar kredensial yang kurang) bisa dibaca.
            const res = await fetch(`/api/connectors/${t.id}/status`, { credentials: "same-origin" });
            const data = await res.json().catch(() => null);
            if (res.status === 401) {
              notifyAuthRequired();
              return { ...base, connectionState: "ERROR" as const, statusMessage: "Login Google dulu untuk melihat status connector." };
            }
            if (res.status === 503 && data?.code === "CONNECTOR_NOT_CONFIGURED") {
              return {
                ...base,
                missingCredentials: Array.isArray(data.missingCredentials) ? data.missingCredentials : [],
                statusMessage: data.error || "Connector belum dikonfigurasi.",
              };
            }
            if (!res.ok || !data || !data.status) {
              return { ...base, connectionState: "ERROR" as const, statusMessage: data?.error || `Status gagal (HTTP ${res.status}).` };
            }
            return {
              ...base,
              notConfigured: false,
              authStatus: data.status.credentialState || "VALID",
              connectionState: data.status.state === "CONNECTED" ? "CONNECTED" : "DISCONNECTED",
              healthStatus: data.health?.status === "HEALTHY" ? "HEALTHY" : data.health?.status === "UNHEALTHY" ? "UNHEALTHY" : data.health?.status === "DEGRADED" ? "DEGRADED" : "UNKNOWN",
              lastSync: data.status.lastSuccessfulSync || null,
              uptime: typeof data.health?.uptimePercent === "number" ? data.health.uptimePercent : null,
              statusMessage: data.health?.message || null,
              alerts: data.alerts || [],
            } as ConnectorMetric;
          } catch {
            return { ...base, connectionState: "ERROR" as const, statusMessage: "Tidak bisa menghubungi server." };
          }
        })
      );

      setConnectors(results);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnectorStates();
  }, []);

  const handleManualSync = async (connectorId: string) => {
    setSyncingId(connectorId);
    setGlobalMessage(null);
    try {
      const res = await fetch(`/api/connectors/${connectorId}/sync`, { method: "POST", credentials: "same-origin" });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setGlobalMessage(`Sync requested for ${connectorId}. TelemetryEnvelope published successfully.`);
        await fetchConnectorStates();
      } else if (res.status === 401) {
        notifyAuthRequired();
        setGlobalMessage(`Sync ${connectorId} gagal: login Google dulu.`);
      } else {
        throw new Error(data?.error || "Sync failed");
      }
    } catch (err: any) {
      setGlobalMessage(`Failed to synchronize ${connectorId}: ${err.message || "unknown error"}`);
    } finally {
      setSyncingId(null);
    }
  };

  // Latensi hanya dari API (saat ini API tidak menyediakan latensi -> grafik kosong = jujur).
  const chartData = connectors
    .filter((c) => c.latencyMs !== null)
    .map(c => ({
      name: c.name.replace(" Enterprise", "").replace(" CDN Edge", "").replace(" Revenue Ingest", "").replace(" DB Core", ""),
      latency: c.latencyMs,
      uptime: c.uptime
    }));

  const COLORS = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#38bdf8", "#ec4899"];

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-[-50%] left-[-20%] w-[40%] h-[150%] bg-blue-500/10 rounded-full blur-[80px] pointer-events-none"></div>
        <div>
          <span className="py-1 px-3 rounded-full text-[10px] font-bold tracking-widest uppercase bg-blue-500/15 text-blue-400 border border-blue-500/25">
            Enterprise Operating System
          </span>
          <h1 className="text-xl md:text-2xl font-bold font-sans tracking-tight text-white mt-2">
            Enterprise Connector Center
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Sovereign real-data normalization engine coordinating telemetry ingestion, watchdogs, API limits, and credentials.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={fetchConnectorStates}
            className="flex items-center gap-2 py-2 px-4 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reload Status</span>
          </button>
        </div>
      </div>

      {/* Global Toast Message */}
      {globalMessage && (
        <div className="py-3 px-5 rounded-xl border bg-slate-900/90 text-xs border-white/15 text-blue-400 font-mono flex items-center gap-2.5 animate-in slide-in-from-top-4 duration-200">
          <Activity className="w-4 h-4 shrink-0 animate-pulse text-blue-400" />
          <span>{globalMessage}</span>
        </div>
      )}

      {/* Visual Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* API Response Latency Chart */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                API Response Latency Profile
              </h3>
              <p className="text-[10px] text-slate-500 font-sans">
                Real-time connection performance comparison in milliseconds (lower is optimal).
              </p>
            </div>
            <Activity className="w-4 h-4 text-slate-400" />
          </div>
          <div>
            {chartData.length === 0 ? (
              <div className="py-10 px-4 rounded-xl bg-white/[0.02] border border-white/5 text-center text-[11px] text-slate-400">
                Belum ada data latensi — API connector tidak menyediakan latensi, dan tidak ada angka yang dikarang.
              </div>
            ) : (
            <MeasurableChartContainer height={224}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={9} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={9} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "12px" }}
                    labelStyle={{ color: "#94a3b8", fontSize: "11px", fontWeight: "bold" }}
                    itemStyle={{ color: "#38bdf8", fontSize: "11px" }}
                  />
                  <Bar dataKey="latency" name="Latency (ms)" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </MeasurableChartContainer>
            )}
          </div>
        </div>

        {/* Global Operational Health Index */}
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-1">
              Platform Health Indices
            </h3>
            <p className="text-[10px] text-slate-500 font-sans mb-4">
              Consolidated operational integrity score based on watchdog alerts and SLA tracking.
            </p>
          </div>
          <div className="flex-1 flex flex-col justify-center items-center py-2 relative">
            <div className="text-center">
              <span className="text-4xl font-extrabold font-sans tracking-tighter text-emerald-400">
                {connectors.filter((c) => !c.notConfigured).length} / 6
              </span>
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-1">
                Connector Terkonfigurasi
              </p>
            </div>
          </div>
          <div className="border-t border-white/5 pt-3 space-y-2">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-slate-500">Online:</span>
              <span className="text-emerald-400">{connectors.filter((c) => c.connectionState === "CONNECTED").length} / 6 Connected</span>
            </div>
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-slate-500">Confidence Rating:</span>
              <span className="text-blue-400">— (tidak diukur)</span>
            </div>
          </div>
        </div>

      </div>

      {/* Grid of the 6 Connector Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {connectors.map((c) => (
          <div 
            key={c.id}
            className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md hover:border-white/15 transition-all flex flex-col justify-between group relative"
          >
            {/* Top Row: Icon, Name, Category */}
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 shrink-0">
                    {c.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">{c.name}</h4>
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                      {c.category}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`inline-flex items-center gap-1.5 py-1 px-2.5 rounded-full text-[9px] font-bold ${
                    c.connectionState === "CONNECTED" 
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                      : c.connectionState === "NOT_CONFIGURED"
                      ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${c.connectionState === "CONNECTED" ? "bg-emerald-400" : c.connectionState === "NOT_CONFIGURED" ? "bg-amber-400" : "bg-rose-400"}`}></span>
                    {c.connectionState === "NOT_CONFIGURED" ? "NOT CONFIGURED" : c.connectionState}
                  </span>
                </div>
              </div>

              {/* Connector Stats and Parameters */}
              <div className="grid grid-cols-2 gap-3 py-3 border-y border-white/5 text-[11px]">
                <div>
                  <span className="text-slate-500 block text-[9px] uppercase tracking-wider font-mono">
                    API Latency
                  </span>
                  <span className="font-bold text-slate-200 font-mono">
                    {c.latencyMs === null ? "—" : `${c.latencyMs} ms`}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[9px] uppercase tracking-wider font-mono">
                    SLA Uptime
                  </span>
                  <span className="font-bold text-emerald-400 font-mono">
                    {c.uptime === null ? "—" : `${c.uptime}%`}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[9px] uppercase tracking-wider font-mono">
                    Data Freshness
                  </span>
                  <span className="font-bold text-slate-300">
                    {c.lastSync ? new Date(c.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : "—"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[9px] uppercase tracking-wider font-mono">
                    API Quota used
                  </span>
                  <span className="font-bold text-slate-300 font-mono">
                    {c.quotaUsedPercent === null ? "—" : `${c.quotaUsedPercent}%`}
                  </span>
                </div>
              </div>
              {c.notConfigured && (
                <div className="mt-3 py-2 px-3 rounded-lg bg-amber-500/5 border border-amber-500/15 text-[10px] text-amber-300 font-mono">
                  Belum dikonfigurasi — hubungkan kredensial asli dulu
                  {c.missingCredentials.length > 0 ? `: ${c.missingCredentials.join(", ")}` : "."}
                </div>
              )}
              {c.statusMessage && !c.notConfigured && (
                <div className="mt-3 py-2 px-3 rounded-lg bg-white/[0.03] border border-white/10 text-[10px] text-slate-400 font-mono">
                  {c.statusMessage}
                </div>
              )}
            </div>

            {/* Watchdog Alerts collapsibles or alerts list */}
            <div className="mt-4 space-y-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2 font-mono">
                  Watchdog Diagnostic Reports
                </span>
                {c.alerts.length === 0 ? (
                  <div className="py-2 px-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-[10px] text-emerald-400 flex items-center gap-1.5 font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Diagnostics: ZERO alerts recorded.</span>
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-24 overflow-y-auto">
                    {c.alerts.map((alt) => (
                      <div 
                        key={alt.id}
                        className={`p-2 rounded-lg text-[9px] border font-mono flex items-start gap-1.5 ${
                          alt.severity === "CRITICAL" || alt.severity === "HIGH"
                            ? "bg-rose-500/10 border-rose-500/20 text-rose-400"
                            : "bg-amber-500/10 border-amber-500/20 text-amber-400"
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <div className="flex-1">
                          <p className="font-medium">{alt.message}</p>
                          <span className="text-[8px] opacity-60 block mt-0.5">
                            {new Date(alt.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => handleManualSync(c.id)}
                  disabled={syncingId === c.id}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white transition-all cursor-pointer select-none"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingId === c.id ? "animate-spin" : ""}`} />
                  <span>{syncingId === c.id ? "Synchronizing..." : "Trigger Sync"}</span>
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
