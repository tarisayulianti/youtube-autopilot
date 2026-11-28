import React, { useState, useEffect } from "react";
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Cpu, 
  Database, 
  GitMerge, 
  Layers, 
  RefreshCw, 
  Search, 
  ShieldAlert, 
  ShieldCheck, 
  Zap, 
  BarChart3, 
  Radio, 
  Server, 
  TrendingUp,
  FileText
} from "lucide-react";
import { dedupedFetch } from "../utils/api-stream";

export default function CEOOperationalCockpitDashboard() {
  const [healthV2, setHealthV2] = useState<any>(null);
  const [metrics, setMetrics] = useState<any>(null);
  const [performance, setPerformance] = useState<any>(null);
  const [reliability, setReliability] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [diagnostics, setDiagnostics] = useState<any[]>([]);
  const [traces, setTraces] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedTrace, setSelectedTrace] = useState<any>(null);

  const fetchObservabilityData = async () => {
    setLoading(true);
    try {
      const [hRes, mRes, pRes, rRes, aRes, dRes, tRes, eRes, iRes] = await Promise.all([
        dedupedFetch("/api/platform/health-v2"),
        dedupedFetch("/api/metrics"),
        dedupedFetch("/api/performance"),
        dedupedFetch("/api/reliability"),
        dedupedFetch("/api/alerts"),
        dedupedFetch("/api/diagnostics"),
        dedupedFetch("/api/traces"),
        dedupedFetch("/api/event-bus/events"),
        dedupedFetch("/api/incidents")
      ]);

      setHealthV2(hRes);
      if (mRes?.data) setMetrics(mRes.data);
      if (pRes?.data) setPerformance(pRes.data);
      if (rRes?.data) setReliability(rRes.data);
      if (aRes?.data) setAlerts(aRes.data);
      if (dRes?.data) setDiagnostics(dRes.data);
      if (tRes?.data) {
        setTraces(tRes.data);
        if (tRes.data.length > 0) setSelectedTrace(tRes.data[0]);
      }
      if (eRes?.data) setEvents(eRes.data);
      if (iRes?.data) setIncidents(iRes.data);
    } catch (e) {
      console.error("[OBSERVABILITY] Failed to fetch metrics:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchObservabilityData();
    const interval = setInterval(fetchObservabilityData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAcknowledgeAlert = async (id: string) => {
    try {
      await fetch(`/api/alerts/${id}/acknowledge`, { method: "POST" });
      setAlerts(prev => prev.map(a => a.alertId === id ? { ...a, acknowledged: true } : a));
    } catch (e) {
      console.error(e);
    }
  };

  const handleResolveAlert = async (id: string) => {
    try {
      await fetch(`/api/alerts/${id}/resolve`, { method: "POST" });
      setAlerts(prev => prev.filter(a => a.alertId !== id));
    } catch (e) {
      console.error(e);
    }
  };

  // HONESTY (K4): a metric with no measured value renders "—" (Belum ada
  // data), never a hardcoded fallback constant. The /api/metrics,
  // /api/performance and /api/reliability backends now return null for
  // anything they do not actually measure.
  const show = (v: any, suffix = "") =>
    v === null || v === undefined ? "—" : `${v}${suffix}`;

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs font-black uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                Sprint C6.2 — Reliability Core
              </span>
              <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                HEALTH: {healthV2?.status ?? "—"}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-2 flex items-center gap-2">
              <Radio className="w-6 h-6 text-cyan-400 animate-pulse" />
              CEO Operational Cockpit
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Real-time production observability, telemetry event streaming, trace execution, & reliability SLA monitor.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchObservabilityData}
              disabled={loading}
              className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              RE-DIAGNOSE PLATFORM
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Availability Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Platform Availability</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {show(reliability?.availabilityPercentage, "%")}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>SLA Target: {show(reliability?.slaCompliance?.targetUptimePercentage, "%")}</span>
            <span className="text-emerald-400 font-bold">{reliability?.slaCompliance?.status ?? "—"}</span>
          </div>
        </div>

        {/* API P95 Latency Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>API Latency (P95)</span>
            <Zap className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {show(performance?.apiResponseTimeMs?.p95)} <span className="text-sm font-normal text-slate-400">ms</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>P50: {show(performance?.apiResponseTimeMs?.p50)}ms</span>
            <span>P99: {show(performance?.apiResponseTimeMs?.p99)}ms</span>
          </div>
        </div>

        {/* Queue & Worker Load Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Active Worker Load</span>
            <Cpu className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {show(metrics?.workers?.utilizationPercentage, "%")}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Active Jobs: {show(metrics?.queues?.activeJobs)}</span>
            <span>Queue Depth: {show(metrics?.queues?.queueDepth)}</span>
          </div>
        </div>

        {/* Render & Upload Throughput */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Render Engine Speed</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {show(performance?.renderingThroughputFps?.p50)} <span className="text-sm font-normal text-slate-400">FPS</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Render Avg: {show(metrics?.durations?.renderDurationAvgSec, "s")}</span>
            <span>Upload Avg: {show(metrics?.durations?.uploadDurationAvgSec, "s")}</span>
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Subsystem Status & System Diagnostics */}
        <div className="lg:col-span-1 space-y-6">
          {/* Subsystem Health Matrix */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <Server className="w-4 h-4 text-cyan-400" />
                Subsystem Matrix v2
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                {healthV2?.subsystemStatuses
                  ? `${Object.values(healthV2.subsystemStatuses).filter((s) => s === "ONLINE").length} ONLINE`
                  : "—"}
              </span>
            </h3>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {healthV2?.subsystemStatuses && Object.entries(healthV2.subsystemStatuses).map(([sub, stat]) => (
                <div key={sub} className="flex items-center justify-between bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 text-xs">
                  <span className="font-medium text-slate-300">{sub}</span>
                  <span className="px-2 py-0.5 text-[10px] font-mono font-extrabold rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {String(stat)}
                  </span>
                </div>
              ))}
              {(!healthV2?.subsystemStatuses || Object.keys(healthV2.subsystemStatuses).length === 0) && (
                <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-lg">
                  Belum ada data subsistem.
                </div>
              )}
            </div>
          </div>

          {/* Runtime Diagnostics */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-400" />
                Runtime Diagnostics
              </span>
              <span className="text-[10px] font-mono text-slate-400">AUTO-SCANNED</span>
            </h3>

            <div className="space-y-3">
              {diagnostics.map((d: any) => (
                <div key={d.id} className="bg-slate-950/80 border border-slate-800 p-3 rounded-lg">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-200">{d.subsystem}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                      {d.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{d.issueSummary}</p>
                  <p className="text-[11px] text-cyan-400 mt-2 font-mono flex items-center gap-1">
                    <span>Fix:</span> {d.recommendedAction}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center & Right Column: Alerts, Traces, Event Stream, Incidents */}
        <div className="lg:col-span-2 space-y-6">
          {/* System Alerts Module */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                Active Production Alerts
              </span>
              <span className="text-xs text-slate-400 font-mono">{alerts.length} ACTIVE</span>
            </h3>

            {alerts.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-lg">
                Zero active alerts reported. All operational parameters within nominal thresholds.
              </div>
            ) : (
              <div className="space-y-3">
                {alerts.map((alt: any) => (
                  <div key={alt.alertId} className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                          alt.severity === 'CRITICAL' || alt.severity === 'ERROR' 
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' 
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}>
                          {alt.severity}
                        </span>
                        <span className="text-xs font-bold text-white">{alt.title}</span>
                      </div>
                      <p className="text-xs text-slate-300">{alt.message}</p>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Subsystem: {alt.subsystem} • {new Date(alt.timestamp).toLocaleTimeString()}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!alt.acknowledged && (
                        <button
                          onClick={() => handleAcknowledgeAlert(alt.alertId)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium rounded-lg transition"
                        >
                          ACK
                        </button>
                      )}
                      <button
                        onClick={() => handleResolveAlert(alt.alertId)}
                        className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 text-[11px] font-bold rounded-lg border border-emerald-500/30 transition"
                      >
                        RESOLVE
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* End-to-End System Trace Viewer */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <GitMerge className="w-4 h-4 text-cyan-400" />
                End-to-End Pipeline Trace Viewer
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {traces.length} TRACES RECORDED
              </span>
            </h3>

            {selectedTrace && (
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 mb-4 font-mono text-xs space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                  <span className="font-bold text-cyan-400">{selectedTrace.traceId}</span>
                  <span className="text-slate-400">{selectedTrace.title}</span>
                </div>

                <div className="space-y-2">
                  {selectedTrace.spans?.map((s: any, idx: number) => (
                    <div key={s.spanId || idx} className="flex items-center justify-between bg-slate-900 p-2.5 rounded border border-slate-800/80">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-extrabold text-[10px]">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="font-bold text-slate-200">{s.stepName}</div>
                          <div className="text-[10px] text-slate-400">{s.subsystem}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-emerald-400 font-bold">{s.durationMs}ms</div>
                        <div className="text-[10px] text-slate-500">{s.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Real-Time Telemetry Event Bus Stream */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-400" />
                Distributed Event Bus Stream
              </span>
              <span className="text-xs font-mono text-emerald-400 font-bold">AUTO-REFRESH 10S</span>
            </h3>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {events.map((evt: any) => (
                <div key={evt.eventId} className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 text-xs font-mono flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-cyan-400 font-bold">{evt.source}</span>
                      <span className="text-slate-500">→</span>
                      <span className="text-indigo-400 font-bold">{evt.target}</span>
                      <span className="text-slate-200 font-sans ml-2">{evt.action}</span>
                    </div>
                    {evt.payloadSummary && (
                      <p className="text-[11px] text-slate-400 mt-1 font-sans">{evt.payloadSummary}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-emerald-400 font-bold">{evt.durationMs}ms</span>
                    <div className="text-[10px] text-slate-500">{new Date(evt.timestamp).toLocaleTimeString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Incident Timeline */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" />
                Immutable Incident Log & Resolution History
              </span>
              <span className="text-xs font-mono text-slate-400">{incidents.length} ENTRIES</span>
            </h3>

            <div className="space-y-3">
              {incidents.map((inc: any) => (
                <div key={inc.incidentId} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold font-mono text-amber-400">{inc.incidentId}</span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Duration: {show(inc.durationMinutes, "m")}
                    </span>
                  </div>
                  <div className="font-semibold text-slate-200">{inc.rootCause}</div>
                  <div className="text-slate-400 text-[11px]">Subsystem: {inc.affectedSubsystem}</div>
                  <div className="text-emerald-400 text-[11px] font-mono mt-1 pt-1 border-t border-slate-800/80">
                    Resolution: {inc.resolution}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
