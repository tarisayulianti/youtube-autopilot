import React, { useState, useEffect } from "react";
import SmartInfoTooltip from "./SmartInfoTooltip";
import {
  Brain,
  Zap,
  Activity,
  Award,
  BookOpen,
  Briefcase,
  ChevronRight,
  Compass,
  Cpu,
  Database,
  Eye,
  GitBranch,
  Layers,
  ListTodo,
  MessageSquare,
  Play,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Workflow
} from "lucide-react";

interface GlobalCompanyContext {
  currentGoal: string;
  currentMission: string;
  currentStrategy: string;
  currentRisks: string[];
  currentBusinessStatus: string;
  currentResearch: string;
  currentExperiments: string;
  currentEvolution: string;
  currentExecution: string;
}

interface ReasoningChainNode {
  id: string;
  thought: string;
  confidence: number | null;
  timestamp: string;
}

interface UnifiedMemoryNode {
  id: string;
  type: "STRATEGY" | "EPISODIC" | "SEMANTIC" | "PROCEDURAL";
  title: string;
  content: string;
  timestamp: string;
}

interface BrainHealthCheck {
  status: string;
  syncedNodes: number;
  unificationIntegrity: number;
  uptimeSeconds: number;
}

export default function CompanyBrainDashboard() {
  const [context, setContext] = useState<GlobalCompanyContext | null>(null);
  const [reasoning, setReasoning] = useState<ReasoningChainNode[]>([]);
  const [memories, setMemories] = useState<UnifiedMemoryNode[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [health, setHealth] = useState<BrainHealthCheck | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [customThought, setCustomThought] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchBrainTelemetry();
  }, []);

  const fetchBrainTelemetry = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/company-brain");
      if (!res.ok) throw new Error("Failed to load supreme company brain dataset");
      const data = await res.json();
      setContext(data.context);
      setReasoning(data.reasoning || []);
      setMemories(data.memories || []);
      setLogs(data.logs || []);
      setHealth(data.health);
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const forceCognitiveCycle = async () => {
    try {
      setActionLoading(true);
      setSuccessMessage(null);
      setErrorMessage(null);
      const res = await fetch("/api/company-brain/cycle", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Cognitive cycle trigger failed");
      setSuccessMessage("Supreme cognitive cycle completed. All systems aligned.");
      await fetchBrainTelemetry();
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const submitDirective = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customThought.trim()) return;

    try {
      setActionLoading(true);
      setSuccessMessage(null);
      setErrorMessage(null);
      const res = await fetch("/api/company-brain/thought", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ thought: customThought, confidence: 99 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit directive");
      setSuccessMessage("Executive directive successfully injected into reasoning thought stream.");
      setCustomThought("");
      await fetchBrainTelemetry();
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && !context) {
    return (
      <div className="flex flex-col items-center justify-center p-12 min-h-[400px]">
        <RefreshCw className="h-10 w-10 text-emerald-500 animate-spin mb-4" />
        <span className="text-sm text-slate-500 font-medium">Synchronizing Organism Context...</span>
      </div>
    );
  }

  const activeSubsystems = [
    { name: "Executive Memory", desc: "Maintains experience lineages", status: "NOMINAL", icon: Database, color: "text-blue-500" },
    { name: "Knowledge Graph", desc: "Maps platform policy trends", status: "SYNCED", icon: GitBranch, color: "text-purple-500" },
    { name: "Research Engine", desc: "Discovers algorithm shifts", status: "ACTIVE", icon: Search, color: "text-amber-500" },
    { name: "Experiment Engine", desc: "Runs multi-variant A/B tests", status: "ACTIVE", icon: Sparkles, color: "text-indigo-500" },
    { name: "Evolution Engine", desc: "Mutates and deploys rules", status: "RUNNING", icon: Cpu, color: "text-emerald-500" },
    { name: "Decision Engine", desc: "Resolves consensus votes", status: "NOMINAL", icon: Shield, color: "text-cyan-500" },
    { name: "Planner Engine", desc: "Decomposes missions to goals", status: "ACTIVE", icon: Compass, color: "text-orange-500" },
    { name: "Execution Engine", desc: "Traces templates & rendering", status: "NOMINAL", icon: Workflow, color: "text-teal-500" },
  ];

  return (
    <div className="p-6 bg-slate-50 min-h-screen text-slate-800 font-sans" id="company-brain-root">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-full uppercase tracking-wider">
              ORGANISM COGNITION ACTIVE
            </span>
            <span className="text-xs text-slate-400 font-mono">Module 30</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2.5">
            <Brain className="h-9 w-9 text-emerald-500" />
            Company Brain & Organism Control
          </h1>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            The single brain of the enterprise. Integrates, coordinates, and aligns every subsystem, memory node, and evolutionary path under a single unified organism.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <SmartInfoTooltip
            detail={{
              title: "Refresh Cognitive Core",
              description: "Menarik ulang telemetri dan status kesadaran sistem terkini dari endpoint /api/company-brain.",
              category: "Cognitive AI",
              kpis: ["Latensi sinkronisasi < 50ms", "Zero-downtime polling"],
              endpoint: "/api/company-brain",
              badge: "Telemetry"
            }}
          >
            <button
              onClick={fetchBrainTelemetry}
              className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              title="Refresh Core"
            >
              <RefreshCw className="h-5 w-5" />
            </button>
          </SmartInfoTooltip>

          <SmartInfoTooltip
            detail={{
              title: "Force Cognitive Cycle",
              description: "Memicu siklus reasoning terpadu yang mengevaluasi seluruh memori, risiko, dan strategi lintas 11 subsistem.",
              category: "Cognitive AI",
              kpis: ["Autonomous Consensus Execution", "State Convergence 100%"],
              endpoint: "/api/company-brain/cycle",
              badge: "Execution"
            }}
          >
            <button
              onClick={forceCognitiveCycle}
              disabled={actionLoading}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
            >
              <Zap className="h-5 w-5 fill-current" />
              {actionLoading ? "Processing..." : "Force Cognitive Cycle"}
            </button>
          </SmartInfoTooltip>
        </div>
      </div>

      {/* Alert Banners */}
      {errorMessage && (
        <div className="mb-6 p-4 bg-rose-50 border-l-4 border-rose-500 text-rose-800 rounded-r-lg flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-sm">Cognitive Blockage</p>
            <p className="text-xs mt-1 text-rose-700">{errorMessage}</p>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-800 rounded-r-lg flex items-start gap-3">
          <Activity className="h-5 w-5 mt-0.5 shrink-0 animate-pulse" />
          <div>
            <p className="font-semibold text-sm">Cognition Synchronized</p>
            <p className="text-xs mt-1 text-emerald-700">{successMessage}</p>
          </div>
        </div>
      )}

      {/* High-level status cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
        <SmartInfoTooltip
          detail={{
            title: "Cognitive Status",
            description: "Status sinkronisasi kesadaran global lintas seluruh agen eksekutif dan mesin analitik.",
            category: "Cognitive AI",
            kpis: ["Subsystem alignment 100%", "Continuous heartbeat active"],
            endpoint: "/api/company-brain",
            badge: "Status"
          }}
          className="w-full"
        >
          <div className="w-full bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 hover:border-emerald-300 transition-colors cursor-help">
            <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Cognitive Status</span>
              <span className="text-lg font-bold text-emerald-700 mt-1">SYNCHRONIZED</span>
            </div>
          </div>
        </SmartInfoTooltip>

        <SmartInfoTooltip
          detail={{
            title: "Connected Nodes",
            description: "Total 11 subsistem terdaftar (Memory, Knowledge Graph, Research, Experiment, Evolution, Decision, Planner, Execution, Revenue, Security, Monitoring).",
            category: "Cognitive AI",
            kpis: ["11/11 Nodes Online", "Zero orphaned memory channels"],
            endpoint: "/api/company-brain",
            badge: "Topology"
          }}
          className="w-full"
        >
          <div className="w-full bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 hover:border-indigo-300 transition-colors cursor-help">
            <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
              <Layers className="h-6 w-6" />
            </div>
            <div>
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Connected Nodes</span>
              <span className="text-lg font-bold text-slate-800 mt-1">11 / 11 Systems</span>
            </div>
          </div>
        </SmartInfoTooltip>

        <SmartInfoTooltip
          detail={{
            title: "Unification Integrity",
            description: "Persentase konsistensi semantik dan integritas hierarki logika reasoning di memory graph.",
            category: "Cognitive AI",
            kpis: ["Integrity >= 95%", "Reconciliation auto-validation"],
            endpoint: "/api/company-brain",
            badge: "Integrity"
          }}
          className="w-full"
        >
          <div className="w-full bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 hover:border-amber-300 transition-colors cursor-help">
            <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Unification Integrity</span>
              <span className="text-lg font-bold text-slate-800 mt-1">{health?.unificationIntegrity}% Solid</span>
            </div>
          </div>
        </SmartInfoTooltip>

        <SmartInfoTooltip
          detail={{
            title: "Uptime Logged",
            description: "Durasi operasional continuous autonomous loop tanpa crash atau kegagalan state.",
            category: "Cognitive AI",
            kpis: ["High Availability 99.99%", "State recovery zero-loss"],
            endpoint: "/api/company-brain",
            badge: "Reliability"
          }}
          className="w-full"
        >
          <div className="w-full bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 hover:border-blue-300 transition-colors cursor-help">
            <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
              <Settings className="h-6 w-6" />
            </div>
            <div>
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Uptime Logged</span>
              <span className="text-lg font-bold text-slate-800 mt-1">{health?.uptimeSeconds}s Operating</span>
            </div>
          </div>
        </SmartInfoTooltip>
      </div>

      {/* Main split dashboard layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Global Context, Reasoning timeline */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Global Company Context Panel */}
          {context && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h2 className="font-bold text-slate-900 flex items-center gap-2">
                  <Compass className="h-5 w-5 text-emerald-500" />
                  Global Company Context Model
                </h2>
                <span className="text-xs text-slate-400 font-mono">Real-time Synthesis</span>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <SmartInfoTooltip
                  detail={{
                    title: "Organism Goal",
                    description: "Target objektif utama jangka menengah yang dioptimasi oleh seluruh mesin reasoning.",
                    category: "Cognitive AI",
                    kpis: ["Objective: Multi-Format Dominance", "Target: 500k Subscribers"],
                    endpoint: "/api/company-brain",
                    badge: "Goal"
                  }}
                  className="md:col-span-2 w-full"
                >
                  <div className="space-y-1.5 w-full text-left">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <Award className="h-3.5 w-3.5 text-emerald-500" /> Current Goal
                    </span>
                    <p className="text-sm font-semibold text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-100">
                      {context.currentGoal}
                    </p>
                  </div>
                </SmartInfoTooltip>

                <SmartInfoTooltip
                  detail={{
                    title: "Core Mission",
                    description: "Prinsip visi misi dan filosofi korporat untuk pembuatan konten berkualitas tinggi secara otonom.",
                    category: "Cognitive AI",
                    kpis: ["Values Alignment 100%", "Zero-hallucination guardrails"],
                    endpoint: "/api/company-brain",
                    badge: "Mission"
                  }}
                  className="md:col-span-2 w-full"
                >
                  <div className="space-y-1.5 w-full text-left">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <Compass className="h-3.5 w-3.5 text-emerald-500" /> Current Mission
                    </span>
                    <p className="text-sm font-medium text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                      {context.currentMission}
                    </p>
                  </div>
                </SmartInfoTooltip>

                <SmartInfoTooltip
                  detail={{
                    title: "Active Strategy",
                    description: "Taktik eksekusi terdistribusi saat ini yang diadopsi oleh seluruh sub-agen AI.",
                    category: "Cognitive AI",
                    kpis: ["Strategy: Organic Flywheel", "Cadence: Daily High-Retention"],
                    endpoint: "/api/company-brain",
                    badge: "Strategy"
                  }}
                  className="md:col-span-2 w-full"
                >
                  <div className="space-y-1.5 w-full text-left">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-emerald-500" /> Current Strategy
                    </span>
                    <p className="text-sm font-medium text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                      {context.currentStrategy}
                    </p>
                  </div>
                </SmartInfoTooltip>

                <SmartInfoTooltip
                  detail={{
                    title: "Business Status",
                    description: "Status profitabilitas dan keberlanjutan unit ekonomi kanal.",
                    category: "Cognitive AI",
                    kpis: ["Cash Flow Positive", "RPM Growth nominal"],
                    endpoint: "/api/company-brain",
                    badge: "Business"
                  }}
                  className="w-full"
                >
                  <div className="space-y-1.5 w-full text-left">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Business Status</span>
                    <p className="text-xs font-semibold text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                      {context.currentBusinessStatus}
                    </p>
                  </div>
                </SmartInfoTooltip>

                <SmartInfoTooltip
                  detail={{
                    title: "Research Thread",
                    description: "Investigasi algoritma YouTube dan tren penonton terkini yang sedang berlangsung.",
                    category: "Cognitive AI",
                    kpis: ["Active Crawler Pipeline", "Retention Correlation Analysis"],
                    endpoint: "/api/company-brain",
                    badge: "Research"
                  }}
                  className="w-full"
                >
                  <div className="space-y-1.5 w-full text-left">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Research Thread</span>
                    <p className="text-xs font-medium text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                      {context.currentResearch}
                    </p>
                  </div>
                </SmartInfoTooltip>

                <SmartInfoTooltip
                  detail={{
                    title: "Active Experiments",
                    description: "Eksperimen varian thumbnail, judul, dan durasi video yang diuji secara otonom.",
                    category: "Cognitive AI",
                    kpis: ["Bayesian A/B Testing", "CTR Lift Target +1.5%"],
                    endpoint: "/api/company-brain",
                    badge: "Experiments"
                  }}
                  className="w-full"
                >
                  <div className="space-y-1.5 w-full text-left">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Active Experiments</span>
                    <p className="text-xs font-medium text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                      {context.currentExperiments}
                    </p>
                  </div>
                </SmartInfoTooltip>

                <SmartInfoTooltip
                  detail={{
                    title: "Evolutionary State",
                    description: "Generasi mutasi rulebook dan bobot adaptasi prompt terkini.",
                    category: "Cognitive AI",
                    kpis: ["Generation Gen-4.2", "Survival Selection Active"],
                    endpoint: "/api/company-brain",
                    badge: "Evolution"
                  }}
                  className="w-full"
                >
                  <div className="space-y-1.5 w-full text-left">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Evolutionary State</span>
                    <p className="text-xs font-medium text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                      {context.currentEvolution}
                    </p>
                  </div>
                </SmartInfoTooltip>

                <SmartInfoTooltip
                  detail={{
                    title: "Execution Pipeline Trace",
                    description: "Alur eksekusi template script, voiceover synthesis, dan rendering yang sedang berjalan.",
                    category: "Cognitive AI",
                    kpis: ["Render Queue: Optimal", "Hardware GPU Bound"],
                    endpoint: "/api/company-brain",
                    badge: "Pipeline"
                  }}
                  className="md:col-span-2 w-full"
                >
                  <div className="space-y-1.5 w-full text-left">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Execution Pipeline Trace</span>
                    <p className="text-xs font-medium text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                      {context.currentExecution}
                    </p>
                  </div>
                </SmartInfoTooltip>
              </div>
            </div>
          )}

          {/* Reasoning Chain */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <ListTodo className="h-5 w-5 text-emerald-500" />
                Unified Reasoning Chain & Strategic Logic
              </h2>
              <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                {reasoning.length} Nodes
              </span>
            </div>

            <div className="p-6 space-y-6 max-h-[400px] overflow-y-auto">
              {reasoning.map((node, idx) => (
                <div key={node.id} className="relative pl-6 border-l-2 border-emerald-100 space-y-2">
                  <div className="absolute -left-[6px] top-1.5 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white shadow-sm" />
                  
                  <div className="flex justify-between items-center text-[11px] text-slate-400">
                    <span className="font-mono uppercase tracking-wider text-slate-500">Thought #{reasoning.length - idx}</span>
                    <div className="flex items-center gap-3">
                      <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded font-semibold text-[10px]">
                        Confidence: {node.confidence != null ? `${node.confidence}%` : "—"}
                      </span>
                      <span>
                        {new Date(node.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-slate-700 leading-relaxed font-medium">
                    {node.thought}
                  </p>
                </div>
              ))}
            </div>

            {/* Directive Submission Form */}
            <form onSubmit={submitDirective} className="p-4 border-t border-slate-100 bg-slate-50 flex gap-3">
              <input
                type="text"
                value={customThought}
                onChange={(e) => setCustomThought(e.target.value)}
                placeholder="Submit an executive custom thought or directive to the reasoning engine..."
                className="flex-1 bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <SmartInfoTooltip
                detail={{
                  title: "Inject Thought / Directive",
                  description: "Menyuntikkan arahan eksekutif langsung ke dalam reasoning chain untuk memodifikasi arah optimasi seluruh agen.",
                  category: "Cognitive AI",
                  kpis: ["Autonomous priority override", "Consensus re-alignment"],
                  endpoint: "/api/company-brain/thought",
                  badge: "Executive"
                }}
              >
                <button
                  type="submit"
                  disabled={actionLoading || !customThought.trim()}
                  className="px-4 py-2 bg-emerald-600 text-white font-medium text-sm rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
                >
                  Inject Thought
                </button>
              </SmartInfoTooltip>
            </form>
          </div>
        </div>

        {/* Right 1 Column: Subsystems integration status grid & Unified memories */}
        <div className="space-y-8">
          
          {/* Subsystems Integration Status */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
              <Cpu className="h-5 w-5 text-emerald-500" />
              Subsystem Integration Status
            </h2>

            <div className="grid grid-cols-1 gap-3">
              {activeSubsystems.map((sys) => {
                const Icon = sys.icon;
                return (
                  <SmartInfoTooltip
                    key={sys.name}
                    detail={{
                      title: sys.name,
                      description: `${sys.desc}. Subsistem ini beroperasi penuh dan tersinkronisasi dengan Company Brain.`,
                      category: "Cognitive AI",
                      kpis: [`Status: ${sys.status}`, "Heartbeat: Active"],
                      endpoint: "/api/company-brain",
                      badge: sys.status
                    }}
                    className="w-full"
                  >
                    <div className="w-full flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 hover:border-emerald-300 transition-colors cursor-help">
                      <div className="flex items-center gap-3">
                        <div className={`${sys.color} shrink-0`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-800 text-left">{sys.name}</h4>
                          <p className="text-[10px] text-slate-400 text-left">{sys.desc}</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-800 rounded-full uppercase tracking-wider shrink-0">
                        {sys.status}
                      </span>
                    </div>
                  </SmartInfoTooltip>
                );
              })}
            </div>
          </div>

          {/* Unified Memories */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
              <BookOpen className="h-5 w-5 text-emerald-500" />
              Unified Memory Records
            </h2>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {memories.length === 0 ? (
                <p className="text-slate-400 text-xs text-center p-4">No memory nodes recorded yet.</p>
              ) : (
                memories.map((mem) => (
                  <SmartInfoTooltip
                    key={mem.id}
                    detail={{
                      title: mem.title,
                      description: mem.content,
                      category: "Cognitive AI",
                      kpis: [`Type: ${mem.type}`, "Persistence: Synchronized"],
                      endpoint: "/api/company-brain/memory",
                      badge: mem.type
                    }}
                    className="w-full"
                  >
                    <div className="w-full p-3 bg-slate-50 border border-slate-100 rounded-lg space-y-1 hover:border-emerald-300 transition-colors cursor-help text-left">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 font-bold rounded uppercase">
                          {mem.type}
                        </span>
                        <span className="text-slate-400">
                          {new Date(mem.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-800">{mem.title}</h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed">{mem.content}</p>
                    </div>
                  </SmartInfoTooltip>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
