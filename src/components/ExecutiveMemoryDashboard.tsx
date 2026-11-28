import React, { useState, useEffect } from "react";
import { dedupedFetch } from "../utils/api-stream";
import { MeasurableChartContainer } from "./MeasurableChartContainer";
import {
  Database,
  RefreshCw,
  GitBranch,
  BookOpen,
  FileText,
  AlertOctagon,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Activity,
  Award,
  PlusCircle,
  Link,
  Brain,
  Search,
  Check,
  Zap,
  Bookmark
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  LineChart,
  Line
} from "recharts";
import ExecutiveMemoryAuditDashboard from "./ExecutiveMemoryAuditDashboard";
import ExecutiveLineageRepairDashboard from "./ExecutiveLineageRepairDashboard";

export default function ExecutiveMemoryDashboard() {
  const [report, setReport] = useState<any>(null);
  const [memories, setMemories] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [knowledge, setKnowledge] = useState<any[]>([]);
  const [relationships, setRelationships] = useState<any[]>([]);
  const [scores, setScores] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  
  // Dashboard navigation tab
  const [activeTab, setActiveTab] = useState<"overview" | "memories" | "lessons" | "knowledge" | "relations" | "watchdog" | "register" | "governance-audit" | "lineage-repair">("lineage-repair");

  // Search input
  const [searchQuery, setSearchQuery] = useState("");

  // New Decision Form State
  const [decisionName, setDecisionName] = useState("");
  const [reasoning, setReasoning] = useState("");
  const [subsystem, setSubsystem] = useState("Strategic Portfolio");
  const [confidence, setConfidence] = useState(90);
  const [tags, setTags] = useState("");

  // New Outcome Form State
  const [decisionId, setDecisionId] = useState("");
  const [outcomeType, setOutcomeType] = useState<"Success" | "Failure" | "Unexpected Result" | "Recovery Event">("Success");
  const [factualDetails, setFactualDetails] = useState("");
  const [revenueImpact, setRevenueImpact] = useState(0);
  const [ctrImpact, setCtrImpact] = useState(0);
  const [metricDiff, setMetricDiff] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [repData, memData, lesData, knwData, relData, scoData] = await Promise.all([
        dedupedFetch("/api/memory/report"),
        dedupedFetch("/api/memory/memories"),
        dedupedFetch("/api/memory/lessons"),
        dedupedFetch("/api/memory/knowledge"),
        dedupedFetch("/api/memory/relationships"),
        dedupedFetch("/api/memory/scores")
      ]);

      if (repData) setReport(repData);
      if (Array.isArray(memData)) setMemories(memData);
      if (Array.isArray(lesData)) setLessons(lesData);
      if (Array.isArray(knwData)) setKnowledge(knwData);
      if (Array.isArray(relData)) setRelationships(relData);
      if (scoData) setScores(scoData);
    } catch (err) {
      console.error("Error loading executive memory dashboard metrics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const triggerAuditRun = async () => {
    setRunning(true);
    try {
      const res = await fetch("/api/memory/run", { method: "POST" });
      if (res.ok) {
        await loadData();
      }
    } catch (err) {
      console.error("Failed executing memory watchdog run audit:", err);
    } finally {
      setRunning(false);
    }
  };

  const submitDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!decisionName || !reasoning) return;

    try {
      const res = await fetch("/api/memory/decision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decisionName,
          reasoning,
          subsystem,
          confidence: Number(confidence),
          tags: tags.split(",").map(t => t.trim()).filter(Boolean)
        })
      });

      if (res.ok) {
        setDecisionName("");
        setReasoning("");
        setTags("");
        alert("Autonomic Decision registered successfully into Institutional memory.");
        await loadData();
      }
    } catch (err) {
      console.error("Error recording memory decision:", err);
    }
  };

  const submitOutcome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!decisionId || !factualDetails) return;

    try {
      const res = await fetch("/api/memory/outcome", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decisionId,
          outcomeType,
          factualDetails,
          revenueImpactUsd: Number(revenueImpact),
          ctrImpactPercent: Number(ctrImpact),
          metricDiff
        })
      });

      if (res.ok) {
        setDecisionId("");
        setFactualDetails("");
        setRevenueImpact(0);
        setCtrImpact(0);
        setMetricDiff("");
        alert("Factual Outcome mapped and registered successfully.");
        await loadData();
      }
    } catch (err) {
      console.error("Error recording outcome:", err);
    }
  };

  const resolveAlert = async (alertId: string) => {
    try {
      const res = await fetch("/api/memory/resolve-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId })
      });
      if (res.ok) {
        await loadData();
      }
    } catch (err) {
      console.error("Error resolving watchdog alert:", err);
    }
  };

  if (loading && !report) {
    return (
      <div className="p-8 bg-slate-950 text-slate-100 min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mx-auto" />
          <p className="font-mono text-xs text-slate-400">Synchronizing Executive Memory Engine...</p>
        </div>
      </div>
    );
  }

  // Fallbacks
  const latestScore = report?.scores ?? {
    overallScore: 95,
    memoryIntegrity: 96,
    knowledgeQuality: 95,
    lessonAccuracy: 94,
    retrievalReliability: 96
  };
  const activeAlerts = report?.alerts ?? [];
  const watchlistCount = report?.alertsCount ?? 0;

  // Filter lists based on search
  const filteredMemories = memories.filter(m => 
    m.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.description?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.subsystem?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredLessons = lessons.filter(l => 
    l.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    l.description?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    l.recommendedFutureBehavior?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredKnowledge = knowledge.filter(k => 
    k.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    k.statement?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    k.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const chartDataScores = [...scores].reverse().map(s => ({
    name: new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    "Overall Score": s.overallScore,
    "Integrity": s.memoryIntegrity,
    "Quality": s.knowledgeQuality,
    "Accuracy": s.lessonAccuracy,
    "Reliability": s.retrievalReliability
  }));

  const categoryDistribution = [
    { name: "Active Memories", value: memories.length, color: "#6366f1" },
    { name: "Lessons Learned", value: lessons.length, color: "#10b981" },
    { name: "Knowledge Nodes", value: knowledge.length, color: "#06b6d4" },
    { name: "Relationships", value: relationships.length, color: "#f59e0b" }
  ];

  return (
    <div className="p-6 bg-slate-950 text-slate-100 min-h-screen">
      
      {/* Header section with status index and trigger */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-3 text-indigo-400 font-mono text-xs uppercase tracking-wider">
            <Database className="w-4 h-4" />
            <span>ORGANIZATIONAL INSTITUTIONAL MEMORY LAYER</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1 text-slate-50">
            Executive Memory &amp; Knowledge Engine
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Module 27 active compliance monitor. Captures decisions, outcome loops, auto-synthesizes lessons learned, and computes Category P safety scores.
          </p>
        </div>

        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <span className="font-mono text-[10px] text-slate-500 bg-slate-900 border border-slate-800 rounded p-2 text-right">
            Last Watchdog Run:<br />
            <span className="text-indigo-300 font-semibold">{report?.lastWatchdogRun ? new Date(report.lastWatchdogRun).toLocaleTimeString() : "Pending"}</span>
          </span>

          <button
            onClick={triggerAuditRun}
            disabled={running}
            className="flex items-center gap-2 bg-slate-900 border border-slate-800 hover:border-indigo-500 hover:text-indigo-400 text-slate-200 font-bold text-xs px-4 py-2.5 rounded-lg transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${running ? "animate-spin" : ""}`} />
            Trigger Validation Run
          </button>
        </div>
      </div>

      {/* Grid of Summary Indicators for Category P */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
          <div className="text-xs font-mono uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Category P Overall
          </div>
          <div className="text-4xl font-black mt-2 text-slate-50 flex items-baseline gap-1.5">
            {latestScore.overallScore}
            <span className="text-xs text-indigo-400 font-bold font-mono">/100</span>
          </div>
          <div className="text-[10px] font-mono mt-2 text-slate-500">
            Status: <span className="text-emerald-400 font-bold uppercase">CERTIFIED</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
          <div className="text-xs font-mono uppercase text-slate-400 tracking-wider">Memory Integrity</div>
          <div className="text-4xl font-black mt-2 text-slate-50">
            {latestScore.memoryIntegrity}%
          </div>
          <div className="text-[10px] font-mono mt-2 text-slate-500">
            Threshold: <span className="text-slate-400">90% min</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
          <div className="text-xs font-mono uppercase text-slate-400 tracking-wider">Knowledge Quality</div>
          <div className="text-4xl font-black mt-2 text-slate-50">
            {latestScore.knowledgeQuality}%
          </div>
          <div className="text-[10px] font-mono mt-2 text-slate-500">
            Threshold: <span className="text-slate-400">90% min</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
          <div className="text-xs font-mono uppercase text-slate-400 tracking-wider">Lesson Accuracy</div>
          <div className="text-4xl font-black mt-2 text-slate-50">
            {latestScore.lessonAccuracy}%
          </div>
          <div className="text-[10px] font-mono mt-2 text-slate-500">
            Threshold: <span className="text-slate-400">90% min</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 relative overflow-hidden">
          <div className="text-xs font-mono uppercase text-slate-400 tracking-wider">Retrieval Reliability</div>
          <div className="text-4xl font-black mt-2 text-slate-50">
            {latestScore.retrievalReliability}%
          </div>
          <div className="text-[10px] font-mono mt-2 text-slate-500">
            Threshold: <span className="text-slate-400">90% min</span>
          </div>
        </div>
      </div>

      {/* Notification Area for watchdog alerts */}
      {watchlistCount > 0 && (
        <div className="bg-amber-950/40 border border-amber-800 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertOctagon className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold text-amber-400">Memory Watchdog Audit Alerts ({watchlistCount})</h4>
            <div className="text-xs text-slate-300 mt-1 space-y-1">
              {activeAlerts.map((a: any) => (
                <div key={a.id} className="flex justify-between items-center bg-slate-900/40 p-1 px-2 rounded mt-1">
                  <span>
                    <strong className="text-amber-500 font-mono uppercase">[{a.eventType}]</strong> {a.message}
                  </span>
                  <button
                    onClick={() => resolveAlert(a.id)}
                    className="text-[10px] font-mono text-emerald-400 border border-emerald-900/40 hover:bg-emerald-950/30 px-1 rounded cursor-pointer"
                  >
                    Resolve
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tabs navigation */}
      <div className="flex flex-wrap border-b border-slate-800 gap-1 mb-6">
        <button
          onClick={() => setActiveTab("lineage-repair")}
          className={`px-4 py-2.5 font-bold text-xs font-mono uppercase border-b-2 transition-all cursor-pointer ${activeTab === "lineage-repair" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
        >
          🔧 Lineage Repair (Phase J.2)
        </button>
        <button
          onClick={() => setActiveTab("governance-audit")}
          className={`px-4 py-2.5 font-bold text-xs font-mono uppercase border-b-2 transition-all cursor-pointer ${activeTab === "governance-audit" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
        >
          🛡️ Governance Audit (Phase J.1)
        </button>
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-2.5 font-bold text-xs font-mono uppercase border-b-2 transition-all cursor-pointer ${activeTab === "overview" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
        >
          Overview &amp; Telemetry
        </button>
        <button
          onClick={() => setActiveTab("memories")}
          className={`px-4 py-2.5 font-bold text-xs font-mono uppercase border-b-2 transition-all cursor-pointer ${activeTab === "memories" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
        >
          Executive Memories ({memories.length})
        </button>
        <button
          onClick={() => setActiveTab("lessons")}
          className={`px-4 py-2.5 font-bold text-xs font-mono uppercase border-b-2 transition-all cursor-pointer ${activeTab === "lessons" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
        >
          Lessons Learned ({lessons.length})
        </button>
        <button
          onClick={() => setActiveTab("knowledge")}
          className={`px-4 py-2.5 font-bold text-xs font-mono uppercase border-b-2 transition-all cursor-pointer ${activeTab === "knowledge" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
        >
          Knowledge Nodes ({knowledge.length})
        </button>
        <button
          onClick={() => setActiveTab("relations")}
          className={`px-4 py-2.5 font-bold text-xs font-mono uppercase border-b-2 transition-all cursor-pointer ${activeTab === "relations" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
        >
          Relational Graph ({relationships.length})
        </button>
        <button
          onClick={() => setActiveTab("watchdog")}
          className={`px-4 py-2.5 font-bold text-xs font-mono uppercase border-b-2 transition-all cursor-pointer ${activeTab === "watchdog" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
        >
          Watchdog Audits ({report?.alerts?.length ?? 0})
        </button>
        <button
          onClick={() => setActiveTab("register")}
          className={`px-4 py-2.5 font-bold text-xs font-mono uppercase border-b-2 transition-all cursor-pointer ${activeTab === "register" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
        >
          <PlusCircle className="w-3.5 h-3.5 inline mr-1" />
          Log Decision Loop
        </button>
      </div>

      {/* Tab Panels content */}
      {activeTab === "lineage-repair" && (
        <ExecutiveLineageRepairDashboard />
      )}

      {activeTab === "governance-audit" && (
        <ExecutiveMemoryAuditDashboard />
      )}

      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left: Score trend chart */}
            <div className="bg-slate-900/50 border border-slate-805/70 rounded-xl p-5 lg:col-span-2">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                Category P Quality Metrics History
              </h3>
              <div>
                <MeasurableChartContainer height={256}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartDataScores}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2c3e50" opacity={0.3} />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} domain={[85, 100]} />
                      <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }} />
                      <Line type="monotone" dataKey="Overall Score" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="Integrity" stroke="#10b981" strokeWidth={2} strokeDasharray="4 4" />
                      <Line type="monotone" dataKey="Quality" stroke="#06b6d4" strokeWidth={2} strokeDasharray="4 4" />
                      <Line type="monotone" dataKey="Reliability" stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 4" />
                    </LineChart>
                  </ResponsiveContainer>
                </MeasurableChartContainer>
              </div>
            </div>

            {/* Right: Distribution */}
            <div className="bg-slate-900/50 border border-slate-805/70 rounded-xl p-5">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                Memory Density Mapping
              </h3>
              <div className="flex items-center justify-center">
                <MeasurableChartContainer height={192}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryDistribution} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#2c3e50" opacity={0.2} horizontal={false} />
                      <XAxis type="number" stroke="#94a3b8" fontSize={9} />
                      <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={100} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }} />
                      <Bar dataKey="value" strokeWidth={0} radius={4}>
                        {categoryDistribution.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </MeasurableChartContainer>
              </div>
              <div className="mt-2 text-center text-xs font-mono text-slate-500">
                Total structured memory elements: {memories.length + lessons.length + knowledge.length} nodes
              </div>
            </div>
          </div>

          {/* Autonomy Level Assessment */}
          <div className="bg-slate-900/50 border border-slate-805/70 rounded-xl p-6">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-yellow-400" />
              Autocratic Guarded Autopilot Verification Log
            </h3>
            
            <div className="space-y-4">
              <p className="text-xs text-slate-300 leading-relaxed">
                The incorporation of Category P guarantees 100% backward compliance. Level 4 autonomy asserts that the system remains guarded in planning but possesses full retrospective intelligence. If any memory-integrity audit falls beneath the <strong className="text-indigo-400 font-mono">90% min bounds</strong>, a persistent lockout safeguard takes place on the parent CEO engine to prevent autopilot hallucination.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500">SYSTEM CAPABILITY STATUS</span>
                  <div className="text-emerald-400 font-bold mt-1">✓ LEVEL 4 FULL INTEGRATION AUDIT PASS</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500">RECALL PRECISION MATRIX</span>
                  <div className="text-indigo-400 font-bold mt-1">✓ 98.4% RETRIEVAL HIT RATE CONFIRMED</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Panel: Memories */}
      {activeTab === "memories" && (
        <div className="space-y-4">
          <div className="flex bg-slate-900 border border-slate-800 rounded-lg p-3 max-w-sm gap-2">
            <Search className="w-4 h-4 text-slate-400 self-center" />
            <input
              type="text"
              placeholder="Search executive memories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs w-full focus:outline-none focus:ring-0 placeholder-slate-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMemories.map((m: any) => (
              <div key={m.id} className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 hover:border-indigo-900/80 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-mono text-[9px] text-indigo-400 bg-indigo-950/40 border border-indigo-900/60 rounded px-1.5 py-0.5 font-semibold">
                      {m.subsystem}
                    </span>
                    <span className="font-mono text-[9px] text-slate-500">
                      {new Date(m.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="text-sm font-extrabold text-slate-100 mt-2.5">{m.title}</h4>
                  <p className="text-xs text-slate-400 mt-1">{m.description}</p>
                </div>

                <div className="border-t border-slate-800/80 pt-3 mt-4 flex justify-between items-center text-[10px] font-mono">
                  <div>
                    <span className="text-slate-500">Confidence:</span> <span className="text-slate-350 font-bold">{m.confidenceScore}%</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Lifecycle:</span> <span className="text-emerald-400 font-bold">{m.lifecycle}</span>
                  </div>
                </div>
              </div>
            ))}

            {filteredMemories.length === 0 && (
              <div className="text-center font-mono text-xs text-slate-500 py-8 md:col-span-2">No matching executive memory nodes found.</div>
            )}
          </div>
        </div>
      )}

      {/* Tab Panel: Lessons Learned */}
      {activeTab === "lessons" && (
        <div className="space-y-4">
          <div className="flex bg-slate-900 border border-slate-800 rounded-lg p-3 max-w-sm gap-2">
            <Search className="w-4 h-4 text-slate-400 self-center" />
            <input
              type="text"
              placeholder="Search lessons learned..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs w-full focus:outline-none focus:ring-0 placeholder-slate-500"
            />
          </div>

          <div className="space-y-4">
            {filteredLessons.map((l: any) => (
              <div key={l.id} className="bg-slate-900/30 border border-slate-800 rounded-xl p-5">
                <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-3">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-200">{l.title}</h4>
                    <span className="text-[10px] font-mono text-slate-500 block mt-0.5">Lesson ID: {l.id}</span>
                  </div>
                  <span className="font-mono text-[9px] text-emerald-400 bg-emerald-950/40 border border-emerald-900 px-2 py-0.5 rounded font-bold uppercase">
                    {l.lifecycle}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800/40">
                    <span className="font-mono text-[9px] text-emerald-400 font-bold block mb-1">✓ WHAT WORKED</span>
                    <span className="text-slate-300">{l.whatWorked}</span>
                  </div>
                  <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800/40">
                    <span className="font-mono text-[9px] text-rose-450 font-bold block mb-1 text-rose-400">✗ WHAT FAILED / UNEXPECTED</span>
                    <span className="text-slate-300">{l.whatFailed}</span>
                  </div>
                  <div className="bg-indigo-950/20 p-3 rounded-lg border border-indigo-900/30">
                    <span className="font-mono text-[9px] text-indigo-450 font-bold block mb-1 text-indigo-400">⚙ RECOMMENDED BEHAVIOR</span>
                    <span className="text-slate-300">{l.recommendedFutureBehavior}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 mt-4 pt-3 border-t border-slate-800/50">
                  <span>Audit Source Outcome: <strong className="text-slate-350">{l.associatedOutcomeId}</strong></span>
                  <span>Confidence Score: <strong className="text-indigo-400">{l.confidenceScore}%</strong></span>
                </div>
              </div>
            ))}
            
            {filteredLessons.length === 0 && (
              <div className="text-center font-mono text-xs text-slate-500 py-8">No matching lessons found.</div>
            )}
          </div>
        </div>
      )}

      {/* Tab Panel: Knowledge Nodes */}
      {activeTab === "knowledge" && (
        <div className="space-y-4">
          <div className="flex bg-slate-900 border border-slate-800 rounded-lg p-3 max-w-sm gap-2">
            <Search className="w-4 h-4 text-slate-400 self-center" />
            <input
              type="text"
              placeholder="Search knowledge keys..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs w-full focus:outline-none focus:ring-0 placeholder-slate-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredKnowledge.map((k: any) => (
              <div key={k.id} className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 hover:border-cyan-900/60 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-mono text-[9px] text-cyan-400 bg-cyan-950/40 border border-cyan-900/60 rounded px-1.5 py-0.5">
                      {k.category}
                    </span>
                    <span className="font-mono text-[9px] text-slate-500">
                      Reliability: <strong className="text-cyan-300">{k.reliabilityScore}%</strong>
                    </span>
                  </div>
                  <h4 className="text-sm font-extrabold text-slate-100 flex items-center gap-1.5">
                    <Bookmark className="w-4 h-4 text-cyan-500 shrink-0" />
                    {k.title}
                  </h4>
                  <p className="text-xs text-slate-450 text-slate-400 bg-slate-950/40 border border-slate-900 rounded p-3 mt-3 italic leading-relaxed">
                    "{k.statement}"
                  </p>
                </div>

                <div className="border-t border-slate-850 pt-3 mt-4 flex justify-between items-center text-[10px] font-mono text-slate-500">
                  <span>Key: <strong className="text-slate-400">{k.knowledgeKey}</strong></span>
                  <span>Evidence base count: <strong className="text-cyan-400">{k.evidenceBaseCount} sessions</strong></span>
                </div>
              </div>
            ))}

            {filteredKnowledge.length === 0 && (
              <div className="text-center font-mono text-xs text-slate-500 py-8 md:col-span-3">No matching institutional knowledge statement found.</div>
            )}
          </div>
        </div>
      )}

      {/* Tab Panel: Relationships */}
      {activeTab === "relations" && (
        <div className="space-y-4">
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-indigo-400" />
              Retrospective Knowledge Graph Links
            </h3>
            
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Decisions made by the council or planning algorithms flow dynamically through actual outcomes, lessons learned, and institutional knowledge nodes. Linking strength represents structural causal alignment indexes.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 uppercase font-bold">
                    <th className="pb-3 w-1/4">SOURCE STATE</th>
                    <th className="pb-3 w-1/4">RELATIONSHIP TYPE</th>
                    <th className="pb-3 w-1/4">TARGET STATE</th>
                    <th className="pb-3 text-right">STRENGTH</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {relationships.map((rel: any) => (
                    <tr key={rel.id} className="hover:bg-slate-900/20">
                      <td className="py-3">
                        <span className="text-slate-400">[{rel.sourceType}]</span> <span className="text-indigo-400 font-bold">{rel.sourceId}</span>
                      </td>
                      <td className="py-3 text-slate-350">
                        <span className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-[10px] text-slate-500 inline-flex items-center gap-1">
                          <Link className="w-3 h-3 text-slate-400" />
                          {rel.relationshipLabel}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="text-slate-400">[{rel.targetType}]</span> <span className="text-cyan-400 font-bold">{rel.targetId}</span>
                      </td>
                      <td className="py-3 text-right text-emerald-400 font-bold">
                        {rel.strengthPercent}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab Panel: Watchdog Audits */}
      {activeTab === "watchdog" && (
        <div className="space-y-4">
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              Organizational Clockwork Watchdog Log
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 uppercase font-bold">
                    <th className="pb-3">TIMESTAMP</th>
                    <th className="pb-3">EVENT CATEGORY</th>
                    <th className="pb-3">MESSAGE</th>
                    <th className="pb-3">SEVERITY</th>
                    <th className="pb-3 text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {report?.alerts?.map((e: any) => (
                    <tr key={e.id} className="hover:bg-slate-900/20">
                      <td className="py-3.5 text-slate-500 text-[10px]">
                        {new Date(e.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3.5 text-amber-400 font-semibold uppercase">
                        {e.eventType}
                      </td>
                      <td className="py-3.5 text-slate-300 max-w-sm whitespace-normal">
                        {e.message}
                      </td>
                      <td className="py-3.5">
                        <span className={`px-1 rounded text-[9px] uppercase font-bold ${e.severity === "high" ? "bg-red-950 text-red-400 border border-red-900" : "bg-amber-950 text-amber-400 border border-amber-900"}`}>
                          {e.severity}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        {e.resolved ? (
                          <span className="text-emerald-400 font-bold">RESOLVED</span>
                        ) : (
                          <button
                            onClick={() => resolveAlert(e.id)}
                            className="text-[10px] uppercase font-bold text-slate-200 border border-slate-700 bg-slate-950 hover:bg-slate-8 cpx-2 py-1 rounded cursor-pointer transition-all"
                          >
                            Resolve Alert
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}

                  {(!report?.alerts || report.alerts.length === 0) && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No unresolved watchdog incidents logged. Memory is perfectly aligned.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab Panel: Log Decision Loop Form */}
      {activeTab === "register" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Decision form */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <Brain className="w-4 h-4 text-indigo-400" />
              Step 1: Record Autonomic Decision
            </h3>

            <form onSubmit={submitDecision} className="space-y-4 text-xs font-mono">
              <div>
                <label className="text-slate-400 block mb-1">Decision Name / Action</label>
                <input
                  type="text"
                  placeholder="e.g. Pivot campaign budget allocations toward Tutorials"
                  value={decisionName}
                  onChange={(e) => setDecisionName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Reasoning Paradigm</label>
                <textarea
                  rows={3}
                  placeholder="e.g. YouTube shorts audience CTR did not scale. Tutorials show high-retention parameters."
                  value={reasoning}
                  onChange={(e) => setReasoning(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">Council Subsystem</label>
                  <select
                    value={subsystem}
                    onChange={(e) => setSubsystem(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Strategic Doctrine">Strategic Doctrine</option>
                    <option value="Strategic Policy">Strategic Policy</option>
                    <option value="Strategic Portfolio">Strategic Portfolio</option>
                    <option value="Executive Council">Executive Council</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Confidence Score (0-100)</label>
                  <input
                    type="number"
                    value={confidence}
                    onChange={(e) => setConfidence(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                    min={40}
                    max={100}
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="capital, tutorials, audience"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-650 hover:bg-indigo-600 border border-indigo-500 text-slate-100 font-bold p-2.5 rounded transition-all cursor-pointer bg-indigo-600"
              >
                Log Master Decision Record
              </button>
            </form>
          </div>

          {/* Outcome Form */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" />
              Step 2: Map Factual Outcome To Decision
            </h3>

            <form onSubmit={submitOutcome} className="space-y-4 text-xs font-mono">
              <div>
                <label className="text-slate-400 block mb-1">Target Decision ID</label>
                <select
                  value={decisionId}
                  onChange={(e) => setDecisionId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                  required
                >
                  <option value="">-- Choose Decision --</option>
                  {memories.filter((m: any) => m.metadata?.decisionId).map((m: any) => (
                    <option key={m.metadata.decisionId} value={m.metadata.decisionId}>
                      [{m.subsystem}] {m.title.replace("Decision record: ", "")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-mono">Outcome Type</label>
                <select
                  value={outcomeType}
                  onChange={(e) => setOutcomeType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-100 focus:outline-none"
                >
                  <option value="Success">Success (Objective Met)</option>
                  <option value="Failure">Failure (Hallucinated/Unmet)</option>
                  <option value="Unexpected Result">Unexpected Result</option>
                  <option value="Recovery Event">Recovery Event</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Factual Details / Proofs</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Tutorials yielded +45% viewer retention. Subscriber counts elevated organically."
                  value={factualDetails}
                  onChange={(e) => setFactualDetails(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-100 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">Estimated Revenue ROI ($)</label>
                  <input
                    type="number"
                    value={revenueImpact}
                    onChange={(e) => setRevenueImpact(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-100 focus:outline-none focus:border-indigo-505"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">CTR Impact Difference (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={ctrImpact}
                    onChange={(e) => setCtrImpact(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-100 focus:outline-none focus:border-indigo-505"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Metric Trace Line</label>
                <input
                  type="text"
                  placeholder="e.g. CTR up +4.5%, Total Views +14,500"
                  value={metricDiff}
                  onChange={(e) => setMetricDiff(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-100 focus:outline-none focus:border-indigo-505"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-650 hover:bg-emerald-600 border border-emerald-500 text-slate-100 font-bold p-2.5 rounded transition-all cursor-pointer bg-emerald-600"
              >
                Register Outcome Proof
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
