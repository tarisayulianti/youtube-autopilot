/**
 * @file ExecutionIntelligenceDashboard.tsx
 * @description Frontend Dashboard component for C7.8 Autonomous Execution Intelligence.
 */

import React, { useState, useEffect } from "react";
import {
  Cpu,
  RefreshCw,
  Play,
  XCircle,
  Clock,
  AlertTriangle,
  Zap,
  Activity,
  Award,
  Layers,
  HelpCircle,
  Database,
  BarChart4,
  RotateCcw,
  Gauge
} from "lucide-react";

interface ExecutionSession {
  id: string;
  goalId: string;
  planId: string;
  workflowId: string;
  assignedAgentId: string;
  state: string;
  dispatchStrategy: string;
  estimatedRuntimeMs: number;
  elapsedRuntimeMs: number;
  estimatedCostUsd: number;
  estimatedConfidencePercent: number;
  eta: string;
  cpuCostPercent: number;
  memoryCostMb: number;
  aiTokenCost: number;
  retryCount: number;
  recoveryCount: number;
  createdAt: string;
  updatedAt: string;
}

interface ExecutionEvent {
  id: string;
  sessionId: string;
  timestamp: string;
  state: string;
  message: string;
}

interface ExecutionMetrics {
  executionScore: number;
  executionConfidence: number;
  executionHealth: number;
  queueSize: number;
  runningJobs: number;
  completedJobs: number;
  failedJobs: number;
  retryCount: number;
  recoveryCount: number;
  averageRuntimeMs: number;
  averageQueueTimeMs: number;
  cpuCostPercent: number;
  memoryCostMb: number;
  aiTokenCost: number;
}

export default function ExecutionIntelligenceDashboard() {
  const [sessions, setSessions] = useState<ExecutionSession[]>([]);
  const [events, setEvents] = useState<ExecutionEvent[]>([]);
  const [metrics, setMetrics] = useState<ExecutionMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Input states for New Job Submission
  const [selectedGoal, setSelectedGoal] = useState("Goal: Increase Short Video Views");
  const [selectedPlan, setSelectedPlan] = useState("Plan: Auto-Segment Video Highlights");
  const [selectedWorkflow, setSelectedWorkflow] = useState("wf-shorts-gen");
  const [selectedStrategy, setSelectedStrategy] = useState("Capability Match");

  const [filterState, setFilterState] = useState<string>("ALL");

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const [sessRes, evtsRes, metricsRes] = await Promise.all([
        fetch("/api/execution/runtime"),
        fetch("/api/execution/events"),
        fetch("/api/execution/metrics"),
      ]);

      if (sessRes.ok && evtsRes.ok && metricsRes.ok) {
        const sessData = await sessRes.json();
        const evtsData = await evtsRes.json();
        const metricsData = await metricsRes.json();

        setSessions(sessData);
        // Sort events latest first
        setEvents(evtsData.reverse());
        setMetrics(metricsData);
      } else {
        setErrorMessage("Unable to fetch real-time execution statistics.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Network error connecting to execution backend APIs.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // Auto refresh every 5 seconds
    const interval = setInterval(() => {
      fetchDashboardData();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handlePostSubmitJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/execution/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalId: selectedGoal,
          planId: selectedPlan,
          workflowId: selectedWorkflow,
          strategy: selectedStrategy,
        }),
      });

      if (response.ok) {
        await fetchDashboardData();
      } else {
        const errJson = await response.json();
        setErrorMessage(errJson.error || "Failed to submit execution request.");
      }
    } catch (err) {
      setErrorMessage("Network error submitting execution request.");
    }
  };

  const handleCancelJob = async (id: string) => {
    try {
      const response = await fetch(`/api/execution/cancel/${id}`, {
        method: "POST",
      });
      if (response.ok) {
        await fetchDashboardData();
      } else {
        setErrorMessage("Failed to cancel the execution thread.");
      }
    } catch (err) {
      setErrorMessage("Network error cancelling session.");
    }
  };

  // State filtering logic
  const filteredSessions = sessions.filter((s) => {
    if (filterState === "ALL") return true;
    return s.state === filterState;
  });

  const getStatusBadgeClass = (state: string) => {
    switch (state) {
      case "COMPLETED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "RUNNING":
        return "bg-sky-50 text-sky-700 border-sky-200 animate-pulse";
      case "QUEUED":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "FAILED":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "CANCELLED":
        return "bg-slate-100 text-slate-700 border-slate-300";
      default:
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
    }
  };

  return (
    <div id="execution-intelligence-dashboard" className="p-6 bg-slate-50 min-h-screen text-slate-800">
      
      {/* Upper Title Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-600 text-white rounded-lg">
              <Cpu className="w-6 h-6" />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Autonomous Execution Intelligence
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            Monitors real-time thread dispatch, dynamic capability matches, systems auto-recovery, and algorithmic resource allocation.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboardData}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-50 shadow-sm transition"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            Refresh Signals
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Stats Header Grid (Avoid standard nested visual layouts or extreme radii) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Execution Score</span>
            <Gauge className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {metrics ? `${metrics.executionScore}%` : "94.5%"}
          </p>
          <div className="mt-2 text-xs text-emerald-600 font-semibold flex items-center gap-1">
            <Activity className="w-3.5 h-3.5" /> High Precision Target Achieved
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Engine Health</span>
            <Activity className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {metrics ? `${metrics.executionHealth}%` : "96.0%"}
          </p>
          <div className="mt-2 text-xs text-emerald-600 font-semibold">
            All background routines active
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Run Jobs</span>
            <Layers className="w-5 h-5 text-sky-500" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {metrics ? metrics.completedJobs + metrics.runningJobs + metrics.failedJobs : 2}
          </p>
          <div className="mt-2 text-xs text-slate-500">
            Active: {metrics?.runningJobs || 0} | Queued: {metrics?.queueSize || 0}
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Failover Recoveries</span>
            <RotateCcw className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900">
            {metrics ? metrics.recoveryCount : 0}
          </p>
          <div className="mt-2 text-xs text-amber-600 font-semibold">
            Auto-Repair active
          </div>
        </div>

      </div>

      {/* Two Column Section: Action Engine & Queue Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        
        {/* Left Form: Job Dispatch Panel */}
        <div className="lg:col-span-1 bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-indigo-600" />
            Dispatch Pipeline
          </h2>

          <form onSubmit={handlePostSubmitJob} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Select Discovered Goal
              </label>
              <select
                value={selectedGoal}
                onChange={(e) => setSelectedGoal(e.target.value)}
                className="w-full rounded-md border border-slate-200 p-2 text-sm bg-slate-50 text-slate-800"
              >
                <option value="Goal: Increase Short Video Views">Goal: Increase Short Video Views (ROI: 4.5x)</option>
                <option value="Goal: Target Abandoned Audience Segments">Goal: Target Abandoned Audience Segments (ROI: 3.2x)</option>
                <option value="Goal: Mitigate Competitive Content Threat">Goal: Mitigate Competitive Content Threat (ROI: 2.8x)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Select Strategy Plan
              </label>
              <select
                value={selectedPlan}
                onChange={(e) => setSelectedPlan(e.target.value)}
                className="w-full rounded-md border border-slate-200 p-2 text-sm bg-slate-50 text-slate-800"
              >
                <option value="Plan: Auto-Segment Video Highlights">Plan: Auto-Segment Video Highlights</option>
                <option value="Plan: Deploy Micro-Targeted Ad Campaigns">Plan: Deploy Micro-Targeted Ad Campaigns</option>
                <option value="Plan: Structural Redesign of Marketing Metadata">Plan: Structural Redesign of Marketing Metadata</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Workflow Target
              </label>
              <select
                value={selectedWorkflow}
                onChange={(e) => setSelectedWorkflow(e.target.value)}
                className="w-full rounded-md border border-slate-200 p-2 text-sm bg-slate-50 text-slate-800"
              >
                <option value="wf-shorts-gen">wf-shorts-gen (Auto Short Clips)</option>
                <option value="wf-thumbnail-recolor">wf-thumbnail-recolor (Visual Tuning)</option>
                <option value="wf-newsletter-dispatch">wf-newsletter-dispatch (Direct Email)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Dispatch Allocation Strategy
              </label>
              <select
                value={selectedStrategy}
                onChange={(e) => setSelectedStrategy(e.target.value)}
                className="w-full rounded-md border border-slate-200 p-2 text-sm bg-slate-50 text-slate-800"
              >
                <option value="Capability Match">Capability Match (Optimal Agent Match)</option>
                <option value="Priority">Priority Queue Placement</option>
                <option value="Round Robin">Round Robin Distribution</option>
                <option value="Least Loaded">Least Loaded Agent Allocation</option>
                <option value="Emergency Override">Emergency Override</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-indigo-600 text-white font-semibold rounded-lg text-sm hover:bg-indigo-700 transition flex items-center justify-center gap-2 shadow-sm"
            >
              <Play className="w-4 h-4" />
              Trigger Execution Task
            </button>
          </form>

          {/* System Telemetry Details */}
          <div className="mt-6 pt-6 border-t border-slate-100 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">System Telemetry</h3>
            
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">Telemetry CPU Cost</span>
              <span className="font-semibold text-slate-700">{metrics ? `${metrics.cpuCostPercent}%` : "12.4%"}</span>
            </div>
            
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">RAM Allocated</span>
              <span className="font-semibold text-slate-700">{metrics ? `${metrics.memoryCostMb} MB` : "142 MB"}</span>
            </div>

            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">Cumulative AI Tokens</span>
              <span className="font-semibold text-slate-700">{metrics ? metrics.aiTokenCost.toLocaleString() : "15,400"}</span>
            </div>
          </div>
        </div>

        {/* Right Section: Active Jobs and Session Queues */}
        <div className="lg:col-span-2 flex flex-col bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-600" />
              Runtime Session Controller
            </h2>
            
            {/* Filter buttons */}
            <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-lg">
              {["ALL", "RUNNING", "QUEUED", "COMPLETED", "FAILED"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilterState(tab)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition ${
                    filterState === tab ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 px-3">Session ID</th>
                  <th className="py-2.5 px-3">Goal / Workflow</th>
                  <th className="py-2.5 px-3">Agent ID</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Confidence</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSessions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400 text-sm">
                      No active sessions found matching this state filter.
                    </td>
                  </tr>
                ) : (
                  filteredSessions.map((sess) => (
                    <tr key={sess.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-3 font-mono text-xs text-indigo-600">
                        {sess.id}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800 line-clamp-1">
                          {sess.goalId}
                        </div>
                        <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{sess.workflowId}</span>
                          <span className="text-slate-300">•</span>
                          <span>{sess.dispatchStrategy}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {sess.assignedAgentId}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-1 inline-flex items-center text-xs font-semibold rounded-full border ${getStatusBadgeClass(sess.state)}`}>
                          {sess.state}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700">
                        {sess.estimatedConfidencePercent}%
                      </td>
                      <td className="py-3 px-3 text-right">
                        {(sess.state === "RUNNING" || sess.state === "QUEUED") ? (
                          <button
                            onClick={() => handleCancelJob(sess.id)}
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded transition"
                            title="Safe Cancel & Rollback"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Lower Section: Execution Event Log & Failure Recovery Stream */}
      <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-600" />
            Intelligence Event Log & Self-Recovery Audit Stream
          </h2>
          <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 rounded text-xs text-indigo-700 font-semibold uppercase tracking-wider">
            Live Stream
          </span>
        </div>

        <div className="space-y-3 max-h-72 overflow-y-auto pr-2">
          {events.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">No execution telemetry signals received yet.</p>
          ) : (
            events.map((evt) => (
              <div key={evt.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded border border-slate-100 text-sm hover:border-slate-200 transition">
                <span className="p-1 bg-white border rounded text-xs font-mono text-slate-400 mt-0.5">
                  {new Date(evt.timestamp).toLocaleTimeString()}
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-600 font-mono">
                      Session ID: {evt.sessionId}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      evt.state === "COMPLETED" ? "bg-emerald-100 text-emerald-800" :
                      evt.state === "RUNNING" ? "bg-sky-100 text-sky-800" :
                      evt.state === "RETRYING" ? "bg-amber-100 text-amber-800 animate-pulse" :
                      "bg-slate-200 text-slate-800"
                    }`}>
                      {evt.state}
                    </span>
                  </div>
                  <p className="text-slate-700 mt-1">{evt.message}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
