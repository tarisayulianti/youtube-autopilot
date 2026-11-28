import React, { useState, useEffect } from "react";
import { 
  Award, Cpu, GitBranch, Activity, CheckCircle2, AlertTriangle, 
  XCircle, Compass, TrendingUp, BarChart3, Brain, Hammer, Scale, 
  MessageSquare, Plus, RefreshCw, Play, HelpCircle, GitCommit, Eye, Archive
} from "lucide-react";

interface GoalNode {
  id: string;
  parentId?: string;
  type: "MISSION" | "GOAL" | "OBJECTIVE" | "PLAN" | "TASK" | "SUBTASK" | "ACTION";
  name: string;
  description: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "REPLANNING";
  priority: "LOW" | "MEDIUM" | "HIGH" | "EMERGENCY";
  ownerAgentId: string;
  deadline: string;
  confidence: number;
  dependencies: string[];
  progress: number;
}

interface ReasoningStep {
  stepId: string;
  chainId: string;
  mode: string;
  hypothesis: string;
  premise: string;
  logic: string;
  conclusion: string;
  confidenceScore: number;
  timestamp: string;
}

interface ReasoningChain {
  chainId: string;
  goalId: string;
  title: string;
  steps: ReasoningStep[];
  createdAt: string;
}

interface CausalLink {
  cause: string;
  effect: string;
  probability: number;
  description: string;
}

interface CausalGraph {
  nodes: string[];
  links: CausalLink[];
}

interface ToolSelection {
  toolId: string;
  name: string;
  provider: string;
  latencyMs: number;
  costUsd: number;
  confidence: number;
  availability: string;
}

interface VerificationReport {
  reportId: string;
  taskId: string;
  status: "PASS" | "WARNING" | "FAIL";
  confidenceScore: number;
  details: string;
  verifierAgentId: string;
  timestamp: string;
}

interface ReflectionReport {
  reportId: string;
  taskId: string;
  expected: string;
  actual: string;
  difference: string;
  lessons: string[];
  improvements: string[];
  timestamp: string;
}

interface CriticReport {
  reportId: string;
  planId: string;
  decisionQuality: string;
  reasoningQuality: string;
  planQuality: string;
  executionQuality: string;
  resultQuality: string;
  score: number;
  needsReplanning: boolean;
  feedback: string;
  criticAgentId: string;
  timestamp: string;
}

export default function PlanningReasoningDashboard() {
  const [nodes, setNodes] = useState<GoalNode[]>([]);
  const [chains, setChains] = useState<ReasoningChain[]>([]);
  const [causalGraph, setCausalGraph] = useState<CausalGraph>({ nodes: [], links: [] });
  const [tools, setTools] = useState<ToolSelection[]>([]);
  const [verifications, setVerifications] = useState<VerificationReport[]>([]);
  const [reflections, setReflections] = useState<ReflectionReport[]>([]);
  const [criticisms, setCriticisms] = useState<CriticReport[]>([]);
  const [metrics, setMetrics] = useState<any>({
    overallScore: 94,
    totalGoalsCreated: 4,
    completedGoals: 0,
    failedGoals: 0,
    replannedCount: 0,
    reasoningChainsCount: 1
  });

  // Form states
  const [newMissionName, setNewMissionName] = useState("");
  const [newMissionDesc, setNewMissionDesc] = useState("");
  const [selectedGoalForReasoning, setSelectedGoalForReasoning] = useState("");
  const [reasoningMode, setReasoningMode] = useState("DEDUCTIVE");
  const [reasoningTopic, setReasoningTopic] = useState("");
  const [selectedCapability, setSelectedCapability] = useState("IMAGE_GENERATION");
  const [recommendedTool, setRecommendedTool] = useState<ToolSelection | null>(null);

  // Status flags
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<"hierarchy" | "reasoning" | "causal" | "tools" | "reports">("hierarchy");

  const fetchData = async () => {
    setIsRefreshing(true);
    try {
      const [
        goalsRes, chainsRes, causalRes, toolsRes, verRes, refRes, critRes, metricsRes
      ] = await Promise.all([
        fetch("/api/planning/goals").then(r => r.json()),
        fetch("/api/planning/reasoning").then(r => r.json()),
        fetch("/api/planning/causal").then(r => r.json()),
        fetch("/api/planning/tools").then(r => r.json()),
        fetch("/api/planning/verification").then(r => r.json()),
        fetch("/api/planning/reflection").then(r => r.json()),
        fetch("/api/planning/critic").then(r => r.json()),
        fetch("/api/planning/metrics").then(r => r.json())
      ]);

      if (goalsRes.success) setNodes(goalsRes.data);
      if (chainsRes.success) setChains(chainsRes.data);
      if (causalRes.success) setCausalGraph(causalRes.data);
      if (toolsRes.success) setTools(toolsRes.data);
      if (verRes.success) setVerifications(verRes.data);
      if (refRes.success) setReflections(refRes.data);
      if (critRes.success) setCriticisms(critRes.data);
      if (metricsRes.success) setMetrics(metricsRes.data);
    } catch (err) {
      console.error("Failed to fetch planning telemetry datasets:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      fetchData();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMissionName || !newMissionDesc) return;

    try {
      const res = await fetch("/api/planning/mission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newMissionName, description: newMissionDesc, deadlineDays: 30 })
      }).then(r => r.json());

      if (res.success) {
        setNewMissionName("");
        setNewMissionDesc("");
        fetchData();
      }
    } catch (err) {
      console.error("Failed to initiate autonomous mission:", err);
    }
  };

  const handleDecomposeNode = async (nodeId: string) => {
    try {
      const res = await fetch(`/api/planning/goals/${nodeId}/decompose`, {
        method: "POST"
      }).then(r => r.json());
      if (res.success) {
        fetchData();
      }
    } catch (err) {
      console.error("Failed to decompose goal node:", err);
    }
  };

  const handleDispatchNode = async (nodeId: string) => {
    try {
      const res = await fetch(`/api/planning/goals/${nodeId}/dispatch`, {
        method: "POST"
      }).then(r => r.json());
      if (res.success) {
        alert(`Dispatched successfully to Agent Orchestrator! Task ID: ${res.data.taskId}`);
        fetchData();
      } else {
        alert(`Dispatch failed: ${res.error}`);
      }
    } catch (err) {
      console.error("Failed to dispatch planning node:", err);
    }
  };

  const handleTriggerReasoning = async (e: React.FormEvent) => {
    e.preventDefault();
    const goalId = selectedGoalForReasoning || (nodes[0]?.id || "");
    if (!goalId || !reasoningTopic) return;

    try {
      const res = await fetch("/api/planning/reasoning", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalId, mode: reasoningMode, topic: reasoningTopic })
      }).then(r => r.json());

      if (res.success) {
        setReasoningTopic("");
        fetchData();
      }
    } catch (err) {
      console.error("Failed to append reasoning step:", err);
    }
  };

  const handleRecommendTool = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/planning/tools/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ capability: selectedCapability })
      }).then(r => r.json());

      if (res.success) {
        setRecommendedTool(res.data);
      }
    } catch (err) {
      console.error("Failed to select best tool:", err);
    }
  };

  // Render colored status badges
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">COMPLETED</span>;
      case "RUNNING":
        return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200 animate-pulse">RUNNING</span>;
      case "REPLANNING":
        return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">REPLANNING</span>;
      case "FAILED":
        return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">FAILED</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-800 border border-gray-200">PENDING</span>;
    }
  };

  // Render colored priority badges
  const renderPriorityBadge = (priority: string) => {
    switch (priority) {
      case "EMERGENCY":
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-200 text-rose-900">EMERGENCY</span>;
      case "HIGH":
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-200 text-amber-900">HIGH</span>;
      default:
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-800">NORMAL</span>;
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-md shadow-indigo-100">
            <Brain className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Autonomous Multi-Agent Planning & Reasoning</h1>
            <p className="text-xs text-slate-500 font-medium">Sprint C7.6 — Real-time Hierarchical Goal Orchestration & Causal Evaluation</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl px-4 py-1.5 text-right">
            <span className="text-[10px] uppercase font-bold text-indigo-600 block tracking-wider">Brain Integrity Score</span>
            <span className="text-lg font-extrabold text-indigo-900">{metrics.overallScore != null ? `${metrics.overallScore}%` : "—"}</span>
          </div>

          <button 
            onClick={fetchData}
            disabled={isRefreshing}
            className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition shadow-sm hover:shadow active:scale-95 disabled:opacity-55"
          >
            <RefreshCw className={`h-5 w-5 text-slate-600 ${isRefreshing ? "animate-spin text-indigo-600" : ""}`} />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto p-6 space-y-6">
        
        {/* Quick Metrics Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3">
            <div className="bg-blue-50 text-blue-600 p-2.5 rounded-lg">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500 block font-medium">Total Goals Created</span>
              <span className="text-xl font-bold text-slate-900">{metrics.totalGoalsCreated ?? "—"}</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3">
            <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-lg">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500 block font-medium">Completed Milestones</span>
              <span className="text-xl font-bold text-slate-900">{metrics.completedGoals || 0}</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3">
            <div className="bg-amber-50 text-amber-600 p-2.5 rounded-lg">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500 block font-medium">Replanned Tasks</span>
              <span className="text-xl font-bold text-slate-900">{metrics.replannedCount || 0}</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3">
            <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-lg">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500 block font-medium">Reasoning Chains</span>
              <span className="text-xl font-bold text-slate-900">{metrics.reasoningChainsCount ?? "—"}</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3 col-span-1 sm:col-span-2 lg:col-span-1">
            <div className="bg-violet-50 text-violet-600 p-2.5 rounded-lg">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500 block font-medium">Critic Reports</span>
              <span className="text-xl font-bold text-slate-900">{criticisms.length}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Modals / Form Blocks Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Create Mission Form */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
              <Plus className="h-5 w-5 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Deploy New Mission Goal</h2>
            </div>

            <form onSubmit={handleCreateMission} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Mission Name</label>
                <input 
                  type="text" 
                  value={newMissionName}
                  onChange={e => setNewMissionName(e.target.value)}
                  placeholder="e.g. Maximize Channel Revenue"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Target Description / Constraints</label>
                <textarea 
                  value={newMissionDesc}
                  onChange={e => setNewMissionDesc(e.target.value)}
                  placeholder="Describe goal criteria, limits, and expected outcomes..."
                  rows={3}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <button 
                type="submit"
                className="w-full py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition shadow"
              >
                Launch Mission & Auto Decompose
              </button>
            </form>
          </div>

          {/* Trigger Reasoning Engine Form */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
              <Brain className="h-5 w-5 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Execute Logical Reasoning</h2>
            </div>

            <form onSubmit={handleTriggerReasoning} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Target Context / Goal</label>
                <select 
                  value={selectedGoalForReasoning}
                  onChange={e => setSelectedGoalForReasoning(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="">-- Choose active Goal node --</option>
                  {nodes.map(node => (
                    <option key={node.id} value={node.id}>{node.type}: {node.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Reasoning Profile</label>
                  <select 
                    value={reasoningMode}
                    onChange={e => setReasoningMode(e.target.value)}
                    className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white font-medium"
                  >
                    <option value="DEDUCTIVE">Deductive</option>
                    <option value="INDUCTIVE">Inductive</option>
                    <option value="ABDUCTIVE">Abductive</option>
                    <option value="CAUSAL">Causal</option>
                    <option value="COUNTERFACTUAL">Counterfactual</option>
                    <option value="STRATEGIC">Strategic</option>
                    <option value="EXECUTIVE">Executive</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Inquiry / Topic</label>
                  <input 
                    type="text"
                    value={reasoningTopic}
                    onChange={e => setReasoningTopic(e.target.value)}
                    placeholder="e.g. drop in retention"
                    className="w-full text-xs px-2.5 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition shadow"
              >
                Append Reasoning Chain Step
              </button>
            </form>
          </div>

          {/* Dynamic Tool Selector Form */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
              <Hammer className="h-5 w-5 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Dynamic Tool Selector</h2>
            </div>

            <form onSubmit={handleRecommendTool} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Required Capability Profile</label>
                <select 
                  value={selectedCapability}
                  onChange={e => setSelectedCapability(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white font-medium"
                >
                  <option value="IMAGE_GENERATION">IMAGE_GENERATION (Imagen)</option>
                  <option value="VOICE_SYNTHESIS">VOICE_SYNTHESIS (ElevenLabs)</option>
                  <option value="VIDEO_TRANSCODE">VIDEO_TRANSCODE (FFmpeg)</option>
                  <option value="PUBLISHING_YOUTUBE">PUBLISHING_YOUTUBE (YouTube)</option>
                  <option value="ANALYTICS">ANALYTICS (D3/Recharts)</option>
                  <option value="TEXT_REASONING">TEXT_REASONING (Gemini)</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full py-2 bg-slate-800 text-white rounded-lg text-xs font-bold hover:bg-slate-900 transition shadow"
              >
                Determine Optimal Provider
              </button>
            </form>

            {recommendedTool && (
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{recommendedTool.name}</span>
                  <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-800 font-extrabold rounded text-[9px] uppercase">{recommendedTool.provider}</span>
                </div>
                <div className="grid grid-cols-3 gap-1 text-slate-600 font-medium text-[10px]">
                  <div>Latency: <b className="text-indigo-900">{recommendedTool.latencyMs}ms</b></div>
                  <div>Cost: <b className="text-indigo-900">${recommendedTool.costUsd}</b></div>
                  <div>Confidence: <b className="text-indigo-900">{recommendedTool.confidence}%</b></div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Tabs Control */}
        <div className="border-b border-slate-200 flex space-x-1">
          <button 
            onClick={() => setActiveTab("hierarchy")}
            className={`px-4 py-2 text-xs font-bold tracking-wider uppercase border-b-2 transition ${activeTab === "hierarchy" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-900"}`}
          >
            Mission & Goal Hierarchy
          </button>
          <button 
            onClick={() => setActiveTab("reasoning")}
            className={`px-4 py-2 text-xs font-bold tracking-wider uppercase border-b-2 transition ${activeTab === "reasoning" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-900"}`}
          >
            Reasoning Chain Timeline
          </button>
          <button 
            onClick={() => setActiveTab("causal")}
            className={`px-4 py-2 text-xs font-bold tracking-wider uppercase border-b-2 transition ${activeTab === "causal" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-900"}`}
          >
            Causal Graphs
          </button>
          <button 
            onClick={() => setActiveTab("tools")}
            className={`px-4 py-2 text-xs font-bold tracking-wider uppercase border-b-2 transition ${activeTab === "tools" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-900"}`}
          >
            Available Tools
          </button>
          <button 
            onClick={() => setActiveTab("reports")}
            className={`px-4 py-2 text-xs font-bold tracking-wider uppercase border-b-2 transition ${activeTab === "reports" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-900"}`}
          >
            Critic & Verification Reports
          </button>
        </div>

        {/* Tab Contents */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          
          {/* TAB 1: Hierarchy Tree */}
          {activeTab === "hierarchy" && (
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Hierarchical Mission Decomposition</h3>
                  <p className="text-xs text-slate-500">Goal progression path from high-level objectives down to leaf actions.</p>
                </div>
                <div className="text-xs text-indigo-600 font-bold flex items-center space-x-1">
                  <Play className="h-4 w-4 animate-pulse" />
                  <span>Interactive Real-time Planner Active</span>
                </div>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
                {nodes.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs font-medium">No active goal nodes found. Launch a new mission to begin.</div>
                ) : (
                  nodes.map(node => (
                    <div key={node.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-indigo-50/30 transition">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase ${
                            node.type === "MISSION" ? "bg-purple-100 text-purple-800 border border-purple-200" :
                            node.type === "GOAL" ? "bg-indigo-100 text-indigo-800 border border-indigo-200" :
                            node.type === "OBJECTIVE" ? "bg-blue-100 text-blue-800 border border-blue-200" :
                            node.type === "PLAN" ? "bg-amber-100 text-amber-800 border border-amber-200" :
                            "bg-slate-100 text-slate-800 border border-slate-200"
                          }`}>
                            {node.type}
                          </span>
                          <span className="font-bold text-sm text-slate-900">{node.name}</span>
                          {renderPriorityBadge(node.priority)}
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed font-medium max-w-2xl">{node.description}</p>
                        
                        <div className="flex items-center space-x-4 text-[11px] text-slate-400 font-semibold pt-1">
                          <div>Owner: <span className="text-indigo-600">{node.ownerAgentId}</span></div>
                          <div>Deadline: <span className="text-slate-600">{new Date(node.deadline).toLocaleDateString()}</span></div>
                          {node.parentId && <div>Parent: <span className="text-slate-500 font-mono">{node.parentId}</span></div>}
                        </div>
                      </div>

                      {/* Progress, Status, Actions */}
                      <div className="flex items-center space-x-6 min-w-[280px] justify-between">
                        <div className="flex-1 max-w-[120px] space-y-1 text-right">
                          <div className="text-[10px] text-slate-400 font-bold uppercase">Progress: {node.progress}%</div>
                          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-600 h-full rounded-full transition-all duration-500" style={{ width: `${node.progress}%` }}></div>
                          </div>
                        </div>

                        <div className="text-right space-y-1.5">
                          <div>{renderStatusBadge(node.status)}</div>
                          <div className="flex items-center space-x-2">
                            {node.type !== "TASK" && node.type !== "SUBTASK" && node.type !== "ACTION" ? (
                              <button 
                                onClick={() => handleDecomposeNode(node.id)}
                                className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-wide hover:underline"
                              >
                                Decompose
                              </button>
                            ) : (
                              <button 
                                onClick={() => handleDispatchNode(node.id)}
                                className="text-[10px] font-bold text-emerald-600 hover:text-emerald-800 uppercase tracking-wide hover:underline flex items-center space-x-0.5"
                              >
                                <span>Dispatch Task</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Reasoning chains */}
          {activeTab === "reasoning" && (
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">Multi-Agent Deductive & Causal Reasoning Timeline</h3>
                <p className="text-xs text-slate-500">Append-only audit ledger of cognitive processes executed by active agent identities.</p>
              </div>

              <div className="space-y-6">
                {chains.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs font-medium">No reasoning logs recorded yet. Try running a cycle using the panel above.</div>
                ) : (
                  chains.map(chain => (
                    <div key={chain.chainId} className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50 p-5 space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <div className="flex items-center space-x-2">
                          <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                            <GitCommit className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="text-[10px] font-mono text-slate-400 font-bold uppercase block">Chain: {chain.chainId}</span>
                            <span className="font-bold text-xs text-slate-900">{chain.title}</span>
                          </div>
                        </div>
                        <span className="text-[11px] text-slate-400 font-semibold">{new Date(chain.createdAt).toLocaleTimeString()}</span>
                      </div>

                      <div className="space-y-4">
                        {chain.steps.map((step, idx) => (
                          <div key={step.stepId} className="flex space-x-3 items-start relative pl-4 border-l-2 border-indigo-200">
                            <div className="absolute left-[-5px] top-1.5 w-2.5 h-2.5 bg-indigo-500 rounded-full"></div>
                            
                            <div className="space-y-1.5 flex-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded uppercase bg-slate-100 text-slate-800">
                                  Step {idx + 1}: {step.mode}
                                </span>
                                <span className="text-[11px] font-bold text-indigo-600">Confidence: {step.confidenceScore}%</span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-semibold text-slate-700 bg-white p-3 border border-slate-100 rounded-xl">
                                <div>
                                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Hypothesis / Probe</span>
                                  <p className="text-slate-900 font-bold">{step.hypothesis}</p>
                                </div>
                                <div>
                                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Premise</span>
                                  <p>{step.premise}</p>
                                </div>
                                <div>
                                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Logics Applied</span>
                                  <p>{step.logic}</p>
                                </div>
                                <div>
                                  <span className="text-[10px] text-indigo-500 block font-bold uppercase">Conclusion / Verdict</span>
                                  <p className="text-indigo-900 font-extrabold">{step.conclusion}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Causal Graphs */}
          {activeTab === "causal" && (
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">Deterministic Cause-Effect Graphs</h3>
                <p className="text-xs text-slate-500">Symptom traceback map tracing key drop anomalies down to root causes.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Visual causal linkages */}
                <div className="border border-slate-200 rounded-2xl bg-slate-50/50 p-5 space-y-4">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block border-b border-slate-200 pb-2">Active Causal Links</span>
                  <div className="space-y-3">
                    {causalGraph.links.length === 0 ? (
                      <div className="text-center p-6 text-xs text-slate-400">No causal correlations defined.</div>
                    ) : (
                      causalGraph.links.map((link, idx) => (
                        <div key={idx} className="bg-white border border-slate-150 p-3 rounded-xl shadow-sm flex items-start justify-between space-x-3 text-xs">
                          <div className="space-y-1.5 flex-1">
                            <div className="flex items-center space-x-1.5 font-bold">
                              <span className="text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded text-[10px]">{link.cause}</span>
                              <span className="text-slate-400">───&gt;</span>
                              <span className="text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded text-[10px]">{link.effect}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 font-medium">{link.description}</p>
                          </div>
                          <div className="text-right min-w-[70px]">
                            <span className="text-[10px] block text-slate-400 font-bold uppercase">Prob. Score</span>
                            <span className="text-sm font-extrabold text-indigo-600">{Math.floor(link.probability * 100)}%</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Simulated diagnostic trace */}
                <div className="border border-slate-200 rounded-2xl p-5 bg-white space-y-4">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block border-b border-slate-200 pb-2">Diagnostic Traceback Solver</span>
                  <div className="space-y-3 text-xs">
                    <p className="text-slate-500 font-medium">Tracing anomalies on CTR drops down through historical contrast triggers:</p>
                    
                    <div className="space-y-4 relative pl-4 border-l border-slate-200">
                      <div className="relative">
                        <div className="absolute left-[-21px] top-1 bg-rose-600 w-2.5 h-2.5 rounded-full"></div>
                        <span className="font-bold text-slate-900">Symptom Detected</span>
                        <p className="text-slate-500 text-[11px]">Reduced Monthly RPM Revenue</p>
                      </div>

                      <div className="relative">
                        <div className="absolute left-[-21px] top-1 bg-amber-500 w-2.5 h-2.5 rounded-full"></div>
                        <span className="font-bold text-slate-900">Intermediate Effect</span>
                        <p className="text-slate-500 text-[11px]">CTR Drop to 2.8% (Likelihood: 92%)</p>
                      </div>

                      <div className="relative">
                        <div className="absolute left-[-21px] top-1 bg-indigo-600 w-2.5 h-2.5 rounded-full"></div>
                        <span className="font-bold text-slate-900">Identified Root Cause</span>
                        <p className="text-indigo-900 font-bold text-[11px]">Low Visual Contrast in Thumbnail templates (Likelihood: 88%)</p>
                      </div>
                    </div>

                    <div className="bg-indigo-50/50 border border-indigo-100 p-3 rounded-xl mt-4">
                      <span className="font-bold text-indigo-900 block mb-1">Recommended Action</span>
                      <p className="text-indigo-800 text-[11px]">Invoke Imagen to render a new multi-variant thumbnail overlay with a minimum 4.5:1 luminosity contrast ratio.</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 4: Tools catalog */}
          {activeTab === "tools" && (
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">Registered Dynamic Agent Tools</h3>
                <p className="text-xs text-slate-500">Autonomous selection variables of model and connector APIs used during plan executions.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tools.map(tool => (
                  <div key={tool.toolId} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 hover:bg-white hover:shadow-sm transition space-y-2">
                    <div className="flex items-center justify-between border-b border-slate-200/50 pb-2">
                      <span className="font-bold text-xs text-slate-900">{tool.name}</span>
                      <span className="px-1.5 py-0.5 bg-slate-200 text-slate-800 font-extrabold rounded text-[9px] uppercase">{tool.provider}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-y-2 gap-x-1 text-xs text-slate-500 font-semibold">
                      <div>LatencyMs: <span className="text-slate-950 font-bold">{tool.latencyMs}ms</span></div>
                      <div>Avg Cost: <span className="text-slate-950 font-bold">${tool.costUsd.toFixed(4)}</span></div>
                      <div>Confidence: <span className="text-slate-950 font-bold">{tool.confidence}%</span></div>
                      <div>Availability: <span className="text-indigo-600 font-extrabold">{tool.availability}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: Critic & Verification reports */}
          {activeTab === "reports" && (
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Independent Critic logs */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-950 uppercase tracking-wider">Independent Critic Evaluations</h4>
                    <p className="text-[11px] text-slate-500">Evaluations of decision, reasoning, and plan execution quality.</p>
                  </div>

                  <div className="space-y-3">
                    {criticisms.length === 0 ? (
                      <div className="text-center p-6 border border-slate-200 rounded-xl bg-slate-50/30 text-xs text-slate-400 font-medium">No critic reports.</div>
                    ) : (
                      criticisms.map(crit => (
                        <div key={crit.reportId} className="border border-slate-200 p-4 rounded-xl space-y-3 bg-slate-50/50 text-xs">
                          <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                            <span className="font-mono text-[10px] text-slate-400 block font-bold">Report: {crit.reportId}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${crit.needsReplanning ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"}`}>
                              {crit.needsReplanning ? "REPLANNING TRIGGERED" : "CERTIFIED SUCCESS"}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-1 text-[11px] font-semibold text-slate-600">
                            <div>Decision Q: <span className="text-slate-950">{crit.decisionQuality}</span></div>
                            <div>Reasoning Q: <span className="text-slate-950">{crit.reasoningQuality}</span></div>
                            <div>Plan Q: <span className="text-slate-950">{crit.planQuality}</span></div>
                            <div>Execution Q: <span className="text-slate-950">{crit.executionQuality}</span></div>
                          </div>

                          <p className="bg-white p-2.5 rounded-lg border border-slate-100 text-slate-700 italic font-medium">
                            &ldquo;{crit.feedback}&rdquo;
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Verification Report logs */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-950 uppercase tracking-wider">Execution Verification Logs</h4>
                    <p className="text-[11px] text-slate-500">Automated PASS/FAIL checking on task execution outputs.</p>
                  </div>

                  <div className="space-y-3">
                    {verifications.length === 0 ? (
                      <div className="text-center p-6 border border-slate-200 rounded-xl bg-slate-50/30 text-xs text-slate-400 font-medium">No verification reports.</div>
                    ) : (
                      verifications.map(ver => (
                        <div key={ver.reportId} className="border border-slate-200 p-4 rounded-xl space-y-2 bg-slate-50/50 text-xs">
                          <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                            <span className="font-mono text-slate-500 font-bold block text-[10px]">{ver.taskId}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              ver.status === "PASS" ? "bg-emerald-100 text-emerald-800" :
                              ver.status === "WARNING" ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800"
                            }`}>
                              {ver.status}
                            </span>
                          </div>

                          <p className="text-slate-700 font-semibold">{ver.details}</p>

                          <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold pt-1">
                            <span>Verifier: <b className="text-slate-600">{ver.verifierAgentId}</b></span>
                            <span>Score: <b className="text-slate-600">{ver.confidenceScore}%</b></span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

      </main>
    </div>
  );
}
