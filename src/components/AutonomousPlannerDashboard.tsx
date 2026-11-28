import React, { useState, useEffect } from "react";
import { 
  Compass, 
  Target, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  Activity, 
  RefreshCw, 
  Cpu, 
  Sliders, 
  Layers, 
  Calendar, 
  Zap, 
  Award, 
  Plus, 
  Clock, 
  ArrowRight,
  Shield,
  HelpCircle,
  Eye,
  Percent,
  Search,
  BookOpen
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface Goal {
  id: string;
  type: 'subscribers' | 'watch_time' | 'ctr' | 'revenue' | 'velocity';
  targetValue: number;
  currentValue: number;
  unit: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'achieved' | 'missed';
  targetDate: string;
}

interface Opportunity {
  id: string;
  title: string;
  type: 'topic' | 'style' | 'retention' | 'ctr' | 'gap';
  niche: string;
  audienceSegment: string;
  sourceIndicator: string;
  confidenceScore: number;
  potentialImpact: number;
  detectedAt: string;
}

interface StrategicTheme {
  id: string;
  themeName: string;
  pillarNiche: string;
  focusGoalId: string;
  associatedOpportunityIds: string[];
}

interface ContentCluster {
  id: string;
  themeId: string;
  clusterName: string;
  estimatedVolume: number;
  strategicWeight: number;
}

interface VideoCandidate {
  id: string;
  clusterId: string;
  suggestedTitle: string;
  plannedCategory: string;
  primaryValueProposition: string;
  priorityScore: number | null;
}

interface PublishingPlan {
  id: string;
  videoCandidateId: string;
  scheduledPublishDate: string;
  suggestedTimeUtc: string;
  targetCtrRange: string;
  targetWatchTime: string;
}

interface Strategy {
  id: string;
  goalId: string;
  themes: StrategicTheme[];
  clusters: ContentCluster[];
  candidates: VideoCandidate[];
  plans: PublishingPlan[];
  createdAt: string;
  updatedAt: string;
}

interface RoadmapItem {
  id: string;
  timeframe: '7_days' | '30_days' | '90_days';
  title: string;
  description: string;
  priorityScore: number | null;
  expectedImpact: string;
  confidenceScore: number;
  strategicAlignment: number;
  resourceEfficiency: number;
  status: 'planned' | 'in_progress' | 'completed' | 'downgraded' | 'upgraded';
}

interface PlannerScore {
  id: string;
  // HONESTY (Worker 7): null = belum terukur (dulu fallback karangan 94.2/93.5/96.8/89.4).
  overallRoadmapConfidence: number | null;
  strategySuccessRate: number | null;
  replanningReliability: number | null;
  opportunityDetectionDensity: number | null;
  timestamp: string;
}

interface ReplanningEvent {
  id: string;
  timestamp: string;
  triggerSource: string;
  reason: string;
  actionsTaken: string[];
}

interface PlannerHistory {
  id: string;
  timestamp: string;
  actionType: string;
  meta: string;
}

export default function AutonomousPlannerDashboard() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [roadmaps, setRoadmaps] = useState<RoadmapItem[]>([]);
  const [scores, setScores] = useState<PlannerScore[]>([]);
  const [events, setEvents] = useState<ReplanningEvent[]>([]);
  const [history, setHistory] = useState<PlannerHistory[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [runningLoop, setRunningLoop] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // New Goal Form State
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [newGoalType, setNewGoalType] = useState<'subscribers' | 'watch_time' | 'ctr' | 'revenue' | 'velocity'>('ctr');
  const [newGoalTarget, setNewGoalTarget] = useState("");
  const [newGoalPrior, setNewGoalPrior] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [newGoalUnit, setNewGoalUnit] = useState("% Click-Through Rate");

  const [activeSubTab, setActiveSubTab] = useState<"radar" | "themes" | "timeline" | "matrix" | "events" | "history">("timeline");

  const loadAllPlannerData = async () => {
    setLoading(true);
    try {
      const [resGoals, resOpps, resStrats, resRoadmaps, resScores] = await Promise.all([
        fetch("/api/planner/goals"),
        fetch("/api/planner/opportunities"),
        fetch("/api/planner/strategies"),
        fetch("/api/planner/roadmaps"),
        fetch("/api/planner/scores")
      ]);

      const dataGoals = await resGoals.json();
      const dataOpps = await resOpps.json();
      const dataStrats = await resStrats.json();
      const dataRoadmaps = await resRoadmaps.json();
      const dataScores = await resScores.json();

      if (dataGoals.success) setGoals(dataGoals.goals);
      if (dataOpps.success) setOpportunities(dataOpps.opportunities);
      if (dataStrats.success) setStrategies(dataStrats.strategies);
      if (dataRoadmaps.success) {
        setRoadmaps(dataRoadmaps.roadmaps);
        setEvents(dataRoadmaps.events || []);
        setHistory(dataRoadmaps.history || []);
      }
      if (dataScores.success) setScores(dataScores.scores);
    } catch (err: any) {
      setErrorMsg("Failed to sync structural planner states: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllPlannerData();
  }, []);

  const triggerStrategicReplan = async () => {
    setRunningLoop(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/planner/run", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(data.message);
        await loadAllPlannerData();
      } else {
        setErrorMsg("Strategic planning pipeline loop execution failed: " + data.error);
      }
    } catch (err: any) {
      setErrorMsg("Failed to initiate remote plan loop: " + err.message);
    } finally {
      setRunningLoop(false);
    }
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!newGoalTarget || parseFloat(newGoalTarget) <= 0) {
      setErrorMsg("Goal target value must be a valid positive number.");
      return;
    }

    try {
      const res = await fetch("/api/planner/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: newGoalType,
          targetValue: newGoalTarget,
          unit: newGoalUnit,
          priority: newGoalPrior
        })
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg("Objective registered in the active goals grid successfully!");
        setShowGoalForm(false);
        setNewGoalTarget("");
        await loadAllPlannerData();
      } else {
        setErrorMsg("Failed to write creator objetivo: " + data.error);
      }
    } catch (err: any) {
      setErrorMsg("Failed to post goal target parameters: " + err.message);
    }
  };

  const handleGoalTypeChange = (type: any) => {
    setNewGoalType(type);
    if (type === 'ctr') setNewGoalUnit("% Click-Through Rate");
    else if (type === 'subscribers') setNewGoalUnit("Subscribers");
    else if (type === 'watch_time') setNewGoalUnit("Hours");
    else if (type === 'revenue') setNewGoalUnit("USD Revenue");
    else if (type === 'velocity') setNewGoalUnit("Growth Velocity Index");
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500/15 text-red-400 border border-red-500/30';
      case 'high': return 'bg-amber-500/15 text-amber-400 border border-amber-500/30';
      case 'medium': return 'bg-blue-500/15 text-blue-400 border border-blue-500/30';
      default: return 'bg-slate-500/15 text-slate-400 border border-slate-500/30';
    }
  };

  // HONESTY (Worker 7): tanpa skor tersimpan, currentScore null —
  // dulu fallback karangan 94.2/93.5/96.8/89.4. Render null-safe di bawah.
  const currentScore: PlannerScore | null = scores[0] || null;

  // Safe formatting helpers
  const formatTimeframe = (tf: string) => {
    if (tf === '7_days') return '7-Day Deployment';
    if (tf === '30_days') return '30-Day Campaign';
    return '90-Day Vision';
  };

  const getStatusIcon = (status: string) => {
    if (status === 'downgraded') return <AlertTriangle className="w-5 h-5 text-amber-504 text-amber-400" />;
    if (status === 'completed') return <CheckCircle className="w-5 h-5 text-emerald-400" />;
    return <Clock className="w-5 h-5 text-indigo-400 animate-pulse" />;
  };

  return (
    <div className="space-y-6 container mx-auto px-4 py-6" id="autonomous-planner-dashboard">
      
      {/* Upper Module Banner & Autopilot Core Control */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 text-[10px] font-mono tracking-wider text-indigo-400 bg-indigo-500/15 border border-indigo-500/30 rounded-full font-bold uppercase">
              MODULE 25
            </span>
            <span className="px-2.5 py-1 text-[10px] font-mono tracking-wider text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 rounded-full font-bold uppercase">
              L4 INTELLECT
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-indigo-400" />
            Autonomous Strategy Planner
          </h1>
          <p className="text-xs text-slate-400 max-w-2xl">
            A goal-driven planning layer converting causal hypotheses, channel preferences, reality validations, 
            and simulator runs into continuous self-healing strategic roadmaps.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadAllPlannerData}
            disabled={loading}
            className="p-2.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border border-slate-700 rounded-lg transition-all"
            title="Refresh structural values"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            onClick={triggerStrategicReplan}
            disabled={runningLoop}
            className="px-4 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 border border-indigo-500 rounded-lg flex items-center gap-2 shadow-lg hover:shadow-indigo-500/15 transition-all cursor-pointer"
          >
            <Zap className={`w-4 h-4 ${runningLoop ? 'animate-bounce text-yellow-300' : 'text-yellow-400'}`} />
            {runningLoop ? "Executing Reasoning Loop..." : "Run Autonomous Planner"}
          </button>
        </div>
      </div>

      {/* Global Toast Alerts */}
      {successMsg && (
        <div className="p-4 text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 text-xs font-medium text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Dynamic Key Performance Benchmarks Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-slate-950/60 p-4 border border-slate-800 rounded-xl relative overflow-hidden flex flex-col justify-between">
          <div className="text-[10px] uppercase tracking-wider font-mono text-slate-400">Roadmap Confidence</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-white font-mono">{currentScore?.overallRoadmapConfidence ?? "—"}{currentScore?.overallRoadmapConfidence != null ? "%" : ""}</span>
            <span className="text-[10px] text-emerald-400 font-mono">{currentScore?.overallRoadmapConfidence == null ? "Belum terukur" : `+${currentScore.overallRoadmapConfidence > 90 ? 'High' : 'Low'}`}</span>
          </div>
          <div className="mt-2 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500" style={{ width: `${currentScore?.overallRoadmapConfidence ?? 0}%` }}></div>
          </div>
          <p className="mt-2 text-[10px] text-slate-500">Autonomous alignment accuracy threshold Target &ge; 90%</p>
        </div>

        <div className="bg-slate-950/60 p-4 border border-slate-800 rounded-xl relative overflow-hidden flex flex-col justify-between">
          <div className="text-[10px] uppercase tracking-wider font-mono text-slate-400">Strategy Success Rate</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-white font-mono">{currentScore?.strategySuccessRate ?? "—"}{currentScore?.strategySuccessRate != null ? "%" : ""}</span>
            <span className="text-[10px] text-indigo-400 font-mono">Pruned</span>
          </div>
          <div className="mt-2 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: `${currentScore?.strategySuccessRate ?? 0}%` }}></div>
          </div>
          <p className="mt-2 text-[10px] text-slate-500">Video target success alignment scale Target &ge; 90%</p>
        </div>

        <div className="bg-slate-950/60 p-4 border border-slate-800 rounded-xl relative overflow-hidden flex flex-col justify-between">
          <div className="text-[10px] uppercase tracking-wider font-mono text-slate-400">Replanning Reliability</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-white font-mono">{currentScore?.replanningReliability ?? "—"}{currentScore?.replanningReliability != null ? "%" : ""}</span>
            <span className="text-[10px] text-sky-400 font-mono">Interlocked</span>
          </div>
          <div className="mt-2 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-sky-500" style={{ width: `${currentScore?.replanningReliability ?? 0}%` }}></div>
          </div>
          <p className="mt-2 text-[10px] text-slate-500">Watchdog self-healing drift responsiveness Target &ge; 90%</p>
        </div>

        <div className="bg-slate-950/60 p-4 border border-slate-800 rounded-xl relative overflow-hidden flex flex-col justify-between">
          <div className="text-[10px] uppercase tracking-wider font-mono text-slate-400">Opportunity Density</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-white font-mono">{currentScore?.opportunityDetectionDensity ?? "—"}</span>
            <span className="text-[10px] text-amber-400 font-mono">Signals</span>
          </div>
          <div className="mt-2 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500" style={{ width: `${currentScore?.opportunityDetectionDensity ?? 0}%` }}></div>
          </div>
          <p className="mt-2 text-[10px] text-slate-500">Live indicators queried across memory & validation</p>
        </div>

      </div>

      {/* Main Core Section Tab */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        
        {/* Navigation Tab Header */}
        <div className="border-b border-slate-850 px-6 py-4 flex flex-wrap items-center justify-between gap-3 bg-slate-950/45">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveSubTab("timeline")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition ${activeSubTab === "timeline" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              <Calendar className="w-4 h-4" />
              Roadmap Timeline
            </button>
            <button
              onClick={() => setActiveSubTab("radar")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition ${activeSubTab === "radar" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              <Compass className="w-4 h-4 text-amber-400" />
              Opportunity Radar
            </button>
            <button
              onClick={() => setActiveSubTab("themes")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition ${activeSubTab === "themes" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              <Layers className="w-4 h-4 text-emerald-400" />
              Strategy Builder
            </button>
            <button
              onClick={() => setActiveSubTab("matrix")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition ${activeSubTab === "matrix" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              <Sliders className="w-4 h-4 text-purple-400" />
              Priority Matrix
            </button>
            <button
              onClick={() => setActiveSubTab("events")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition ${activeSubTab === "events" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              <Activity className="w-4 h-4 text-rose-400" />
              Replanning Events
            </button>
            <button
              onClick={() => setActiveSubTab("history")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition ${activeSubTab === "history" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              <Clock className="w-4 h-4 text-slate-400" />
              Planner History
            </button>
          </div>
          <div className="text-[11px] text-slate-500 font-mono">
            Watchdog Status: <span className="text-emerald-400 font-bold">&#9679; ON-LOOP</span>
          </div>
        </div>

        {/* Tab Body Viewports */}
        <div className="p-6">
          
          {/* Active Goals Overlay Box (Always shown at top or toggleable) */}
          <div className="mb-6 pb-6 border-b border-slate-800/80">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Target className="w-4 h-4 text-indigo-400" />
                Active Creator Goals Grid
              </h2>
              <button
                onClick={() => setShowGoalForm(!showGoalForm)}
                className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg flex items-center gap-1.5 transition"
              >
                <Plus className="w-3.5 h-3.5 text-indigo-400" />
                Add Goal
              </button>
            </div>

            {/* Goal creation Form */}
            {showGoalForm && (
              <form onSubmit={handleCreateGoal} className="mb-4 p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4 animate-fadeIn">
                <h3 className="text-xs font-bold text-slate-400 uppercase">Define New Autonomous Objective</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-mono">Objective Type</label>
                    <select
                      value={newGoalType}
                      onChange={(e) => handleGoalTypeChange(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-white"
                    >
                      <option value="ctr">Click-Through Rate (CTR)</option>
                      <option value="subscribers">Subscribers</option>
                      <option value="watch_time">Watch Time Hours</option>
                      <option value="revenue">USD Revenue</option>
                      <option value="velocity">Growth Velocity Index</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-mono">Target Value</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="e.g. 8.5"
                      value={newGoalTarget}
                      onChange={(e) => setNewGoalTarget(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-mono">Goal Priority</label>
                    <select
                      value={newGoalPrior}
                      onChange={(e) => setNewGoalPrior(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-white"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase font-mono">Target Metric Label</label>
                    <input
                      type="text"
                      value={newGoalUnit}
                      disabled
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-400 select-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowGoalForm(false)}
                    className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded"
                  >
                    Register Objective
                  </button>
                </div>
              </form>
            )}

            {/* Goals list */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {goals.map(g => (
                <div key={g.id} className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-slate-800 text-slate-300 font-bold uppercase">{g.type}</span>
                    <span className={`px-2 py-0.5 text-[9px] uppercase font-mono rounded-full ${getPriorityBadgeColor(g.priority)}`}>
                      {g.priority}
                    </span>
                  </div>
                  
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-xl font-bold text-white font-mono">{g.targetValue}</span>
                    <span className="text-xs text-slate-400">{g.unit}</span>
                  </div>

                  <div className="mt-2 text-[10px] text-slate-400">
                    Current: <span className="text-indigo-400 font-mono">{g.currentValue} {g.unit.replace('% ', '')}</span>
                  </div>

                  <div className="mt-3 text-[10px] text-slate-500 flex items-center justify-between border-t border-slate-800/60 pt-2 font-mono">
                    <span>Date: {new Date(g.targetDate).toLocaleDateString()}</span>
                    <span className="text-emerald-400 font-bold uppercase">{g.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* tab tab: RADAR */}
          {activeSubTab === "radar" && (
            <div className="space-y-6">
              <div className="p-4 bg-slate-950/25 border border-slate-800 rounded-xl">
                <h3 className="text-sm font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Compass className="w-5 h-5 text-amber-400" />
                  Live Opportunity Sensing Streams
                </h3>
                <p className="text-xs text-slate-400">
                  By querying neural vectors, counterfactual causal nets, community code sentiment, and publisher simulations, 
                  the scanner detects high-potential CTR breakthroughs.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {opportunities.map(opp => (
                  <div key={opp.id} className="p-5 bg-slate-950 border border-slate-850 rounded-xl flex flex-col justify-between space-y-4 shadow-md relative overflow-hidden group hover:border-slate-700 transition-all">
                    
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 text-[9px] font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30 rounded uppercase">
                        {opp.type} opportunity
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                        Sensed index: 
                        <span className="text-indigo-400 font-bold">{opp.id.split('-').slice(-2).join('-')}</span>
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-sm font-bold text-slate-100 group-hover:text-indigo-300 transition-colors">
                        {opp.title}
                      </h4>
                      <p className="text-xs text-slate-400">
                        Evaluated for <span className="text-slate-300 font-medium">{opp.audienceSegment}</span> inside the {opp.niche} niche.
                      </p>
                    </div>

                    <div className="space-y-2 border-t border-slate-850 pt-3">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-500">Source Pattern Linkage:</span>
                        <span className="text-indigo-400 font-mono text-[10px] font-medium">{opp.sourceIndicator}</span>
                      </div>
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-500">Confidence Score:</span>
                        <span className="text-slate-200 font-semibold text-xs font-mono">{opp.confidenceScore}%</span>
                      </div>
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-500 font-bold">Estimated Impact:</span>
                        <span className="text-emerald-400 font-bold text-xs font-mono">{opp.potentialImpact}/100</span>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

          {/* tab tab: THEMES (Strategy Builder) */}
          {activeSubTab === "themes" && (
            <div className="space-y-6">
              <div className="p-4 bg-slate-950/25 border border-slate-800 rounded-xl">
                <h3 className="text-sm font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Layers className="w-5 h-5 text-emerald-400" />
                  Tactical Strategic Mapping Layer
                </h3>
                <p className="text-xs text-slate-400">
                  Formulates concrete strategic themes from sensed gap signals, clusters them into search indices, and maps candidate titles prior to schedule generation.
                </p>
              </div>

              {strategies.map((strat, sIndex) => (
                <div key={strat.id} className="p-6 bg-slate-950 border border-slate-850 rounded-xl space-y-6 shadow-lg">
                  <div className="flex items-center justify-between pb-4 border-b border-smart border-slate-850/60">
                    <h4 className="text-xs uppercase font-mono tracking-wider font-extrabold text-indigo-400">
                      Autonomous Campaign Strategy node #{sIndex + 1}
                    </h4>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Target Goal ID: {strat.goalId}
                    </span>
                  </div>

                  {/* Themes section */}
                  <div>
                    <h5 className="text-[11px] font-mono uppercase text-slate-400 mb-3 font-semibold tracking-wider">&#9670; Strategic Themes</h5>
                    {strat.themes.map(theme => (
                      <div key={theme.id} className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-lg space-y-1">
                        <div className="text-xs font-bold text-slate-100">{theme.themeName}</div>
                        <p className="text-[11px] text-slate-400">Focus Pillar: {theme.pillarNiche} &bull; Associated Opportunity: {theme.associatedOpportunityIds.join(', ')}</p>
                      </div>
                    ))}
                  </div>

                  {/* Clusters & Weight */}
                  <div>
                    <h5 className="text-[11px] font-mono uppercase text-slate-400 mb-3 font-semibold tracking-wider">&#9670; Content Clusters</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {strat.clusters.map(cluster => (
                        <div key={cluster.id} className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-lg flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="text-xs font-bold text-slate-100">{cluster.clusterName}</div>
                            <div className="text-[10px] text-slate-400">Est. Search Volume: {cluster.estimatedVolume.toLocaleString()} hits / week</div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs font-mono font-bold text-emerald-400">{cluster.strategicWeight}%</div>
                            <div className="text-[9px] text-slate-500 uppercase font-mono">Strategic Weight</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Candidates & Publishing Plans */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-850/40">
                    <div>
                      <h5 className="text-[11px] font-mono uppercase text-slate-400 mb-3 font-semibold tracking-wider">&#9670; High-Priority Video Candidate</h5>
                      {strat.candidates.map(candidate => (
                        <div key={candidate.id} className="p-4 bg-slate-900 border border-slate-800 rounded-lg space-y-3">
                          <div>
                            <div className="text-xs font-bold text-white mb-1 leading-snug">{candidate.suggestedTitle}</div>
                            <p className="text-[11px] text-slate-400 leading-normal">{candidate.primaryValueProposition}</p>
                          </div>
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="text-slate-500 uppercase">Priority Rating:</span>
                            <span className="text-amber-400 font-extrabold">{candidate.priorityScore != null ? `${candidate.priorityScore}%` : "—"}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div>
                      <h5 className="text-[11px] font-mono uppercase text-slate-400 mb-3 font-semibold tracking-wider">&#9670; Tactical Scheduling Plan</h5>
                      {strat.plans.map(plan => (
                        <div key={plan.id} className="p-4 bg-slate-900 border border-slate-800 rounded-lg space-y-3">
                          <div className="grid grid-cols-2 gap-2 text-[11px]">
                            <div className="space-y-1">
                              <span className="text-slate-500 uppercase font-mono text-[9px]">Publish Offset:</span>
                              <div className="text-slate-200">{new Date(plan.scheduledPublishDate).toLocaleDateString()}</div>
                            </div>
                            <div className="space-y-1">
                              <span className="text-slate-500 uppercase font-mono text-[9px]">UTC Anchor Time:</span>
                              <div className="text-indigo-400 font-semibold">{plan.suggestedTimeUtc} UTC</div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 text-[11px] border-t border-slate-800 pt-2">
                            <div className="space-y-1">
                              <span className="text-slate-500 uppercase font-mono text-[9px]">Target CTR Range:</span>
                              <div className="text-emerald-400 font-mono font-medium">{plan.targetCtrRange}</div>
                            </div>
                            <div className="space-y-1">
                              <span className="text-slate-500 uppercase font-mono text-[9px]">Target Watch Time:</span>
                              <div className="text-slate-200">{plan.targetWatchTime}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}

          {/* tab tab: TIMELINE (Roadmap Timelines) */}
          {activeSubTab === "timeline" && (
            <div className="space-y-6">
              <div className="p-4 bg-slate-950/25 border border-slate-800 rounded-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                    <Calendar className="w-5 h-5 text-indigo-400 animate-pulse" />
                    Multi-Horizon Publishing Roadmap Timeline
                  </h3>
                  <p className="text-xs text-slate-400">
                    Schedules dynamic title candidates into immediate, short, or mid-term publishing cadences based on resource bounds.
                  </p>
                </div>
                {events.length > 0 && (
                  <span className="p-1 px-3 text-[10px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-full font-bold uppercase animate-pulse">
                    Reactive drift interlocks active
                  </span>
                )}
              </div>

              <div className="space-y-4 relative before:absolute before:top-4 before:bottom-4 before:left-[19px] before:w-0.5 before:bg-slate-850">
                {roadmaps.map((rm, idx) => (
                  <div key={rm.id} className="p-5 bg-slate-950 border border-slate-850 rounded-xl flex gap-4 hover:border-slate-700 transition relative">
                    
                    {/* Node status dot indicator */}
                    <div className="mt-1 flex-shrink-0 w-10 h-10 bg-slate-900 border border-slate-850 rounded-full flex items-center justify-center z-10">
                      {getStatusIcon(rm.status)}
                    </div>

                    <div className="space-y-3 flex-1">
                      
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-1.5">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block">
                            {formatTimeframe(rm.timeframe)}
                          </span>
                          <h4 className={`text-sm font-extrabold ${rm.status === 'downgraded' ? 'text-slate-500 line-through' : 'text-slate-100'}`}>
                            {rm.title}
                          </h4>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded uppercase ${rm.status === 'downgraded' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                            {rm.status}
                          </span>
                          <span className="px-2 py-0.5 text-[9px] font-mono bg-slate-800 text-slate-300 rounded border border-slate-750">
                            Priority Score: {rm.priorityScore != null ? `${rm.priorityScore}%` : "—"}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-400 leading-relaxed max-w-4xl">
                        {rm.description}
                      </p>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-slate-850/60 text-[11px] font-mono text-slate-400">
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">Confidence Horizon:</span>
                          <span className="text-slate-200 font-bold">{rm.confidenceScore}%</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">Strategic Alignment:</span>
                          <span className="text-slate-200 font-bold">{rm.strategicAlignment}%</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">Resource Efficiency:</span>
                          <span className="text-slate-200 font-bold">{rm.resourceEfficiency}%</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">Expected Yield:</span>
                          <span className="text-emerald-400 font-medium text-[10px]">{rm.expectedImpact}</span>
                        </div>
                      </div>

                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

          {/* tab tab: MATRIX (Priority Grid) */}
          {activeSubTab === "matrix" && (
            <div className="space-y-6">
              <div className="p-4 bg-slate-950/25 border border-slate-800 rounded-xl">
                <h3 className="text-sm font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Sliders className="w-5 h-5 text-purple-400" />
                  Reasoning Priority Calculations Matrix
                </h3>
                <p className="text-xs text-slate-400">
                  Priority mapping evaluates each publishing blueprint inside a unified 4D constraint vector:
                  Expected Impact &times; Confidence &times; Strategic Alignment &times; Resource Efficiency.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {roadmaps.map((rm, rIdx) => (
                  <div key={rm.id} className="p-5 bg-slate-950 border border-slate-800 rounded-xl relative overflow-hidden flex flex-col justify-between">
                    
                    <div>
                      <div className="flex items-center justify-between pointer-events-none mb-3">
                        <span className="px-2 py-0.5 text-[9px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 rounded font-bold uppercase">
                          Item #{rIdx + 1}
                        </span>
                        <span className="text-xs font-mono font-bold text-purple-400">{rm.priorityScore != null ? `${rm.priorityScore}%` : "—"} Score</span>
                      </div>
                      
                      <h4 className="text-xs font-bold text-slate-100 line-clamp-1 mb-4">
                        {rm.title}
                      </h4>

                      <div className="space-y-3">
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] text-slate-400">
                            <span>Impact Weight:</span>
                            <span className="font-mono text-slate-200">88%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500" style={{ width: '88%' }}></div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] text-slate-400">
                            <span>Confidence Vector:</span>
                            <span className="font-mono text-slate-200">{rm.confidenceScore}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500" style={{ width: `${rm.confidenceScore}%` }}></div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] text-slate-400">
                            <span>Strategic Alignment:</span>
                            <span className="font-mono text-slate-200">{rm.strategicAlignment}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
                            <div className="h-full bg-yellow-500" style={{ width: `${rm.strategicAlignment}%` }}></div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] text-slate-400">
                            <span>Resource Efficiency:</span>
                            <span className="font-mono text-slate-200">{rm.resourceEfficiency}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
                            <div className="h-full bg-purple-500" style={{ width: `${rm.resourceEfficiency}%` }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-850/60 text-[10px] text-slate-500 font-mono">
                      Calculated internally via custom level 4 priority criteria.
                    </div>

                  </div>
                ))}

              </div>
            </div>
          )}

          {/* tab tab: EVENTS (Replanning events) */}
          {activeSubTab === "events" && (
            <div className="space-y-6">
              <div className="p-4 bg-slate-950/25 border border-slate-800 rounded-xl">
                <h3 className="text-sm font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Activity className="w-5 h-5 text-rose-400" />
                  Self-Healing Watchdog Event Logs
                </h3>
                <p className="text-xs text-slate-400">
                  When reality validation indicates keyword-level CTR drift or early audience drop-off anomalies, the watchdog automates alternate path upgrades to protect channel health.
                </p>
              </div>

              {events.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/50 border border-slate-850 rounded-xl space-y-2">
                  <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto" />
                  <p className="text-xs text-slate-300 font-bold">Structural balance is pristine.</p>
                  <p className="text-[11px] text-slate-500">No drift events have triggered strategic replacements.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {events.map((event, index) => (
                    <div key={event.id} className="p-5 bg-slate-950/60 border border-slate-850 rounded-xl space-y-4">
                      
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-850/65 pb-3 gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
                          <span className="text-xs font-mono font-bold text-amber-400 leading-none">
                            REPLAN EVENT #{events.length - index}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">
                          Timestamp: {new Date(event.timestamp).toLocaleString()}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div className="text-[11px] font-mono text-slate-400">
                          TRIGGER SOURCE: <span className="text-indigo-400 font-bold">{event.triggerSource}</span>
                        </div>
                        <p className="text-xs text-slate-200">
                          {event.reason}
                        </p>
                      </div>

                      <div className="space-y-2 bg-slate-900/40 p-4 border border-slate-850 rounded-lg">
                        <div className="text-[10px] font-mono uppercase text-slate-400 font-semibold tracking-wider">Watcher Autonomic Remediation Actions:</div>
                        <ul className="space-y-1.5 list-disc pl-4 text-xs text-slate-300">
                          {event.actionsTaken.map((act, idx) => (
                            <li key={idx}>{act}</li>
                          ))}
                        </ul>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* tab tab: HISTORY */}
          {activeSubTab === "history" && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950/25 border border-slate-800 rounded-xl">
                <h3 className="text-sm font-bold text-slate-300 mb-2">
                  Planner Temporal Audit Ledger
                </h3>
                <p className="text-xs text-slate-400">
                  Historical recording of creator objective mutations, strategic planning loops, and content campaign formations.
                </p>
              </div>

              <div className="bg-slate-950 border border-slate-850 rounded-xl divide-y divide-slate-850">
                {history.map(hist => (
                  <div key={hist.id} className="p-4 flex items-start gap-4 transition hover:bg-slate-950/80">
                    <div className="text-indigo-400 flex-shrink-0 mt-0.5">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-200">{hist.actionType}</span>
                        <span className="text-[10px] font-mono text-slate-500">{new Date(hist.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-xs text-slate-400">{hist.meta}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
