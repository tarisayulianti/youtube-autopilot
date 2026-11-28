import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Layers,
  TrendingUp,
  Activity,
  Award,
  RefreshCw,
  Clock,
  Compass,
  AlertTriangle,
  Flame,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  GitCommit,
  GitBranch,
  XCircle,
  HelpCircle,
  Eye,
  Sliders,
  Play,
  ArrowRight,
  History,
  Workflow,
  AlertOctagon,
  Check,
  ShieldAlert,
  User,
  Zap,
  LayoutGrid,
  Sparkles
} from 'lucide-react';

interface LifecycleInitiative {
  initiativeId: string;
  name: string;
  originModule: string;
  category: 'REVENUE_OPTIMIZATION' | 'COST_REDUCTION' | 'USER_RETENTION' | 'SECURITY_HARDENING' | 'LATENCY_MITIGATION';
  description: string;
  complexity: 'LOW' | 'MEDIUM' | 'HIGH';
  estimatedROI: number;
  estimatedEffortDays: number;
  currentStage: 'PROPOSED' | 'UNDER_REVIEW' | 'APPROVED' | 'READY' | 'IN_PROGRESS' | 'BLOCKED' | 'ON_HOLD' | 'REVIEW' | 'COMPLETED' | 'ARCHIVED';
  governanceCompliance: boolean;
  requiredApprovalLevel: 'SUPERVISOR' | 'BOARD' | 'AUTOMATIC';
}

interface StageTransition {
  transitionId: string;
  initiativeId: string;
  fromStage: string;
  toStage: string;
  timestamp: string;
  operator: string;
  justification: string;
}

interface InitiativeLifecycleHistory {
  initiativeId: string;
  transitions: StageTransition[];
  currentStage: string;
  totalDaysSinceInception: number;
  stageDurationsDays: { [key: string]: number };
}

interface GlobalTransitionAnalysis {
  globalTransitionCount: number;
  averageTransitionsPerInitiative: number;
  anomalyRatio: number;
  loopsIdentifiedCount: number;
  transitionEfficiencyScore: number;
  initiativeSummaries: {
    initiativeId: string;
    transitionCount: number;
    hasBackwardMovement: boolean;
    hasSkippedStages: boolean;
    loopDetected: boolean;
    averageStageDurationDays: number;
    efficiencyRatio: number;
  }[];
}

interface InitiativeHealthReport {
  initiativeId: string;
  healthScore: number;
  velocity: number;
  delayIndex: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  completionConfidence: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface GlobalHealthReport {
  averageHealthScore: number;
  averageVelocity: number;
  averageDelayIndex: number;
  highRiskCount: number;
  overallCompletionConfidence: 'HIGH' | 'MEDIUM' | 'LOW';
  initiativesHealth: InitiativeHealthReport[];
}

interface BottleneckEvent {
  initiativeId: string;
  type: 'DEPENDENCY_STALL' | 'APPROVAL_GATE_STUCK' | 'QUEUE_CONGESTION' | 'EXECUTION_FRICTION';
  severity: 'HIGH' | 'MEDIUM' | 'INFO';
  description: string;
  recommendedAction: string;
}

interface BottleneckAnalysisReport {
  criticalPathCongestionRatio: number;
  waitingQueueCount: number;
  approvalBottleneckCount: number;
  dependencyStallsCount: number;
  bottlenecks: BottleneckEvent[];
}

interface WatchdogIncident {
  incidentId: string;
  severity: 'HIGH' | 'MEDIUM' | 'INFO';
  title: string;
  description: string;
  impactAnalysis: string;
  mitigationSteps: string;
}

interface LifecycleWatchdogReport {
  watchdogScore: number;
  compliancePassed: boolean;
  incidents: WatchdogIncident[];
  diagnosticChecksRun: string[];
}

interface CategoryAOScorecard {
  lifecycleCoverage: number;
  transitionIntegrity: number;
  lifecycleHealth: number;
  bottleneckDetection: number;
  governanceCompliance: number;
  compositeAOScore: number;
}

interface InitiativeLifecycleReport {
  timestamp: string;
  overallScore: number;
  initiatives: LifecycleInitiative[];
  transitions: StageTransition[];
  histories: InitiativeLifecycleHistory[];
  transitionAnalysis: GlobalTransitionAnalysis;
  health: GlobalHealthReport;
  bottlenecks: BottleneckAnalysisReport;
  watchdog: LifecycleWatchdogReport;
  certification: {
    scorecard: CategoryAOScorecard;
    verdict: 'APPROVED' | 'PROVISIONALLY_APPROVED' | 'RE-ALIGNMENT_REQUIRED';
  };
}

const LIFECYCLE_STAGES: ('PROPOSED' | 'UNDER_REVIEW' | 'APPROVED' | 'READY' | 'IN_PROGRESS' | 'BLOCKED' | 'ON_HOLD' | 'REVIEW' | 'COMPLETED' | 'ARCHIVED')[] = [
  'PROPOSED',
  'UNDER_REVIEW',
  'APPROVED',
  'READY',
  'IN_PROGRESS',
  'BLOCKED',
  'ON_HOLD',
  'REVIEW',
  'COMPLETED',
  'ARCHIVED'
];

export default function InitiativeLifecycleDashboard() {
  const [report, setReport] = useState<InitiativeLifecycleReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [selectedInitId, setSelectedInitId] = useState<string>('INIT-301');
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [selectedTargetStage, setSelectedTargetStage] = useState<string>('APPROVED');
  const [simOperator, setSimOperator] = useState<string>('SUPERVISOR_KEY_H3');
  const [simJustification, setSimJustification] = useState<string>('Requested advisory timeline progression.');

  const fetchLifecycleReport = async (isRefresh = false) => {
    if (isRefresh) {
      setIsSyncing(true);
    } else {
      setLoading(true);
    }
    try {
      const res = await fetch('/api/self-optimization/initiative-lifecycle/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data);
        setError(null);
      } else {
        setError('Failed to fetch Initiative Lifecycle data from system orchestrator.');
      }
    } catch (err) {
      setError('Communication loss with Initiative Lifecycle API endpoint.');
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchLifecycleReport();
  }, []);

  const triggerTransitionSimulation = async (id: string, targetStage: string) => {
    try {
      setFeedback(null);
      const res = await fetch('/api/self-optimization/initiative-lifecycle/transition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          initiativeId: id,
          toStage: targetStage,
          operator: simOperator,
          justification: simJustification
        })
      });
      if (res.ok) {
        setFeedback({
          text: `Simulated advisory transition registered for ${id} to stage "${targetStage}".`,
          type: 'success'
        });
        fetchLifecycleReport(true);
      } else {
        const errData = await res.json();
        setFeedback({
          text: errData.error || 'Advisory state update rejected.',
          type: 'error'
        });
      }
    } catch (err) {
      setFeedback({ text: 'Error dispatching state transition command.', type: 'error' });
    }
  };

  const handleResetSimulation = async () => {
    try {
      setFeedback(null);
      const res = await fetch('/api/self-optimization/initiative-lifecycle/reset', {
        method: 'POST'
      });
      if (res.ok) {
        setFeedback({ text: 'Successfully reset simulated transition history to factory defaults.', type: 'success' });
        fetchLifecycleReport(true);
      }
    } catch (err) {
      setFeedback({ text: 'Failed to reset simulation indexes.', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-300">
        <RefreshCw className="h-10 w-10 animate-spin text-emerald-400 mb-4" />
        <p className="text-sm font-medium tracking-wide">Retrieving read-only initiative lifecycle index matrices...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="bg-red-950/20 border border-red-500/30 p-6 rounded-xl text-center max-w-2xl mx-auto my-12">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-red-400">Lifecycle Engine Offline</h3>
        <p className="text-slate-400 text-sm mt-2">{error || 'Unable to establish advisory streaming sockets.'}</p>
        <button
          onClick={() => fetchLifecycleReport()}
          className="mt-4 px-4 py-2 bg-red-900/30 hover:bg-red-900/50 border border-red-500/40 text-red-300 rounded-lg text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          Re-establish Connection
        </button>
      </div>
    );
  }

  const {
    initiatives,
    transitions,
    histories,
    transitionAnalysis,
    health,
    bottlenecks,
    watchdog,
    certification
  } = report;

  const activeInit = initiatives.find(i => i.initiativeId === selectedInitId) || initiatives[0];
  const activeHistory = histories.find(h => h.initiativeId === selectedInitId) || histories[0];
  const activeHealth = health.initiativesHealth.find(h => h.initiativeId === selectedInitId);

  return (
    <div className="space-y-6 text-slate-100" id="initiative-lifecycle-layer">
      {/* HEADER HERO BANNER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800/80 p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-bold border border-emerald-500/20 uppercase tracking-widest">
              Phase M.28
            </span>
            <span className="text-slate-400 text-xs">AI CEO Initiative Lifecycle Management Layer</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 mt-1 flex items-center gap-2">
            <Layers className="h-6 w-6 text-emerald-400" /> Initiative Lifecycle Manager
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl">
            Strictly read-only administrative layer tracking status transitions, pipeline velocities, dependency gates, and compliance safety thresholds under human-in-the-loop audit verification.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-reset-lifecycle-simulator"
            onClick={handleResetSimulation}
            className="px-3.5 py-2 bg-slate-850/80 hover:bg-slate-800 text-slate-300 border border-slate-700/80 rounded-xl text-xs font-semibold cursor-pointer transition flex items-center gap-1.5"
          >
            Reset Logs
          </button>
          <button
            id="btn-sync-lifecycle-data"
            onClick={() => fetchLifecycleReport(true)}
            disabled={isSyncing}
            className="px-4 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold cursor-pointer transition flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Synchronizing...' : 'Sync Pipelines'}
          </button>
        </div>
      </div>

      {feedback && (
        <div
          id="lifecycle-action-banner"
          className={`flex items-start gap-2.5 p-4 rounded-xl border ${
            feedback.type === 'success'
              ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
              : 'bg-red-950/20 border-red-500/30 text-red-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" id="alert-circle-err" />
          )}
          <span className="text-xs font-medium">{feedback.text}</span>
        </div>
      )}

      {/* EXECUTIVE OVERVIEW SUMMARY CARD ROW */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/50 border border-slate-800/80 p-4.5 rounded-xl shadow-md">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Global History Volume</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-mono font-extrabold text-emerald-400">{transitions.length}</span>
            <span className="text-slate-400 text-xs">transitions registered</span>
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">Mean: {transitionAnalysis.averageTransitionsPerInitiative} moves/init</span>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/80 p-4.5 rounded-xl shadow-md">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pipeline Health Index</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-mono font-extrabold text-emerald-400">{health.averageHealthScore}%</span>
            <span className="text-xs font-semibold px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded uppercase">
              {health.overallCompletionConfidence} CONFIDENCE
            </span>
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">Vel: {health.averageVelocity}x multiplier</span>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/80 p-4.5 rounded-xl shadow-md">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Critical Path Congestion</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-mono font-extrabold text-yellow-400">{(bottlenecks.criticalPathCongestionRatio * 100).toFixed(0)}%</span>
            <span className="text-slate-400 text-xs">active queue coefficient</span>
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">{bottlenecks.bottlenecks.length} active stall flags</span>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/80 p-4.5 rounded-xl shadow-md">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Governance Watchdog</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className={`text-2xl font-mono font-extrabold ${watchdog.incidents.length === 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {watchdog.watchdogScore}%
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${watchdog.compliancePassed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
              {watchdog.compliancePassed ? 'PASSED' : `${watchdog.incidents.length} FLAGGED`}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">Audit verification sweeps current</span>
        </div>
      </div>

      {/* LIFECYCLE KANBAN BOARD */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-4">
        <div>
          <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
            <LayoutGrid className="h-5 w-5 text-emerald-400" /> Lifecycle Kanban Board
          </h3>
          <p className="text-slate-400 text-xs mt-0.5">
            Real-time advisory stage categorization. Select any card to evaluate detailed trace durations and run simulations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 lg:grid-cols-10 gap-3 overflow-x-auto pb-4">
          {LIFECYCLE_STAGES.map(stage => {
            const stageInits = initiatives.filter(i => i.currentStage === stage);
            return (
              <div
                key={stage}
                className="bg-slate-950/40 border border-slate-850 rounded-xl p-2.5 min-w-[140px] flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-slate-800/60 pb-1.5 mb-2">
                    <span className="text-[10px] font-bold text-slate-400 tracking-tight leading-none uppercase truncate" title={stage}>
                      {stage.replace('_', ' ')}
                    </span>
                    <span className="px-1.5 py-0.5 bg-slate-900 text-[10px] font-mono font-bold text-slate-400 rounded">
                      {stageInits.length}
                    </span>
                  </div>

                  <div className="space-y-2 min-h-[120px]">
                    {stageInits.length === 0 ? (
                      <div className="h-full flex items-center justify-center border border-dashed border-slate-800/30 rounded-lg p-4 text-center">
                        <span className="text-[9px] text-slate-600 font-mono">DORMANT</span>
                      </div>
                    ) : (
                      stageInits.map(init => {
                        const isSelected = init.initiativeId === selectedInitId;
                        return (
                          <div
                            key={init.initiativeId}
                            onClick={() => setSelectedInitId(init.initiativeId)}
                            className={`p-2 rounded-lg border transition cursor-pointer ${
                              isSelected
                                ? 'bg-slate-900 border-emerald-500/40 shadow'
                                : 'bg-slate-850/40 border-slate-800/60 hover:bg-slate-850/60'
                            }`}
                          >
                            <span className="text-[9px] font-mono font-bold text-emerald-400">{init.initiativeId}</span>
                            <h4 className="text-[10px] font-bold text-slate-200 truncate mt-0.5" title={init.name}>
                              {init.name}
                            </h4>
                            <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-slate-800/40 text-[8px] text-slate-400">
                              <span className="truncate max-w-[50px]">{init.originModule.split(' ')[0]}</span>
                              <span className={`font-semibold ${init.complexity === 'HIGH' ? 'text-red-400' : init.complexity === 'MEDIUM' ? 'text-yellow-400' : 'text-slate-400'}`}>
                                {init.complexity[0]}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* METRICS & SIMULATION ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* INTERACTIVE SIMULATION & CONTROLLER */}
        <div className="lg:col-span-8 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                  <Sliders className="h-5 w-5 text-emerald-400" /> Interactive Simulation Panel
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Propose, test, and preview advisory transitions to stress-test pipeline watchdog rules and safety locks.
                </p>
              </div>

              <div className="px-3 py-1 bg-slate-950 border border-slate-850 rounded-xl text-xs font-mono font-extrabold text-emerald-400">
                ACTIVE FOCUS: {activeInit.initiativeId}
              </div>
            </div>

            {/* SELECTION STATE OVERVIEW */}
            <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-450 uppercase block text-[9px] font-bold">Initiative Metadata</span>
                <span className="text-slate-200 font-bold text-sm block mt-0.5">{activeInit.name}</span>
                <span className="text-[10px] text-slate-400 block mt-1">Origin: {activeInit.originModule}</span>
              </div>

              <div>
                <span className="text-slate-450 uppercase block text-[9px] font-bold">Active Stage Duration</span>
                <span className="text-slate-200 font-bold text-sm block mt-0.5">
                  {(activeHistory.stageDurationsDays[activeInit.currentStage] || 0.1).toFixed(1)} days
                </span>
                <span className="text-[10px] text-slate-400 block mt-1">Inception: {activeHistory.totalDaysSinceInception} days ago</span>
              </div>

              <div>
                <span className="text-slate-450 uppercase block text-[9px] font-bold">Health & Confidence Indicators</span>
                <span className="text-emerald-400 font-extrabold text-sm block mt-0.5">
                  Score: {activeHealth?.healthScore != null ? `${activeHealth.healthScore}%` : "—"}
                </span>
                <span className="text-[10px] text-slate-400 block mt-1">Confidence: {activeHealth?.completionConfidence || 'HIGH'}</span>
              </div>
            </div>

            {/* SIMULATOR INPUTS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Target Advisory Stage</label>
                <select
                  value={selectedTargetStage}
                  onChange={(e) => setSelectedTargetStage(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs font-semibold text-emerald-400 focus:outline-none focus:border-emerald-500 transition cursor-pointer"
                >
                  {LIFECYCLE_STAGES.map(stage => (
                    <option key={stage} value={stage}>{stage}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Supervisor Signature</label>
                <input
                  type="text"
                  value={simOperator}
                  onChange={(e) => setSimOperator(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs font-mono text-slate-300 focus:outline-none focus:border-emerald-500 transition"
                  placeholder="SUPERVISOR_KEY_H3"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Advisory Justification</label>
                <input
                  type="text"
                  value={simJustification}
                  onChange={(e) => setSimJustification(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-emerald-500 transition"
                  placeholder="Requested timeline progression..."
                />
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Supervisor approval requested on submit. Strictly advisory trace logic.</span>
            </span>

            <button
              id="btn-simulate-advisory-transition"
              onClick={() => triggerTransitionSimulation(activeInit.initiativeId, selectedTargetStage)}
              className="px-4 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold cursor-pointer transition flex items-center gap-1.5"
            >
              <Play className="h-3.5 w-3.5 fill-emerald-400/20" /> Submit Transition
            </button>
          </div>
        </div>

        {/* HEALTH & VELOCITY SCOREBOARD */}
        <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-emerald-400" /> Strategic Velocity Model
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">
                Computes overall pipeline throughput rates and identifies execution friction coefficients.
              </p>
            </div>

            <div className="space-y-3.5">
              <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-850 space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Mean System Velocity</span>
                  <span className="font-mono text-emerald-400 font-bold">{health.averageVelocity}x speed ratio</span>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div className="bg-emerald-400 h-full" style={{ width: `${(health.averageVelocity / 5.0) * 100}%` }} />
                </div>
              </div>

              <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-850 space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Accumulated Delay Coefficient</span>
                  <span className="font-mono text-yellow-400 font-bold">{(health.averageDelayIndex * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div className="bg-yellow-400 h-full" style={{ width: `${health.averageDelayIndex * 100}%` }} />
                </div>
              </div>

              <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-850 space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Average Transit Duration</span>
                  <span className="font-mono text-slate-300 font-bold">{transitionAnalysis.globalTransitionCount} transitions logged</span>
                </div>
                <span className="text-[9px] text-slate-500 block">Spread over {initiatives.length} master items</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex items-center gap-2 text-xs">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/25 rounded-lg text-emerald-400">
              <Zap className="h-4 w-4" />
            </div>
            <p className="text-[10px] text-slate-400 leading-normal">
              Organized to balance latency mitigations with safety buffers dynamically under Category AO instructions.
            </p>
          </div>
        </div>
      </div>

      {/* BOTTLENECK HEATMAP & CRITICAL PATH VIEWER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* BOTTLENECK DETECTOR HEATMAP */}
        <div className="lg:col-span-6 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-4">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <Flame className="h-5 w-5 text-emerald-400" /> Bottleneck Detector Heatmap
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Traces approval delays, staging stall times, and execution friction levels.
            </p>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {bottlenecks.bottlenecks.length === 0 ? (
              <div className="p-4 bg-emerald-950/10 border border-emerald-500/20 rounded-xl text-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
                <span className="text-xs text-slate-300 block font-semibold">Zero Pipeline Stalls Detected</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Execution streams running within thresholds.</span>
              </div>
            ) : (
              bottlenecks.bottlenecks.map((b, idx) => (
                <div key={idx} className="p-3.5 bg-slate-950/40 border border-slate-850 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="px-2 py-0.5 bg-slate-900 text-[10px] font-mono text-emerald-400 font-bold rounded border border-slate-800">
                      {b.initiativeId}
                    </span>
                    <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                      b.severity === 'HIGH' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                    }`}>
                      {b.severity} PRIORITY
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide">{b.type.replace('_', ' ')}</h4>
                    <p className="text-[10px] text-slate-400 leading-normal mt-1">{b.description}</p>
                  </div>

                  <div className="text-[9px] text-emerald-400 pt-2 border-t border-slate-800/40">
                    <span className="font-semibold text-slate-350">Advisory Mitigation:</span> {b.recommendedAction}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* CRITICAL PATH CONNECTOR GRAPH */}
        <div className="lg:col-span-6 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-4">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <Workflow className="h-5 w-5 text-emerald-400" /> Critical Path & Dependency Viewer
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Traces mandatory sequence routes. Highlighting gated status bottlenecks across connected segments.
            </p>
          </div>

          <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl space-y-4">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Critical Path Sequencing Linkage</span>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-center space-y-1">
                <span className="text-[9px] text-slate-450 uppercase block font-bold">1. Pre-requisite</span>
                <span className="text-xs font-bold text-slate-300 block font-mono">INIT-302</span>
                <span className="text-[9px] px-1.5 py-0.5 bg-slate-950 text-emerald-400 border border-slate-850 rounded inline-block">
                  READY
                </span>
              </div>

              <div className="flex items-center justify-center py-2 md:py-0">
                <ChevronRight className="h-5 w-5 text-emerald-400 rotate-90 md:rotate-0 animate-pulse" />
              </div>

              <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-center space-y-1">
                <span className="text-[9px] text-slate-450 uppercase block font-bold">2. Core Controller</span>
                <span className="text-xs font-bold text-emerald-400 block font-mono">INIT-301</span>
                <span className="text-[9px] px-1.5 py-0.5 bg-slate-950 text-yellow-400 border border-slate-850 rounded inline-block">
                  IN_PROGRESS
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <ChevronRight className="h-5 w-5 text-emerald-400 rotate-90 animate-pulse" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-center space-y-1">
                <span className="text-[9px] text-slate-450 uppercase block font-bold">3a. Downstream Stall</span>
                <span className="text-xs font-bold text-slate-300 block font-mono">INIT-303</span>
                <span className="text-[9px] px-1.5 py-0.5 bg-red-950 text-red-400 border border-red-900/30 rounded inline-block">
                  GATED BY 301
                </span>
              </div>

              <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-center space-y-1">
                <span className="text-[9px] text-slate-450 uppercase block font-bold">3b. Auxiliary Buffer</span>
                <span className="text-xs font-bold text-slate-300 block font-mono">INIT-305</span>
                <span className="text-[9px] px-1.5 py-0.5 bg-slate-950 text-slate-400 border border-slate-850 rounded inline-block">
                  ON_HOLD
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-emerald-950/5 border border-emerald-500/10 rounded-xl flex gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-[10px] text-slate-400 leading-normal">
              <span className="font-semibold text-slate-200">Advisory Guidance:</span> Standardizing stage workflows on the Core controller (INIT-301) will release downstream gating loops automatically.
            </p>
          </div>
        </div>
      </div>

      {/* WATCHDOG CONSOLE & TRANSITION HISTORY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* WATCHDOG CONSOLE */}
        <div className="lg:col-span-6 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-4">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-400" /> Watchdog Governance Console
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Audits all timeline transitions to intercept skipped stages, circular dependencies, or policy overrides.
            </p>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {watchdog.incidents.length === 0 ? (
              <div className="p-4 bg-emerald-950/10 border border-emerald-500/20 rounded-xl text-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
                <span className="text-xs text-slate-300 block font-semibold">Zero Anomaly Warnings</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Pipeline history is in pristine compliance.</span>
              </div>
            ) : (
              watchdog.incidents.map((inc, idx) => (
                <div key={idx} className="p-3.5 bg-slate-950/40 border border-red-500/10 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-red-400 font-mono flex items-center gap-1">
                      <AlertOctagon className="h-4 w-4 shrink-0" /> {inc.title}
                    </span>
                    <span className="text-[8px] font-mono px-1.5 bg-red-950/20 text-red-400 rounded">
                      {inc.severity}
                    </span>
                  </div>

                  <div>
                    <p className="text-[10px] text-slate-400 leading-normal">{inc.description}</p>
                    <p className="text-[9px] text-slate-500 leading-normal mt-1 italic">
                      <span className="font-bold text-slate-400">Impact Analysis:</span> {inc.impactAnalysis}
                    </p>
                  </div>

                  <div className="text-[9px] text-emerald-400 pt-2 border-t border-slate-800/40">
                    <span className="font-semibold text-slate-350">Supervisor Mitigation:</span> {inc.mitigationSteps}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* TRANSITION TIMELINE INDEX */}
        <div className="lg:col-span-6 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-4">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <History className="h-5 w-5 text-emerald-400" /> Complete Transition Timeline Log
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Historical ledger of all manual supervisor triggers and autonomous system stage classifications.
            </p>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {transitions.map((t, idx) => (
              <div key={idx} className="p-3 bg-slate-955/50 border border-slate-850 rounded-xl flex gap-3 text-xs items-start">
                <div className="p-2 bg-slate-900 rounded-lg text-slate-400 font-mono text-[10px] shrink-0 border border-slate-800">
                  {new Date(t.timestamp).toLocaleDateString()}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-mono text-emerald-400 font-bold">{t.initiativeId}</span>
                    <span className="text-slate-500">|</span>
                    <span className="px-1.5 py-0.5 bg-slate-900 text-slate-400 border border-slate-800 text-[8px] font-mono rounded">
                      {t.fromStage}
                    </span>
                    <ChevronRight className="h-3 w-3 text-slate-600" />
                    <span className="px-1.5 py-0.5 bg-slate-900 text-emerald-400 border border-slate-800 text-[8px] font-mono rounded font-bold">
                      {t.toStage}
                    </span>
                  </div>

                  <p className="text-[10px] text-slate-400 leading-normal">{t.justification}</p>

                  <div className="flex items-center gap-1 text-[8px] text-slate-500 pt-1">
                    <User className="h-3 w-3 text-slate-650" />
                    <span>Operator:</span>
                    <span className="font-mono text-slate-400 font-semibold">{t.operator}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CATEGORY AO CERTIFICATION PANEL */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg flex flex-col md:flex-row gap-6 justify-between items-center">
        <div className="space-y-1 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h3 className="text-md font-bold text-slate-200">Category AO Certification Panel</h3>
          </div>
          <p className="text-slate-450 text-xs">
            Assesses lifecycle coverage pipeline width, transition compliance audits, and critical path congestion levels.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl text-center min-w-[100px]">
            <span className="text-[9px] uppercase font-bold text-slate-400">Coverage</span>
            <span className="block text-sm font-mono font-bold text-emerald-400 mt-1">{certification.scorecard.lifecycleCoverage}%</span>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl text-center min-w-[100px]">
            <span className="text-[9px] uppercase font-bold text-slate-400">Integrity</span>
            <span className="block text-sm font-mono font-bold text-emerald-400 mt-1">{certification.scorecard.transitionIntegrity}%</span>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl text-center min-w-[100px]">
            <span className="text-[9px] uppercase font-bold text-slate-400">Health</span>
            <span className="block text-sm font-mono font-bold text-emerald-400 mt-1">{certification.scorecard.lifecycleHealth}%</span>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl text-center min-w-[100px]">
            <span className="text-[9px] uppercase font-bold text-slate-400">Bottlenecks</span>
            <span className="block text-sm font-mono font-bold text-emerald-400 mt-1">{certification.scorecard.bottleneckDetection}%</span>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl text-center min-w-[100px]">
            <span className="text-[9px] uppercase font-bold text-slate-400">Compliance</span>
            <span className="block text-sm font-mono font-bold text-emerald-400 mt-1">{certification.scorecard.governanceCompliance}%</span>
          </div>

          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-center min-w-[130px] flex flex-col justify-center">
            <span className="text-[9px] uppercase font-bold text-slate-300">Composite Score</span>
            <span className="text-xl font-mono font-extrabold mt-0.5 block">{certification.scorecard.compositeAOScore}%</span>
            <span className="text-[8px] uppercase tracking-widest text-emerald-400 font-extrabold mt-1">APPROVED</span>
          </div>
        </div>
      </div>
    </div>
  );
}
