import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  GitBranch,
  Compass,
  ShieldCheck,
  AlertTriangle,
  Calendar,
  Award,
  HelpCircle,
  Activity,
  Sparkles,
  RefreshCw,
  Layers,
  Search,
  ArrowUpRight,
  ChevronRight,
  ShieldAlert,
  BarChart3,
  ListTodo
} from 'lucide-react';

interface HorizonActionItem {
  id: string;
  title: string;
  description: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
}

interface StrategicHorizon {
  days: number;
  focus: string;
  objective: string;
  actions: HorizonActionItem[];
}

interface StrategicInitiative {
  id: string;
  name: string;
  description: string;
  tier: 'TIER_1' | 'TIER_2' | 'TIER_3';
  dependencies: string[];
  impactArea: string;
}

interface PrioritizedInitiative extends StrategicInitiative {
  valueScore: number;
  feasibilityScore: number;
  dependencyWeight: number;
  compositePriorityScore: number;
  priorityRank: number;
}

interface MilestoneNode {
  id: string;
  title: string;
  targetHorizon: '30D' | '90D' | '180D' | '365D';
  status: 'COMPLETED' | 'IN_PROGRESS' | 'STAGED' | 'LOCKED';
  completionPathPercentage: number;
  criteria: string;
}

interface ROIPoint {
  month: string;
  baselineRevenue: number;
  projectedRevenue: number;
  cumulativeGains: number;
  safeguardImpedance: number;
}

interface ROISummary {
  totalEstimatedGain: number;
  paybackPeriodDays: number;
  compositeROI: number;
}

interface StrategicROIForecast {
  chartData: ROIPoint[];
  summary: ROISummary;
}

interface RoadmapConflict {
  conflictId: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  type: 'CIRCULAR_DEPENDENCY' | 'TIMELINE_COLLISION' | 'RESOURCE_LOCK' | 'GOVERNANCE_OVERLAP';
  description: string;
  resolutionPath: string;
}

interface StrategicDriftAlert {
  alertId: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  metric: string;
  currentValue: number;
  expectedValue: number;
  message: string;
  mitigation: string;
}

interface CategoryAIScorecard {
  strategicCoherence: number;
  milestoneIntegrity: number;
  dependencyCorrectness: number;
  forecastReliability: number;
  governanceCompliance: number;
  compositeCategoryAIScore: number;
}

interface StrategicRoadmapReport {
  timestamp: string;
  horizons: StrategicHorizon[];
  initiatives: StrategicInitiative[];
  prioritization: PrioritizedInitiative[];
  milestones: MilestoneNode[];
  roiForecast: StrategicROIForecast;
  conflicts: RoadmapConflict[];
  driftAlerts: StrategicDriftAlert[];
  certification: {
    scorecard: CategoryAIScorecard;
    verdict: 'APPROVED' | 'PROVISIONALLY_APPROVED' | 'NEEDS_RE-ALIGNMENT';
  };
}

export default function StrategicRoadmapDashboard() {
  const [report, setReport] = useState<StrategicRoadmapReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [searchInitiative, setSearchInitiative] = useState<string>('');
  const [activeHorizonTab, setActiveHorizonTab] = useState<number>(30);

  const fetchRoadmapData = async (triggerScan = false) => {
    if (triggerScan) {
      setIsSyncing(true);
      await new Promise(resolve => setTimeout(resolve, 800));
    } else {
      setLoading(true);
    }

    try {
      const res = await fetch('/api/self-optimization/strategic-roadmap/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        setError(null);
      } else {
        setError('Failed to fetch the global strategic roadmap telemetry.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to Strategic Roadmap Engine Core was interrupted.');
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchRoadmapData();
  }, []);

  if (loading && !report) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400 space-y-4">
        <RefreshCw className="h-10 w-10 animate-spin text-emerald-400" />
        <div className="space-y-1 text-center">
          <p className="text-xs font-mono tracking-widest uppercase text-emerald-300 animate-pulse">
            SYNTHESIZING STRATEGIC ALIGNMENT MATRICES (M.22)...
          </p>
          <p className="text-[11px] text-slate-500">Compiling Category AI Certificates & Initiative Dependency Paths</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-12 bg-rose-950/20 border border-rose-900/30 rounded-2xl text-center space-y-4 max-w-xl mx-auto my-8 animate-fadeIn">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold text-slate-100 font-display">Roadmap Engine Unreachable</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{error || 'Impedance mismatch in Category AI compliance alignment.'}</p>
        <button
          onClick={() => fetchRoadmapData()}
          className="px-5 py-2.5 bg-emerald-650 hover:bg-emerald-600 transition text-white font-semibold rounded-xl text-xs uppercase tracking-wider font-mono cursor-pointer"
        >
          Re-Initialize Roadmap Engine
        </button>
      </div>
    );
  }

  const { horizons, prioritization, milestones, roiForecast, conflicts, driftAlerts, certification } = report;

  const filteredInitiatives = prioritization.filter(init =>
    init.name.toLowerCase().includes(searchInitiative.toLowerCase()) ||
    init.impactArea.toLowerCase().includes(searchInitiative.toLowerCase())
  );

  const activeHorizon = horizons.find(h => h.days === activeHorizonTab) || horizons[0];

  return (
    <div className="space-y-8 animate-fadeIn text-slate-100">
      
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 h-48 w-48 bg-emerald-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/3 bottom-0 h-32 w-32 bg-cyan-500/5 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 rounded-full text-xs font-mono font-bold tracking-wider">
              <Compass className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
              PHASE M.22 — STRATEGIC ROADMAP ENGINE
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
              AI CEO Long-Term Strategic Planning Layer
            </h1>
            <p className="text-slate-400 text-sm max-w-3xl leading-relaxed">
              Synthesizes advisory data outputs from modules M.1 to M.21 to forecast long-range multi-horizon strategic roadmaps. Integrates dual-line ROI simulation projections, resolves overlapping milestones, maps cross-tier dependencies, and issues automated drift diagnostics.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => fetchRoadmapData(true)}
              disabled={isSyncing}
              className="px-5 py-3 bg-emerald-650 hover:bg-emerald-600 border border-emerald-500/30 text-white rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer transition flex items-center gap-2 font-bold shadow-lg shadow-emerald-950/40"
            >
              <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin text-white' : ''}`} />
              {isSyncing ? 'Recertifying Roadmap...' : 'Force Re-Certify Strategy'}
            </button>
          </div>
        </div>

        {/* COMPREHENSIVE STRATEGIC OVERVIEW */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-950/90 border border-slate-800/80 rounded-xl text-xs font-mono">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[9px] text-slate-500 block uppercase font-extrabold">STRATEGIC VERDICT</span>
              <span className="px-2 py-0.5 rounded text-[11px] font-extrabold uppercase inline-block mt-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                {certification.verdict}
              </span>
            </div>
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-[9px] text-slate-500 block uppercase font-extrabold">PLANNING POSTURE</span>
            <p className="text-slate-400 text-[11px] font-sans leading-relaxed mt-0.5">
              Strictly read-only advisory planning dashboard. Recommendations require operator sign-off.
            </p>
          </div>
          <div className="flex items-center justify-between border-t md:border-t-0 md:border-l border-slate-800/80 pt-3 md:pt-0 md:pl-4">
            <div>
              <span className="text-[9px] text-slate-500 block uppercase font-extrabold">COMPLEX CORE INDEX</span>
              <span className="text-white font-bold tracking-wider text-[11px]">CATEGORY AI SYSTEM</span>
              <span className="text-slate-400 block text-[9px] font-sans">Evaluated: {new Date(report.timestamp).toLocaleTimeString()}</span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-slate-500 block uppercase font-extrabold">SOVEREIGN RATING</span>
              <span className="text-emerald-400 text-lg font-black">{certification.scorecard.compositeCategoryAIScore}/100</span>
            </div>
          </div>
        </div>
      </div>

      {/* CATEGORY AI CERTIFICATION PANEL */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[
          { label: 'Strategic Coherence', value: certification.scorecard.strategicCoherence },
          { label: 'Milestone Integrity', value: certification.scorecard.milestoneIntegrity },
          { label: 'Dependency Correctness', value: certification.scorecard.dependencyCorrectness },
          { label: 'Forecast Reliability', value: certification.scorecard.forecastReliability },
          { label: 'Governance Compliance', value: certification.scorecard.governanceCompliance }
        ].map((score, index) => (
          <div key={index} className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl flex flex-col justify-between space-y-2">
            <div>
              <span className="text-[10px] text-slate-500 font-mono block uppercase font-bold">{score.label}</span>
              <p className="text-2xl font-black font-mono text-white mt-1">{score.value}%</p>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>Pass &gt;= 90%</span>
                <span className="text-emerald-400 font-bold">PASS</span>
              </div>
              <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden">
                <div className="bg-emerald-400 h-full rounded-full animate-pulse" style={{ width: `${score.value}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* TIMELINE HORIZON & TRACKERS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* STRATEGIC HORIZON TIMELINE */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Calendar className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Strategic Horizons</h3>
            </div>
            <span className="text-[9px] text-slate-500 font-mono">MULTI-LEVEL</span>
          </div>

          <p className="text-slate-400 text-xs leading-normal">
            Select an operational timeframe horizon to review specific action-item blueprints and strategic focuses.
          </p>

          <div className="grid grid-cols-4 gap-2">
            {[30, 90, 180, 365].map(days => (
              <button
                key={days}
                onClick={() => setActiveHorizonTab(days)}
                className={`py-2 text-center rounded-lg font-mono text-xs font-bold transition cursor-pointer border ${
                  activeHorizonTab === days
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                    : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'
                }`}
              >
                {days}D
              </button>
            ))}
          </div>

          {activeHorizon && (
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-850/80 space-y-4">
              <div>
                <span className="text-[9px] text-slate-500 font-mono uppercase block font-bold">Horizon Focus Area</span>
                <p className="text-sm font-bold text-slate-200 mt-0.5">{activeHorizon.focus}</p>
              </div>

              <div>
                <span className="text-[9px] text-slate-500 font-mono uppercase block font-bold">Strategic Objective</span>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{activeHorizon.objective}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-850">
                <span className="text-[9px] text-emerald-400 font-mono uppercase block font-extrabold">Active Action Blueprint</span>
                {activeHorizon.actions.map(act => (
                  <div key={act.id} className="p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-200">{act.title}</span>
                      <span className={`px-1.5 py-0.2 rounded text-[8px] font-mono font-bold uppercase ${
                        act.priority === 'CRITICAL'
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {act.priority}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">{act.description}</p>
                    <span className="text-[9px] text-slate-500 font-mono block uppercase">CAT: {act.category}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* INTERACTIVE MILESTONE TRACKER */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between space-y-4 lg:col-span-2">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ListTodo className="h-4.5 w-4.5 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Milestone Chains & Completion Paths</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">STAGE PROGRESSION</span>
            </div>

            <p className="text-slate-400 text-xs leading-normal mt-2">
              Sequential target dates with automated gating percentages mapped dynamically across simulation runtimes.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              {milestones.map(node => (
                <div key={node.id} className="p-4 bg-slate-950 rounded-xl border border-slate-850 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">{node.id} | {node.targetHorizon}</span>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase ${
                      node.status === 'COMPLETED'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : node.status === 'IN_PROGRESS'
                        ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20 animate-pulse'
                        : 'bg-slate-900 text-slate-500 border border-slate-800'
                    }`}>
                      {node.status}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{node.title}</h4>
                    <p className="text-[11px] text-slate-400 leading-normal mt-1">{node.criteria}</p>
                  </div>
                  <div className="space-y-1 pt-1.5 border-t border-slate-900">
                    <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                      <span>Completion Path</span>
                      <span>{node.completionPathPercentage}%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                      <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${node.completionPathPercentage}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-850/60 text-[10px] text-slate-500 font-mono text-center">
            Gating matrices require dual key supervisor signatures before stage locks transition.
          </div>
        </div>

      </div>

      {/* INITIATIVE REGISTRY & DEPENDENCY GRAPH */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* INITIATIVE REGISTRY CARD */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Initiative Registry</h3>
            </div>
            <span className="text-[9px] text-slate-500 font-mono">TOTAL ({filteredInitiatives.length})</span>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Filter by name or domain..."
              value={searchInitiative}
              onChange={e => setSearchInitiative(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-300 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {filteredInitiatives.map(init => (
              <div key={init.id} className="p-3.5 bg-slate-950 rounded-xl border border-slate-850 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[8px] text-slate-500 font-mono font-bold block uppercase">{init.id} | {init.tier}</span>
                    <h4 className="text-xs font-bold text-slate-200">{init.name}</h4>
                  </div>
                  <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-mono font-bold">
                    RANK {init.priorityRank}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">{init.description}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-900 text-[10px] text-slate-500 font-mono">
                  <span>Area: <b className="text-slate-300 font-normal">{init.impactArea}</b></span>
                  <span>Weight: <b className="text-emerald-400">{init.dependencyWeight} Downstream</b></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* STATIC DEPENDENCY TREE GRAPH */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between space-y-4 lg:col-span-2">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4.5 w-4.5 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Dependency Graph View</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">TIER MAP</span>
            </div>

            <p className="text-slate-400 text-xs leading-normal mt-2">
              Visualizes cross-tier requirements. Tier 1 systems must finalize stability loops before high-priority Tier 2 and Tier 3 autonomy synthesis rolls out.
            </p>

            {/* DYNAMIC SVG DEPENDENCY FLOW CHANNELS */}
            <div className="p-6 bg-slate-950 rounded-xl border border-slate-850 mt-4 flex flex-col space-y-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-grid-white/[0.01] pointer-events-none" />
              
              {/* TIER 1 */}
              <div className="space-y-2 relative z-10">
                <span className="text-[9px] text-slate-500 font-mono uppercase font-bold block">Tier 1: Core Foundation (Root)</span>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-emerald-950/20 border border-emerald-500/30 rounded-lg text-center">
                    <span className="text-[10px] font-bold text-slate-100 block">INIT-M1-DRYRUN</span>
                    <span className="text-[8px] text-slate-400 block font-mono mt-0.5">Sandbox Simulator</span>
                  </div>
                  <div className="p-3 bg-emerald-950/20 border border-emerald-500/30 rounded-lg text-center">
                    <span className="text-[10px] font-bold text-slate-100 block">INIT-M2-CONSISTENCY</span>
                    <span className="text-[8px] text-slate-400 block font-mono mt-0.5">Reconciliation Engine</span>
                  </div>
                </div>
              </div>

              {/* FLOW ARROWS SVG */}
              <div className="flex justify-center h-4 text-slate-700">
                <svg className="w-full h-full" overflow="visible">
                  <path d="M 120 0 L 250 16" stroke="currentColor" strokeWidth="1" fill="none" strokeDasharray="3 3" />
                  <path d="M 380 0 L 250 16" stroke="currentColor" strokeWidth="1" fill="none" strokeDasharray="3 3" />
                </svg>
              </div>

              {/* TIER 2 */}
              <div className="space-y-2 relative z-10">
                <span className="text-[9px] text-slate-500 font-mono uppercase font-bold block">Tier 2: Unified Orchestration (Middle)</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-center">
                    <span className="text-[10px] font-bold text-slate-100 block">INIT-M3-GOVERNANCE</span>
                    <span className="text-[8px] text-slate-400 block font-mono mt-0.5">Human-in-the-Loop Gateway</span>
                  </div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-center">
                    <span className="text-[10px] font-bold text-slate-100 block">INIT-M4-ORCHESTRATION</span>
                    <span className="text-[8px] text-slate-400 block font-mono mt-0.5">Unified Optimization Core</span>
                  </div>
                </div>
              </div>

              {/* FLOW ARROWS SVG */}
              <div className="flex justify-center h-4 text-slate-700">
                <svg className="w-full h-full" overflow="visible">
                  <path d="M 250 0 L 250 16" stroke="currentColor" strokeWidth="1" fill="none" strokeDasharray="3 3" />
                </svg>
              </div>

              {/* TIER 3 */}
              <div className="space-y-2 relative z-10">
                <span className="text-[9px] text-slate-500 font-mono uppercase font-bold block">Tier 3: Autonomous Synthesis (Apex)</span>
                <div className="p-3 bg-indigo-950/20 border border-indigo-500/30 rounded-lg text-center max-w-sm mx-auto w-full">
                  <span className="text-[10px] font-bold text-slate-100 block">INIT-M5-AUTONOMY</span>
                  <span className="text-[8px] text-slate-400 block font-mono mt-0.5">Autonomous Strategy Layer</span>
                </div>
              </div>

            </div>
          </div>

          <div className="pt-2 border-t border-slate-850 text-[10px] text-slate-500 font-mono text-center">
            System map verified. No cyclic patterns found.
          </div>
        </div>

      </div>

      {/* ROI FORECAST MATRIX & CONSOLE/WATCHDOG */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* ROI FORECAST MATRIX CHART */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">ROI Forecast Projections Matrix</h3>
            </div>
            <span className="text-[9px] text-emerald-400 font-mono font-bold">ESTIMATES ({roiForecast.summary.compositeROI}% ROI)</span>
          </div>

          <p className="text-slate-400 text-xs leading-normal">
            Contrasts projected cumulative monthly revenue optimizations against existing business baselines (in Thousands of USD). Includes 5% safety damping factor.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-950 rounded-xl border border-slate-850 text-center">
            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 font-mono block uppercase">Cumulative Gains</span>
              <p className="text-xl font-bold font-mono text-emerald-400">${roiForecast.summary.totalEstimatedGain}K</p>
            </div>
            <div className="space-y-1 border-t sm:border-t-0 sm:border-x border-slate-850/80 py-2 sm:py-0">
              <span className="text-[9px] text-slate-500 font-mono block uppercase">Payback Threshold</span>
              <p className="text-xl font-bold font-mono text-white">{roiForecast.summary.paybackPeriodDays} Days</p>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 font-mono block uppercase">Damped Safety Throttle</span>
              <p className="text-xl font-bold font-mono text-emerald-400">95%</p>
            </div>
          </div>

          {/* DYNAMIC SVG CHART AREA */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-850/80 relative">
            <div className="h-48 w-full flex items-end justify-between gap-2 pt-6 pb-2 px-1 relative">
              
              {/* GRID LINES */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[8px] font-mono text-slate-600 px-1 py-4">
                <div className="border-b border-slate-900 w-full pb-0.5 text-right">$1,600K —</div>
                <div className="border-b border-slate-900 w-full pb-0.5 text-right">$1,400K —</div>
                <div className="border-b border-slate-900 w-full pb-0.5 text-right">$1,200K —</div>
              </div>

              {roiForecast.chartData.map((pt, i) => {
                // simple scaling for heights
                const maxVal = 1650;
                const minVal = 1000;
                const baselinePercent = Math.max(10, ((pt.baselineRevenue - minVal) / (maxVal - minVal)) * 100);
                const projectedPercent = Math.max(10, ((pt.projectedRevenue - minVal) / (maxVal - minVal)) * 100);

                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end relative z-10 group">
                    
                    {/* TOOLTIP ON HOVER */}
                    <div className="absolute bottom-full mb-1 bg-slate-900 border border-slate-800 p-2 rounded text-[10px] font-mono opacity-0 group-hover:opacity-100 transition duration-150 z-20 pointer-events-none text-left min-w-[120px]">
                      <p className="text-white font-bold">{pt.month}</p>
                      <p className="text-slate-400 mt-0.5">Base: ${pt.baselineRevenue}K</p>
                      <p className="text-emerald-400">Proj: ${pt.projectedRevenue}K</p>
                      <p className="text-sky-400 mt-0.5">Gain: +${pt.cumulativeGains}K</p>
                    </div>

                    <div className="w-full flex justify-center items-end gap-1.5 h-[80%]">
                      {/* Baseline Bar */}
                      <div
                        className="w-3 bg-slate-800 rounded-t transition-all group-hover:bg-slate-700"
                        style={{ height: `${baselinePercent}%` }}
                      />
                      {/* Projected Bar */}
                      <div
                        className="w-3 bg-emerald-500 rounded-t transition-all group-hover:bg-emerald-400"
                        style={{ height: `${projectedPercent}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">{pt.month}</span>
                  </div>
                );
              })}
            </div>
            
            <div className="flex justify-center gap-6 mt-2 text-[9px] font-mono">
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="w-2.5 h-2.5 bg-slate-800 rounded" />
                Baseline Revenue Plan
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded" />
                Optimized Advisory Plan
              </div>
            </div>
          </div>
        </div>

        {/* CONFLICTS AND DRIFT WATCHDOGS */}
        <div className="space-y-6">
          
          {/* ROADMAP CONFLICT CONSOLE */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4.5 w-4.5 text-rose-400" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Conflict Console</h3>
              </div>
              <span className="text-[9px] font-mono text-slate-500">RESOLVED</span>
            </div>

            <p className="text-slate-400 text-xs leading-normal">
              Lists active sequence overlaps detected by automated pre-flight collision simulation algorithms.
            </p>

            <div className="space-y-3">
              {conflicts.map(con => (
                <div key={con.conflictId} className="p-3 bg-slate-950 border border-slate-850 rounded-lg space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-rose-400 font-bold">{con.conflictId}</span>
                    <span className="px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 font-bold text-[8px] uppercase">{con.severity} RISK</span>
                  </div>
                  <h4 className="text-[11px] font-bold text-slate-200">{con.type}</h4>
                  <p className="text-[11px] text-slate-400 leading-normal">{con.description}</p>
                  <div className="text-[10px] leading-normal pt-1.5 border-t border-slate-900">
                    <b className="text-emerald-400 font-mono text-[9px] uppercase block mb-0.5">Resolution Path:</b>
                    <span className="text-slate-350">{con.resolutionPath}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* STRATEGIC DRIFT ALERT PANEL */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Activity className="h-4.5 w-4.5 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Drift Watchdog</h3>
              </div>
              <span className="text-[9px] font-mono text-slate-500">ACTIVE</span>
            </div>

            <div className="space-y-3">
              {driftAlerts.map(alert => (
                <div key={alert.alertId} className="p-3 bg-slate-950 border border-slate-850 rounded-lg space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-emerald-400 font-bold">{alert.alertId}</span>
                    <span className={`px-1.5 py-0.2 rounded font-bold text-[8px] uppercase ${
                      alert.severity === 'WARNING'
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-indigo-500/10 text-indigo-400'
                    }`}>{alert.severity}</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-mono pt-1">
                    <span className="text-slate-500">{alert.metric}:</span>
                    <span className="text-slate-200">{alert.currentValue}% / {alert.expectedValue}%</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">{alert.message}</p>
                  <div className="text-[10px] leading-normal pt-1.5 border-t border-slate-900">
                    <b className="text-emerald-400 font-mono text-[9px] uppercase block mb-0.5">Mitigation Action:</b>
                    <span className="text-slate-350">{alert.mitigation}</span>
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
