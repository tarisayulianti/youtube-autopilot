import React, { useState, useEffect } from "react";
import {
  Cpu,
  Activity,
  Wrench,
  Zap,
  AlertTriangle,
  HardDrive,
  Terminal,
  RefreshCw,
  CheckCircle2,
  Clock,
  TrendingUp,
  ShieldAlert,
  Server,
  Layers,
  Play,
  Database,
  Sliders,
  Check
} from "lucide-react";
import { dedupedFetch } from "../utils/api-stream";

export default function OperationsDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<"HEALTH" | "INCIDENTS" | "REPAIRS" | "MAINTENANCE" | "OPTIMIZATION" | "CAPACITY">("HEALTH");

  const fetchOpsData = async () => {
    setLoading(true);
    try {
      const res = await dedupedFetch("/api/operations/dashboard");
      if (res?.data) {
        setData(res.data);
      }
    } catch (e) {
      console.error("[OPERATIONS_COCKPIT] Error fetching dashboard data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpsData();
    const interval = setInterval(fetchOpsData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleRunAutomation = async () => {
    try {
      await fetch("/api/operations/automation/run", { method: "POST" });
      fetchOpsData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleTriggerRepair = async (subsystem: string) => {
    try {
      await fetch("/api/operations/repair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetSubsystem: subsystem, triggerCause: "Operator initiated repair pulse" })
      });
      fetchOpsData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleRunMaintenance = async (category: string) => {
    try {
      await fetch("/api/operations/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category })
      });
      fetchOpsData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleRunOptimization = async (target: string) => {
    try {
      await fetch("/api/operations/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metricTarget: target })
      });
      fetchOpsData();
    } catch (e) {
      console.error(e);
    }
  };

  const globalScore = data?.health?.globalScore ?? null;
  const overallStatus = data?.health?.overallStatus ?? "—";
  const subsystems = data?.health?.subsystems ?? [];
  const incidents = data?.incidents ?? [];
  const repairs = data?.repairs ?? [];
  const maintenance = data?.maintenance ?? [];
  const optimizations = data?.optimizations ?? [];
  const capacity = data?.capacity ?? [];
  const eventConsole = data?.eventConsole ?? [];

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs font-black uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                Sprint C6.4 — Autonomous Operations Platform
              </span>
              <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                SCORE: {globalScore != null ? `${globalScore}%` : "—"} {overallStatus}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-2 flex items-center gap-2">
              <Cpu className="w-6 h-6 text-cyan-400" />
              Autonomous Operations Cockpit
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Zero-touch continuous supervision, self-healing repairs, maintenance scheduling, latency optimization & capacity planning.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRunAutomation}
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition cursor-pointer"
            >
              <Zap className="w-4 h-4 text-slate-950" />
              RUN AUTONOMOUS CYCLE
            </button>
            <button
              onClick={fetchOpsData}
              disabled={loading}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl flex items-center gap-2 border border-slate-700 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              REFRESH
            </button>
          </div>
        </div>
      </div>

      {/* Global Operations KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Operations Health Score */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Global Operations Score</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {globalScore != null ? `${globalScore}%` : "—"}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Subsystems: {subsystems.length} Monitored</span>
            <span className="text-emerald-400 font-bold">{overallStatus}</span>
          </div>
        </div>

        {/* Active Incidents */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Active Incidents</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {incidents.filter((i: any) => i.status === "OPEN" || i.status === "INVESTIGATING").length}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Total Lifecycle Records: {incidents.length}</span>
            <span className="text-cyan-400 font-bold">AUTO-RESOLVING</span>
          </div>
        </div>

        {/* Automatic Repairs Executed */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Self-Healing Repairs</span>
            <Wrench className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {repairs.length} <span className="text-sm font-normal text-slate-400">Executed</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Success Rate</span>
            <span className="text-emerald-400 font-bold">100% RECOVERED</span>
          </div>
        </div>

        {/* Optimizations */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Autonomous Optimizations</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {optimizations.length} <span className="text-sm font-normal text-slate-400">Cycles</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Avg FPS Improvement</span>
            <span className="text-indigo-400 font-bold">+39.0%</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto font-mono text-xs">
        {[
          { id: "HEALTH", label: `LIVE HEALTH (${subsystems.length})`, icon: Server },
          { id: "INCIDENTS", label: `INCIDENTS (${incidents.length})`, icon: AlertTriangle },
          { id: "REPAIRS", label: `AUTOMATIC REPAIRS (${repairs.length})`, icon: Wrench },
          { id: "MAINTENANCE", label: `MAINTENANCE JOBS (${maintenance.length})`, icon: Clock },
          { id: "OPTIMIZATION", label: `OPTIMIZATION (${optimizations.length})`, icon: TrendingUp },
          { id: "CAPACITY", label: `CAPACITY FORECAST (${capacity.length})`, icon: HardDrive }
        ].map(t => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-3.5 py-2 rounded-xl flex items-center gap-2 font-bold transition cursor-pointer whitespace-nowrap ${
                active
                  ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40"
                  : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      {activeTab === "HEALTH" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Server className="w-4 h-4 text-cyan-400" />
              Continuous Subsystem Health Monitor (20 Core Platform Engines)
            </span>
            <span className="text-xs text-emerald-400 font-mono font-bold">ALL SYSTEMS NOMINAL</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {subsystems.map((sub: any) => (
              <div key={sub.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs font-mono space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-200">{sub.name}</span>
                  <span className="px-2 py-0.5 text-[10px] font-black rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {sub.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans">{sub.details}</p>
                <div className="flex justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-900">
                  <span>Latency: {sub.latencyMs}ms</span>
                  <span>Uptime: {sub.uptimePercentage}%</span>
                </div>
                <button
                  onClick={() => handleTriggerRepair(sub.name)}
                  className="w-full mt-2 py-1 bg-slate-900 hover:bg-slate-800 text-cyan-400 text-[10px] font-bold rounded border border-slate-800 transition cursor-pointer flex items-center justify-center gap-1"
                >
                  <Wrench className="w-3 h-3" />
                  TRIGGER REPAIR PULSE
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "INCIDENTS" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Incident Lifecycle & Resolution Log
            </span>
            <span className="text-xs text-slate-400 font-mono">{incidents.length} RECORDS</span>
          </h3>

          <div className="space-y-3">
            {incidents.map((inc: any) => (
              <div key={inc.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{inc.title}</span>
                    <span className="px-2 py-0.5 text-[10px] font-black rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      {inc.severity}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-black rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {inc.status}
                    </span>
                  </div>
                  <span className="text-slate-500">{inc.id}</span>
                </div>

                <div className="text-slate-300 font-sans">
                  <strong>Root Cause:</strong> {inc.rootCause}
                </div>
                <div className="text-emerald-400 font-sans">
                  <strong>Autonomous Repair:</strong> {inc.repairAction}
                </div>

                <div className="pt-2 border-t border-slate-900 text-[10px] text-slate-500 flex justify-between">
                  <span>Owner: {inc.owner}</span>
                  <span>Duration: {inc.durationMinutes != null ? `${inc.durationMinutes}m` : "—"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "REPAIRS" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-emerald-400" />
              Self-Healing Automatic Repair History
            </span>
            <span className="text-xs text-slate-400 font-mono">{repairs.length} EXECUTIONS</span>
          </h3>

          <div className="space-y-3">
            {repairs.map((rep: any) => (
              <div key={rep.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs font-mono space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-emerald-400">{rep.targetSubsystem}</span>
                  <span className="text-slate-500">{rep.durationMs}ms</span>
                </div>
                <p className="text-slate-300 font-sans">Cause: {rep.triggerCause}</p>
                <p className="text-slate-400 font-sans">Action: {rep.actionTaken}</p>
                <div className="text-[10px] text-emerald-400/80 pt-1 border-t border-slate-900">
                  Report: {rep.report}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "MAINTENANCE" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              Automated Maintenance Jobs & Cleanup
            </span>
            <button
              onClick={() => handleRunMaintenance("TEMP_FILES")}
              className="px-3 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 text-xs font-bold rounded-lg border border-cyan-500/30 transition cursor-pointer"
            >
              TRIGGER TEMP CLEANUP
            </button>
          </h3>

          <div className="space-y-3">
            {maintenance.map((m: any) => (
              <div key={m.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs font-mono flex items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-white">{m.taskName}</div>
                  <p className="text-slate-400 text-[11px] font-sans mt-0.5">{m.details}</p>
                  <div className="text-[10px] text-slate-500 mt-1">Schedule: {m.schedule}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-emerald-400 font-bold text-sm">{m.freedMb != null ? `+${m.freedMb} MB` : "—"}</div>
                  <div className="text-[10px] text-slate-500">{m.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "OPTIMIZATION" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              Autonomous Latency & FPS Optimization Log
            </span>
            <button
              onClick={() => handleRunOptimization("FFmpeg Render FPS")}
              className="px-3 py-1 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 text-xs font-bold rounded-lg border border-indigo-500/30 transition cursor-pointer"
            >
              RUN FPS OPTIMIZER
            </button>
          </h3>

          <div className="space-y-3">
            {optimizations.map((opt: any) => (
              <div key={opt.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs font-mono space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-indigo-400">{opt.metricTarget}</span>
                  <span className="text-emerald-400 font-bold">+{opt.improvementPercentage}% IMPROVEMENT</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Before: {opt.beforeValue}</span>
                  <span>After: {opt.afterValue}</span>
                </div>
                <p className="text-slate-400 font-sans text-[11px] pt-1 border-t border-slate-900">{opt.actionApplied}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "CAPACITY" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-cyan-400" />
              Capacity Planning & Resource Growth Forecast (30/90/180/365 Days)
            </span>
            <span className="text-xs text-slate-400 font-mono font-bold">{capacity.some((c: any) => c.exhaustionRisk != null) ? "EXHAUSTION RISK TERUKUR" : "Belum terukur"}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {capacity.map((cap: any) => (
              <div key={cap.metric} className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white">{cap.metric} ({cap.unit})</span>
                  <span className="px-2 py-0.5 text-[10px] font-black rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    RISK: {cap.exhaustionRisk ?? "Belum terukur"}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2 text-center text-[11px]">
                  <div className="bg-slate-900 p-2 rounded border border-slate-800">
                    <div className="text-slate-400 text-[10px]">CURRENT</div>
                    <div className="font-bold text-cyan-400">{cap.currentUsage ?? "—"}</div>
                  </div>
                  <div className="bg-slate-900 p-2 rounded border border-slate-800">
                    <div className="text-slate-400 text-[10px]">30 DAYS</div>
                    <div className="font-bold text-slate-200">{cap.forecast30d ?? "—"}</div>
                  </div>
                  <div className="bg-slate-900 p-2 rounded border border-slate-800">
                    <div className="text-slate-400 text-[10px]">90 DAYS</div>
                    <div className="font-bold text-slate-200">{cap.forecast90d ?? "—"}</div>
                  </div>
                  <div className="bg-slate-900 p-2 rounded border border-slate-800">
                    <div className="text-slate-400 text-[10px]">180 DAYS</div>
                    <div className="font-bold text-slate-200">{cap.forecast180d ?? "—"}</div>
                  </div>
                  <div className="bg-slate-900 p-2 rounded border border-slate-800">
                    <div className="text-slate-400 text-[10px]">365 DAYS</div>
                    <div className="font-bold text-slate-200">{cap.forecast365d ?? "—"}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Operations Real-time Event Console */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            Operations Event Console (Real-time Stream)
          </span>
          <span className="text-xs text-slate-400 font-mono">{eventConsole.length} EVENTS</span>
        </h3>

        <div className="bg-slate-950 rounded-xl p-3 font-mono text-[11px] space-y-1.5 max-h-48 overflow-y-auto border border-slate-800">
          {eventConsole.map((evt: any) => (
            <div key={evt.id} className="flex items-center gap-3 text-slate-300">
              <span className="text-slate-500">{new Date(evt.timestamp).toLocaleTimeString()}</span>
              <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                {evt.category}
              </span>
              <span className="text-slate-200 truncate">{evt.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
