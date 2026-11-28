import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Cpu, 
  Activity, 
  RefreshCw, 
  Play, 
  Pause, 
  RotateCw, 
  AlertOctagon, 
  CheckCircle, 
  TrendingUp, 
  FileText, 
  MessageSquare, 
  Vote, 
  ShieldAlert, 
  Layers, 
  HelpCircle,
  Plus
} from "lucide-react";

interface Telemetry {
  health: {
    overallScore: number;
    activeAgentsCount: number;
    idleAgentsCount: number;
    busyAgentsCount: number;
    failedAgentsCount: number;
    timestamp: string;
  };
  agents: Array<{
    agentId: string;
    name: string;
    role: string;
    status: "IDLE" | "BUSY" | "PAUSED" | "FAILED" | "RECOVERING" | "RESTARTING";
    health: "HEALTHY" | "DEGRADED" | "CRITICAL";
    load: number;
    priority: "LOW" | "MEDIUM" | "HIGH" | "EMERGENCY";
    successRate: number;
    reliability: number;
    capabilities: string[];
    currentTask?: string;
  }>;
  queueDepth: number;
  pendingConsensusCount: number;
  negotiationCount: number;
  recentHistory: Array<{
    historyId: string;
    agentId: string;
    event: string;
    details: string;
    timestamp: string;
  }>;
  metrics: Array<{
    agentId: string;
    totalTasksProcessed: number;
    successfulTasks: number;
    averageLatencyMs: number;
  }>;
}

export default function AgentOrchestratorDashboard() {
  const [telemetry, setTelemetry] = useState<Telemetry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"agents" | "consensus" | "negotiation" | "history">("agents");

  // Dispatch task form state
  const [taskName, setTaskName] = useState("");
  const [taskPriority, setTaskPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "EMERGENCY">("MEDIUM");
  const [taskCapability, setTaskCapability] = useState("VIDEO_TRANSCRIPTION");
  const [dispatchStatus, setDispatchStatus] = useState<string | null>(null);

  // Consensus form state
  const [consensusTopic, setConsensusTopic] = useState("");
  const [consensusProposal, setConsensusProposal] = useState("");

  const [consensusList, setConsensusList] = useState<any[]>([]);
  const [negotiationList, setNegotiationList] = useState<any[]>([]);

  const fetchTelemetry = async () => {
    try {
      const res = await fetch("/api/agents/monitor");
      if (!res.ok) throw new Error("Failed to fetch orchestrator monitor data.");
      const json = await res.json();
      if (json.success) {
        setTelemetry(json.data);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to contact backend API.");
    } finally {
      setLoading(false);
    }
  };

  const fetchConsensusAndNegotiations = async () => {
    try {
      const [resC, resN] = await Promise.all([
        fetch("/api/agents/consensus"),
        fetch("/api/agents/negotiation")
      ]);
      const jsonC = await resC.json();
      const jsonN = await resN.json();
      if (jsonC.success) setConsensusList(jsonC.data);
      if (jsonN.success) setNegotiationList(jsonN.data);
    } catch (err) {
      console.error("Failed to fetch consensus or negotiation logs", err);
    }
  };

  useEffect(() => {
    fetchTelemetry();
    fetchConsensusAndNegotiations();
    const interval = setInterval(() => {
      fetchTelemetry();
      fetchConsensusAndNegotiations();
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleAgentAction = async (agentId: string, action: "pause" | "resume" | "restart") => {
    try {
      const res = await fetch(`/api/agents/registry/${agentId}/${action}`, { method: "POST" });
      if (res.ok) {
        fetchTelemetry();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDispatchTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName) return;
    setDispatchStatus("Dispatching...");
    try {
      const res = await fetch("/api/agents/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: taskName,
          priority: taskPriority,
          payload: {
            requiredCapabilities: [taskCapability],
            data: { triggerSource: "manual-orchestration-ui" }
          }
        })
      });
      const data = await res.json();
      if (data.success) {
        setDispatchStatus("Task successfully queued and dispatched!");
        setTaskName("");
        fetchTelemetry();
        setTimeout(() => setDispatchStatus(null), 3000);
      } else {
        setDispatchStatus(`Error: ${data.error}`);
      }
    } catch (err: any) {
      setDispatchStatus(`Failed to dispatch: ${err.message}`);
    }
  };

  const handleInitiateConsensus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consensusTopic || !consensusProposal) return;
    try {
      const res = await fetch("/api/agents/consensus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: consensusTopic,
          proposal: consensusProposal
        })
      });
      if (res.ok) {
        setConsensusTopic("");
        setConsensusProposal("");
        fetchConsensusAndNegotiations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOverrideConsensus = async (consensusId: string, decision: "APPROVED" | "REJECTED") => {
    try {
      const res = await fetch(`/api/agents/consensus/${consensusId}/override`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, comment: "Manual direct CEO veto decree" })
      });
      if (res.ok) {
        fetchConsensusAndNegotiations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !telemetry) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
        <span className="text-sm font-mono text-slate-400">Loading Agent Grid telemetry telemetry...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-rose-950/20 border border-rose-500/20 rounded-2xl">
        <h3 className="text-rose-400 font-bold flex items-center gap-2 mb-2">
          <AlertOctagon className="w-5 h-5" /> Telemetry Offline
        </h3>
        <p className="text-sm text-slate-400">{error}</p>
      </div>
    );
  }

  const overallScore = telemetry?.health.overallScore ?? null;

  return (
    <div className="space-y-6">
      {/* 1. Header Overview & Live Telemetry metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl relative overflow-hidden">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-mono text-slate-400">AGENTS GRID HEALTH</span>
            <Activity className={`w-4 h-4 ${overallScore !== null && overallScore > 90 ? "text-emerald-400" : "text-amber-400"}`} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-white font-mono">{overallScore != null ? `${overallScore}%` : "—"}</span>
            <span className="text-xs text-emerald-400 font-mono">NOMINAL</span>
          </div>
          <div className="mt-3 h-1 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                overallScore !== null && overallScore > 90 ? "bg-emerald-400" : "bg-amber-400"
              }`} 
              style={{ width: `${overallScore ?? 0}%` }}
            ></div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-mono text-slate-400">ACTIVE REGISTRY</span>
            <Cpu className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-white font-mono">
              {telemetry?.health.activeAgentsCount ?? 0}
            </span>
            <span className="text-xs text-slate-400 font-mono">/ {telemetry?.agents.length ?? 0}</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 font-mono">
            {telemetry?.health.failedAgentsCount ?? 0} CRITICAL FAILS DETECTED
          </p>
        </div>

        {/* Metric 3 */}
        <div className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-mono text-slate-400">QUEUE DEPTH</span>
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-white font-mono">
              {telemetry?.queueDepth ?? 0}
            </span>
            <span className="text-xs text-purple-400 font-mono">PENDING RUNS</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 font-mono">
            LEAST-LOADED LOAD ROUTING BALANCER ENABLED
          </p>
        </div>

        {/* Metric 4 */}
        <div className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-mono text-slate-400">COORDINATION LEDGER</span>
            <Vote className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-white font-mono">
              {(telemetry?.pendingConsensusCount ?? 0) + (telemetry?.negotiationCount ?? 0)}
            </span>
            <span className="text-xs text-amber-400 font-mono">ACTIVE PIXS</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 font-mono">
            {telemetry?.pendingConsensusCount ?? 0} CONSENSUS • {telemetry?.negotiationCount ?? 0} NEGOTIATIONS
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10">
        <button
          onClick={() => setActiveTab("agents")}
          className={`px-5 py-3 text-xs font-bold font-mono border-b-2 transition-all ${
            activeTab === "agents" ? "border-cyan-400 text-cyan-400 bg-white/5" : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          ACTIVE AGENT GRID ({telemetry?.agents.length ?? 0})
        </button>
        <button
          onClick={() => setActiveTab("consensus")}
          className={`px-5 py-3 text-xs font-bold font-mono border-b-2 transition-all ${
            activeTab === "consensus" ? "border-cyan-400 text-cyan-400 bg-white/5" : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          CONSENSUS & VOTES ({consensusList.length})
        </button>
        <button
          onClick={() => setActiveTab("negotiation")}
          className={`px-5 py-3 text-xs font-bold font-mono border-b-2 transition-all ${
            activeTab === "negotiation" ? "border-cyan-400 text-cyan-400 bg-white/5" : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          INTER-AGENT NEGOTIATIONS ({negotiationList.length})
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-5 py-3 text-xs font-bold font-mono border-b-2 transition-all ${
            activeTab === "history" ? "border-cyan-400 text-cyan-400 bg-white/5" : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          ORCHESTRATOR TELEMETRY HISTORY
        </button>
      </div>

      {/* Main Tabs Content */}
      {activeTab === "agents" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List of Agents */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 font-mono tracking-wider uppercase mb-2">
              Registered System Autonomous Operators
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {telemetry?.agents.map((agent) => (
                <div 
                  key={agent.agentId}
                  className="p-4 bg-slate-900/40 border border-white/5 rounded-2xl flex flex-col justify-between hover:border-white/10 transition-all"
                >
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="text-sm font-bold text-white font-mono">{agent.name}</h4>
                        <span className="text-[10px] text-cyan-400 font-mono tracking-wider">{agent.role}</span>
                      </div>
                      
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${
                          agent.status === "IDLE" ? "bg-emerald-400" :
                          agent.status === "BUSY" ? "bg-cyan-400" :
                          agent.status === "PAUSED" ? "bg-slate-400" : "bg-rose-500"
                        }`}></span>
                        <span className="text-[10px] font-mono font-bold text-slate-300">{agent.status}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 line-clamp-2 mt-2 font-mono">
                      Capabilities: {agent.capabilities.slice(0, 3).join(", ")}
                    </p>

                    {agent.currentTask && (
                      <div className="mt-3 p-2 bg-slate-950/60 border border-white/5 rounded-xl">
                        <span className="text-[10px] text-slate-500 block font-mono">CURRENT WORKLOAD:</span>
                        <span className="text-xs text-cyan-300 font-mono truncate block">{agent.currentTask}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div>
                        <span className="text-[9px] text-slate-500 block font-mono">LOAD</span>
                        <span className="text-xs font-mono font-bold text-slate-300">{agent.load}%</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block font-mono">SUCCESS</span>
                        <span className="text-xs font-mono font-bold text-slate-300">{agent.successRate}%</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block font-mono">RELIABILITY</span>
                        <span className="text-xs font-mono font-bold text-slate-300">{agent.reliability}%</span>
                      </div>
                    </div>

                    <div className="flex gap-1.5">
                      {agent.status === "PAUSED" ? (
                        <button 
                          onClick={() => handleAgentAction(agent.agentId, "resume")}
                          className="p-1.5 bg-cyan-950/40 border border-cyan-500/20 rounded-lg hover:bg-cyan-500/10 text-cyan-400 transition"
                          title="Resume Agent"
                        >
                          <Play className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleAgentAction(agent.agentId, "pause")}
                          className="p-1.5 bg-slate-950/60 border border-white/5 rounded-lg hover:bg-white/5 text-slate-400 transition"
                          title="Pause Agent"
                        >
                          <Pause className="w-3.5 h-3.5" />
                        </button>
                      )}
                      
                      <button 
                        onClick={() => handleAgentAction(agent.agentId, "restart")}
                        className="p-1.5 bg-slate-950/60 border border-white/5 rounded-lg hover:bg-white/5 text-slate-400 transition"
                        title="Hard Reboot Operator"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar controls: Task Dispatch Form */}
          <div className="space-y-6">
            <div className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl">
              <h3 className="text-xs font-bold text-white font-mono tracking-wider uppercase mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" /> Manual System Dispatcher
              </h3>
              
              <form onSubmit={handleDispatchTask} className="space-y-4">
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1">TASK NAME</label>
                  <input 
                    type="text" 
                    value={taskName}
                    onChange={(e) => setTaskName(e.target.value)}
                    placeholder="e.g. Audit YouTube CTR parameters"
                    className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-mono text-slate-400 block mb-1">PRIORITY</label>
                    <select
                      value={taskPriority}
                      onChange={(e: any) => setTaskPriority(e.target.value)}
                      className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
                    >
                      <option value="LOW">LOW</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HIGH">HIGH</option>
                      <option value="EMERGENCY">EMERGENCY</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-slate-400 block mb-1">CAPABILITY</label>
                    <select
                      value={taskCapability}
                      onChange={(e) => setTaskCapability(e.target.value)}
                      className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
                    >
                      <option value="VIDEO_TRANSCRIPTION">TRANSCRIPTION</option>
                      <option value="SEO_OPTIMIZATION">SEO ENHANCE</option>
                      <option value="THUMBNAIL_ARBITRATION">THUMBNAIL</option>
                      <option value="VOICE_SYNTHESIS">VOICE ENG</option>
                    </select>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-2 px-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold font-mono text-xs rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <Plus className="w-4 h-4" /> Queue and Dispatch
                </button>

                {dispatchStatus && (
                  <p className="text-[10px] font-mono text-cyan-400 text-center mt-2">{dispatchStatus}</p>
                )}
              </form>
            </div>

            {/* Performance index summary */}
            <div className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl space-y-3">
              <h3 className="text-xs font-bold text-white font-mono tracking-wider uppercase">
                Operator Performance Ledger
              </h3>
              
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {telemetry?.metrics.map((met) => {
                  const agent = telemetry.agents.find(a => a.agentId === met.agentId);
                  return (
                    <div key={met.agentId} className="flex justify-between items-center text-xs font-mono border-b border-white/5 pb-2">
                      <div>
                        <span className="text-white block font-bold">{agent?.name || met.agentId}</span>
                        <span className="text-[9px] text-slate-500">Avg Latency: {met.averageLatencyMs}ms</span>
                      </div>
                      <div className="text-right">
                        <span className="text-cyan-400 block font-bold">{met.successfulTasks} / {met.totalTasksProcessed}</span>
                        <span className="text-[9px] text-slate-500">SUCCESS RATE</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "consensus" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List of active consensus polls */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 font-mono tracking-wider uppercase">
              Autonomous Governance Decision Consensus Registry
            </h3>

            {consensusList.length === 0 ? (
              <div className="p-8 bg-slate-900/20 border border-white/5 rounded-2xl text-center">
                <p className="text-xs text-slate-400 font-mono">No active voting proposals initiated.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {consensusList.map((con) => (
                  <div key={con.consensusId} className="p-5 bg-slate-900/40 border border-white/5 rounded-2xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] text-slate-400 font-mono">CONSENSUS ID: {con.consensusId}</span>
                        <h4 className="text-sm font-bold text-white font-mono mt-1">{con.topic}</h4>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold ${
                        con.status === "PENDING" ? "bg-amber-500/10 text-amber-400" :
                        con.status === "APPROVED" ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                      }`}>{con.status}</span>
                    </div>

                    <p className="text-xs text-slate-300 font-mono bg-slate-950/40 p-3 rounded-xl border border-white/5">
                      Proposal: {con.proposal}
                    </p>

                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400">Resolution: {con.resolution}</span>
                      {con.status === "PENDING" && (
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleOverrideConsensus(con.consensusId, "APPROVED")}
                            className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-[10px]"
                          >
                            CEO APPROVE
                          </button>
                          <button 
                            onClick={() => handleOverrideConsensus(con.consensusId, "REJECTED")}
                            className="px-2.5 py-1 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold rounded-lg text-[10px]"
                          >
                            CEO VETO
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form to start a new consensus poll */}
          <div className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl h-fit">
            <h3 className="text-xs font-bold text-white font-mono tracking-wider uppercase mb-3 flex items-center gap-2">
              <Vote className="w-4 h-4 text-amber-400" /> Spawn Consensus Proposal
            </h3>
            
            <form onSubmit={handleInitiateConsensus} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">PROPOSAL TOPIC</label>
                <input 
                  type="text" 
                  value={consensusTopic}
                  onChange={(e) => setConsensusTopic(e.target.value)}
                  placeholder="e.g. Budget Allocation Revision"
                  className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">PROPOSAL CONTENT</label>
                <textarea 
                  value={consensusProposal}
                  onChange={(e) => setConsensusProposal(e.target.value)}
                  placeholder="Describe the decision or guideline to vote on..."
                  rows={4}
                  className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-2 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold font-mono text-xs rounded-xl transition"
              >
                Broadcast Proposal to Grid
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === "negotiation" && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-200 font-mono tracking-wider uppercase">
            Inter-Agent Task Delegations & Negotiations Ledger
          </h3>

          {negotiationList.length === 0 ? (
            <div className="p-8 bg-slate-900/20 border border-white/5 rounded-2xl text-center">
              <p className="text-xs text-slate-400 font-mono">No active inter-agent negotiations logs.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {negotiationList.map((neg) => (
                <div key={neg.negotiationId} className="p-5 bg-slate-900/40 border border-white/5 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-slate-400">NEGOTIATION ID: {neg.negotiationId}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      neg.status === "PROPOSED" ? "bg-amber-500/10 text-amber-400" :
                      neg.status === "ACCEPTED" ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                    }`}>{neg.status}</span>
                  </div>

                  <p className="text-xs text-slate-300 font-mono bg-slate-950/40 p-3 rounded-xl border border-white/5">
                    {neg.details}
                  </p>

                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 pt-2 border-t border-white/5">
                    <span>From: {neg.initiatorAgentId}</span>
                    <span>To: {neg.targetAgentId}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "history" && (
        <div className="p-5 bg-slate-900/40 border border-white/5 rounded-2xl">
          <h3 className="text-sm font-bold text-slate-200 font-mono tracking-wider uppercase mb-4 flex items-center justify-between">
            <span>Orchestration Execution Traces</span>
            <span className="text-xs text-slate-400 font-normal">Real-time system feed</span>
          </h3>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
            {telemetry?.recentHistory.map((hist) => (
              <div 
                key={hist.historyId}
                className="p-3 bg-slate-950/60 border border-white/5 rounded-xl flex items-start gap-3 hover:bg-slate-950/80 transition-all text-xs font-mono"
              >
                <div className="shrink-0 text-cyan-400 text-[10px] mt-0.5 bg-cyan-500/10 py-0.5 px-2 rounded font-bold uppercase select-none">
                  {hist.event}
                </div>
                
                <div className="flex-1">
                  <p className="text-slate-200">{hist.details}</p>
                  <div className="flex justify-between items-center text-[9px] text-slate-500 mt-1">
                    <span>Operator: {hist.agentId}</span>
                    <span>{new Date(hist.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
