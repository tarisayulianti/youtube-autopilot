import React, { useState, useEffect } from "react";
import {
  GitBranch,
  Play,
  Pause,
  RotateCcw,
  XCircle,
  CheckCircle2,
  Clock,
  Activity,
  AlertTriangle,
  FileCheck2,
  ListOrdered,
  Terminal,
  Cpu,
  Layers,
  Zap,
  Plus,
  Copy,
  Download,
  Upload,
  BarChart3,
  Search,
  Filter
} from "lucide-react";
import { dedupedFetch } from "../utils/api-stream";

export default function WorkflowDashboard() {
  const [monitorData, setMonitorData] = useState<any>(null);
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState<any>(null);
  const [selectedRun, setSelectedRun] = useState<any>(null);
  const [runHistory, setRunHistory] = useState<any[]>([]);
  const [runLogs, setRunLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Active Tab
  const [activeTab, setActiveTab] = useState<
    "MONITOR" | "WORKFLOWS" | "RUNS" | "APPROVALS" | "TEMPLATES" | "METRICS" | "LOGS"
  >("MONITOR");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [mRes, wRes, tRes] = await Promise.all([
        dedupedFetch("/api/workflows/monitor"),
        dedupedFetch("/api/workflows"),
        dedupedFetch("/api/workflows/templates/catalog")
      ]);

      if (mRes?.data) setMonitorData(mRes.data);
      if (wRes?.data) {
        setWorkflows(wRes.data);
        if (wRes.data.length > 0 && !selectedWorkflow) {
          setSelectedWorkflow(wRes.data[0]);
        }
      }
      if (tRes?.data) setTemplates(tRes.data);
    } catch (e) {
      console.error("[WORKFLOW_DASHBOARD] Fetch Error:", e);
    } fontally: {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTrigger = async (workflowId: string) => {
    try {
      await fetch(`/api/workflows/${workflowId}/trigger`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputPayload: { triggerSource: "UI_MANUAL_CLICK" }, priority: "HIGH" })
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleRetry = async (runId: string) => {
    try {
      await fetch(`/api/workflows/runs/${runId}/retry`, { method: "POST" });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handlePause = async (runId: string) => {
    try {
      await fetch(`/api/workflows/runs/${runId}/pause`, { method: "POST" });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleResume = async (runId: string) => {
    try {
      await fetch(`/api/workflows/runs/${runId}/resume`, { method: "POST" });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCancel = async (runId: string) => {
    try {
      await fetch(`/api/workflows/runs/${runId}/cancel`, { method: "POST" });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleApprove = async (approvalId: string, decision: "APPROVED" | "REJECTED") => {
    try {
      await fetch(`/api/workflows/approvals/${approvalId}/decide`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, approverUserId: "user-iyusyusup_a_gmail_com", comment: "Decided via UI" })
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleInstantiateTemplate = async (templateId: string) => {
    try {
      await fetch(`/api/workflows/templates/${templateId}/instantiate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId: "org-default-001" })
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const loadRunDetails = async (run: any) => {
    setSelectedRun(run);
    try {
      const [hRes, lRes] = await Promise.all([
        dedupedFetch(`/api/workflows/runs/${run.runId}/history`),
        dedupedFetch(`/api/workflows/runs/${run.runId}/logs`)
      ]);
      if (hRes?.data) setRunHistory(hRes.data);
      if (lRes?.data) setRunLogs(lRes.data);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs font-black uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                Sprint C7.4 — Enterprise Workflow Automation Platform
              </span>
              <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                HEALTH: {monitorData?.health?.overallScore != null ? `${monitorData.health.overallScore}%` : "—"} {monitorData?.health?.status ?? "—"}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-2 flex items-center gap-2">
              <GitBranch className="w-6 h-6 text-cyan-400" />
              Enterprise Workflow Automation Cockpit
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Multi-step orchestration: Sequential, Parallel, Conditional, Approval gates, Retries, Rollbacks, and Long-running Jobs.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl flex items-center gap-2 border border-slate-700 transition cursor-pointer"
            >
              <Activity className="w-4 h-4 text-cyan-400" />
              REFRESH TELEMETRY
            </button>
          </div>
        </div>
      </div>

      {/* Top Level Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Total Workflows</span>
            <GitBranch className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {monitorData?.summary?.totalWorkflows ?? workflows.length}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Active Definitions</span>
            <span className="text-cyan-400 font-bold">{workflows.filter(w => w.status === "ACTIVE").length}</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Running & Active Jobs</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {monitorData?.summary?.activeRunsCount ?? 0}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Queue Depth</span>
            <span className="text-amber-400 font-bold">{monitorData?.health?.queueDepth ?? 0} JOBS</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Completed Runs</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {monitorData?.summary?.completedRunsCount ?? 0}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Failed Run Rate</span>
            <span className="text-emerald-400 font-bold">{monitorData?.health?.failedRunRatePct ?? 0}%</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Pending Approvals</span>
            <FileCheck2 className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {monitorData?.summary?.pendingApprovalsCount ?? 0}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>CEO Signoff Gates</span>
            <span className="text-purple-400 font-bold">ACTIVE</span>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto font-mono text-xs">
        {[
          { id: "MONITOR", label: "REALTIME MONITOR", icon: Activity },
          { id: "WORKFLOWS", label: `WORKFLOWS (${workflows.length})`, icon: GitBranch },
          { id: "RUNS", label: `EXECUTION RUNS (${monitorData?.summary?.totalRuns ?? 0})`, icon: Zap },
          { id: "APPROVALS", label: `APPROVAL CENTER (${monitorData?.summary?.pendingApprovalsCount ?? 0})`, icon: FileCheck2 },
          { id: "TEMPLATES", label: `TEMPLATES CATALOG (${templates.length})`, icon: Layers },
          { id: "METRICS", label: "PERFORMANCE METRICS", icon: BarChart3 },
          { id: "LOGS", label: "EXECUTION LOGS", icon: Terminal }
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

      {/* TAB CONTENT */}

      {/* 1. MONITOR */}
      {activeTab === "MONITOR" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Active & Running Jobs */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                Active & Running Workflow Jobs
              </h3>

              <div className="space-y-3 font-mono text-xs">
                {(!monitorData?.activeRuns || monitorData.activeRuns.length === 0) ? (
                  <div className="p-8 text-center text-slate-500 bg-slate-950 rounded-xl border border-slate-800">
                    No active background jobs running. Queue clear.
                  </div>
                ) : (
                  monitorData.activeRuns.map((r: any) => (
                    <div key={r.runId} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex justify-between items-center">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            {r.status}
                          </span>
                          <span className="text-white font-bold">{r.runId}</span>
                        </div>
                        <div className="text-slate-400 text-[11px]">
                          Workflow: {r.workflowId} | Current Step: {r.currentStepId || "INITIALIZING"}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handlePause(r.runId)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-lg cursor-pointer"
                          title="Pause Job"
                        >
                          <Pause className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleCancel(r.runId)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-rose-400 rounded-lg cursor-pointer"
                          title="Cancel Job"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Execution Graph & Recent History */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-cyan-400" />
                Recent Workflow Event History
              </h3>

              <div className="space-y-2 font-mono text-xs max-h-80 overflow-y-auto pr-2">
                {monitorData?.recentHistory?.map((h: any) => (
                  <div key={h.historyId} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                          {h.event}
                        </span>
                        <span className="text-slate-200">{h.details}</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-500">{new Date(h.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. WORKFLOWS */}
      {activeTab === "WORKFLOWS" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-cyan-400" />
              Workflow Definitions
            </h3>

            <div className="space-y-3 font-mono text-xs">
              {workflows.map(w => (
                <div
                  key={w.workflowId}
                  onClick={() => setSelectedWorkflow(w)}
                  className={`p-4 rounded-xl border cursor-pointer transition ${
                    selectedWorkflow?.workflowId === w.workflowId
                      ? "bg-slate-950 border-cyan-500/50"
                      : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-white font-bold">{w.name}</span>
                    <span className="text-cyan-400 font-bold">v{w.version}</span>
                  </div>
                  <p className="text-slate-400 text-[11px] font-sans mt-1">{w.description}</p>
                  <div className="mt-3 flex justify-between items-center text-[10px] border-t border-slate-800/80 pt-2 text-slate-400">
                    <span>Steps: {w.steps?.length}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTrigger(w.workflowId);
                      }}
                      className="px-2.5 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 font-bold rounded border border-cyan-500/30 flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3 h-3" /> TRIGGER RUN
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Workflow Graph Detail */}
          {selectedWorkflow && (
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-purple-400" />
                  Workflow Execution Step Graph: {selectedWorkflow.name}
                </h3>
                <span className="text-xs font-mono text-slate-400">ID: {selectedWorkflow.workflowId}</span>
              </div>

              <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4 font-mono text-xs">
                {selectedWorkflow.steps?.map((s: any, idx: number) => (
                  <div key={s.stepId} className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-slate-900 border border-cyan-500/40 text-cyan-400 font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </div>
                    <div className="flex-1 bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-white font-bold">{s.name}</span>
                        <span className="px-2 py-0.5 text-[10px] rounded bg-purple-500/20 text-purple-400 border border-purple-500/30 font-bold">
                          {s.type}
                        </span>
                      </div>
                      <div className="text-slate-400 text-[11px]">Handler: {s.handler}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. RUNS */}
      {activeTab === "RUNS" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono text-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              All Execution Runs
            </h3>

            <div className="space-y-3">
              {monitorData?.completedRuns?.concat(monitorData?.failedRuns || [])?.map((r: any) => (
                <div
                  key={r.runId}
                  onClick={() => loadRunDetails(r)}
                  className={`p-4 rounded-xl border cursor-pointer transition ${
                    selectedRun?.runId === r.runId
                      ? "bg-slate-950 border-amber-500/50"
                      : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-white font-bold">{r.runId}</span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                        r.status === "COMPLETED"
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <div className="text-slate-400 text-[11px] mt-1">
                    Started: {new Date(r.startedAt).toLocaleTimeString()} | Retries: {r.retryCount}
                  </div>

                  {r.status === "FAILED" && (
                    <div className="mt-3 pt-2 border-t border-slate-800 flex justify-end">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRetry(r.runId);
                        }}
                        className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 font-bold rounded border border-amber-500/30 flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" /> RETRY RUN
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Run Detail Inspection */}
          {selectedRun && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                Run Inspection: {selectedRun.runId}
              </h3>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="text-slate-300 font-bold">Audit History Trail</div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {runHistory.map((h: any) => (
                    <div key={h.historyId} className="text-[11px] text-slate-400 flex justify-between">
                      <span>• {h.details}</span>
                      <span className="text-[10px] text-slate-500">{new Date(h.timestamp).toLocaleTimeString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="text-slate-300 font-bold">Execution Logs</div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 font-mono text-[10px]">
                  {runLogs.map((l: any) => (
                    <div key={l.logId} className="text-cyan-400">
                      [{l.level}] {l.message}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. APPROVAL CENTER */}
      {activeTab === "APPROVALS" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 font-mono text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-purple-400" />
            Workflow Approval Gates
          </h3>

          <div className="space-y-3">
            {monitorData?.pendingApprovals?.length === 0 ? (
              <div className="p-8 text-center text-slate-500 bg-slate-950 rounded-xl border border-slate-800">
                No pending approval gates awaiting signoff.
              </div>
            ) : (
              monitorData?.pendingApprovals?.map((a: any) => (
                <div key={a.approvalId} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex justify-between items-center">
                  <div>
                    <div className="text-white font-bold">{a.title}</div>
                    <div className="text-slate-400 text-[11px]">Workflow: {a.workflowId} | Run: {a.runId}</div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleApprove(a.approvalId, "APPROVED")}
                      className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-lg cursor-pointer"
                    >
                      APPROVE
                    </button>
                    <button
                      onClick={() => handleApprove(a.approvalId, "REJECTED")}
                      className="px-3 py-1.5 bg-rose-500 hover:bg-rose-400 text-white font-bold rounded-lg cursor-pointer"
                    >
                      REJECT
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 5. TEMPLATES */}
      {activeTab === "TEMPLATES" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 font-mono text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            System Workflow Templates Catalog
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map(t => (
              <div key={t.templateId} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-white font-bold text-sm">{t.name}</span>
                  <span className="px-2 py-0.5 text-[10px] rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-bold">
                    {t.category}
                  </span>
                </div>
                <p className="text-slate-400 text-[11px] font-sans">{t.description}</p>

                <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-[10px] text-slate-500">Steps: {t.steps?.length}</span>
                  <button
                    onClick={() => handleInstantiateTemplate(t.templateId)}
                    className="px-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 font-bold rounded-xl border border-cyan-500/30 cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> INSTANTIATE
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. METRICS */}
      {activeTab === "METRICS" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 font-mono text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-amber-400" />
            Performance & Duration Metrics
          </h3>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="text-white font-bold">Master Autonomous Video Production & Publishing</div>
            <div className="grid grid-cols-3 gap-4 text-center pt-2">
              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">TOTAL RUNS</div>
                <div className="text-lg font-bold text-white">24</div>
              </div>
              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">SUCCESS RATE</div>
                <div className="text-lg font-bold text-emerald-400">95.8%</div>
              </div>
              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">AVG DURATION</div>
                <div className="text-lg font-bold text-cyan-400">45.2s</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. LOGS */}
      {activeTab === "LOGS" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 font-mono text-xs">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            Global Workflow Execution Logs
          </h3>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5 max-h-96 overflow-y-auto font-mono text-[11px]">
            {monitorData?.recentLogs?.map((l: any) => (
              <div key={l.logId} className="flex items-center gap-3">
                <span className="text-slate-500 text-[10px]">{new Date(l.timestamp).toLocaleTimeString()}</span>
                <span className="text-amber-400 font-bold">[{l.level}]</span>
                <span className="text-slate-300">{l.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
