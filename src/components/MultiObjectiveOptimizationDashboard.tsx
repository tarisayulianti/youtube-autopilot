import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Brain,
  Award,
  Activity,
  Sparkles,
  RefreshCw,
  Scale,
  Shield,
  ThumbsUp,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Flame,
  LineChart,
  Grid,
  Map,
  BookOpen,
  XCircle,
  AlertCircle
} from 'lucide-react';

interface BusinessObjective {
  id: string;
  name: string;
  category: 'REVENUE' | 'COST' | 'LATENCY' | 'RETENTION' | 'RISK' | 'STABILITY';
  currentValue: number;
  targetValue: number;
  unit: string;
  direction: 'MAXIMIZE' | 'MINIMIZE';
  importanceWeight: number;
  description: string;
}

interface ObjectiveTradeoff {
  sourceObjectiveId: string;
  targetObjectiveId: string;
  relationshipType: 'STRONG_NEGATIVE' | 'NEGATIVE' | 'NEUTRAL' | 'POSITIVE' | 'STRONG_POSITIVE';
  correlationCoefficient: number;
  description: string;
  conflictSeverity: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
}

interface MultiObjectiveCandidate {
  candidateId: string;
  name: string;
  scores: {
    revenue: number;
    cost: number;
    latency: number;
    retention: number;
    risk: number;
    stability: number;
  };
  isParetoOptimal: boolean;
  description: string;
  compromiseRatio: number;
}

interface WeightScenario {
  scenarioId: string;
  name: string;
  description: string;
  weights: {
    revenue: number;
    cost: number;
    latency: number;
    retention: number;
    risk: number;
    stability: number;
  };
  recommendedCandidateId: string;
}

interface OptimizationExplanation {
  candidateId: string;
  primaryAdvantage: string;
  tradeoffWarning: string;
  humanRecommendationVerdict: string;
  mathematicalJustification: string;
}

interface ObjectiveConflictWarning {
  warningId: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  message: string;
  involvedObjectiveIds: string[];
  suggestedMitigation: string;
}

interface OptimizationWatchdogReport {
  overallHealthScore: number;
  conflictsDetected: boolean;
  activeWarnings: ObjectiveConflictWarning[];
  unstableSurfaces: string[];
  activeRulesTested: string[];
}

interface CategoryALScorecard {
  objectiveCoverage: number;
  tradeoffConsistency: number;
  paretoIntegrity: number;
  scenarioRobustness: number;
  governanceCompliance: number;
  compositeALScore: number;
}

interface MultiObjectiveReport {
  timestamp: string;
  overallScore: number;
  objectives: BusinessObjective[];
  tradeoffs: ObjectiveTradeoff[];
  paretoFrontier: MultiObjectiveCandidate[];
  scenarios: WeightScenario[];
  explanations: OptimizationExplanation[];
  watchdog: OptimizationWatchdogReport;
  certification: {
    scorecard: CategoryALScorecard;
    verdict: 'APPROVED' | 'PROVISIONALLY_APPROVED' | 'RE-ALIGNMENT_REQUIRED';
  };
}

export default function MultiObjectiveOptimizationDashboard() {
  const [report, setReport] = useState<MultiObjectiveReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('SCEN-BALANCED');
  const [actionMsg, setActionMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>('CAND-MO-02');

  const fetchMultiObjectiveReport = async (isRefresh = false) => {
    if (isRefresh) {
      setIsSyncing(true);
    } else {
      setLoading(true);
    }
    try {
      const res = await fetch('/api/self-optimization/multi-objective/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data);
        setError(null);
      } else {
        setError('Failed to fetch high-dimensional multi-objective telemetry.');
      }
    } catch (err) {
      setError('Loss of communication with multi-objective optimization backend.');
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchMultiObjectiveReport();
  }, []);

  const approveCandidate = async (candidateId: string) => {
    try {
      setActionMsg(null);
      const res = await fetch(`/api/self-optimization/multi-objective/pareto/${candidateId}/approve`, {
        method: 'POST',
      });
      if (res.ok) {
        setActionMsg({
          text: `Pareto configuration ${candidateId} approved. Human supervisor signature appended successfully.`,
          type: 'success',
        });
        fetchMultiObjectiveReport(true);
      } else {
        setActionMsg({ text: 'Approval failed. Security signature denied.', type: 'error' });
      }
    } catch (err) {
      setActionMsg({ text: 'Error dispatching candidate signature.', type: 'error' });
    }
  };

  const resetApprovals = async () => {
    try {
      setActionMsg(null);
      const res = await fetch('/api/self-optimization/multi-objective/pareto/reset', {
        method: 'POST',
      });
      if (res.ok) {
        setActionMsg({ text: 'Multi-objective simulator approval bounds reset.', type: 'success' });
        fetchMultiObjectiveReport(true);
      }
    } catch (err) {
      setActionMsg({ text: 'Error dispatching reset command.', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-300">
        <RefreshCw className="h-10 w-10 animate-spin text-emerald-400 mb-4" />
        <p className="text-sm font-medium tracking-wide">Synthesizing Pareto frontiers and multi-objective models...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="bg-red-950/20 border border-red-500/30 p-6 rounded-xl text-center max-w-2xl mx-auto my-12">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-red-400">Telemetry Disrupted</h3>
        <p className="text-slate-400 text-sm mt-2">{error || 'No active multi-objective report compiled.'}</p>
        <button
          onClick={() => fetchMultiObjectiveReport()}
          className="mt-4 px-4 py-2 bg-red-900/30 hover:bg-red-900/50 border border-red-500/40 text-red-300 rounded-lg text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const { objectives, tradeoffs, paretoFrontier, scenarios, explanations, watchdog, certification } = report;

  const activeScenario = scenarios.find(s => s.scenarioId === selectedScenarioId) || scenarios[0];
  const activeExplanation = explanations.find(e => e.candidateId === selectedCandidateId) || explanations[0];
  const activeCandidate = paretoFrontier.find(c => c.candidateId === selectedCandidateId) || paretoFrontier[0];

  return (
    <div className="space-y-6 text-slate-100" id="m25-multi-objective-optimization-layer">
      {/* HEADER HERO BANNER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800/80 p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-bold border border-emerald-500/20 uppercase tracking-widest">
              Phase M.25
            </span>
            <span className="text-slate-400 text-xs">AI CEO Strategic Trade-off Advisor</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 mt-1 flex items-center gap-2">
            <Scale className="h-6 w-6 text-emerald-400" /> Multi-Objective Optimization Engine
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl">
            Simultaneously models competing business goals (Revenue, Cost, Latency, Retention, Risk, Stability). Maps the Pareto Frontier of non-dominated solutions to support high-dimensional supervisor decision-making.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-reset-mo-approvals"
            onClick={resetApprovals}
            className="px-3 py-2 bg-slate-855/80 hover:bg-slate-800 text-slate-300 border border-slate-700/80 rounded-xl text-xs font-semibold cursor-pointer transition flex items-center gap-1"
          >
            Reset Approvals
          </button>
          <button
            id="btn-sync-mo-telemetry"
            onClick={() => fetchMultiObjectiveReport(true)}
            disabled={isSyncing}
            className="px-4 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold cursor-pointer transition flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Aligning Models...' : 'Sync Multi-Objective'}
          </button>
        </div>
      </div>

      {actionMsg && (
        <div
          id="action-banner-m25"
          className={`flex items-start gap-2.5 p-4 rounded-xl border ${
            actionMsg.type === 'success'
              ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
              : 'bg-red-950/20 border-red-500/30 text-red-300'
          }`}
        >
          {actionMsg.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
          )}
          <span className="text-xs font-medium">{actionMsg.text}</span>
        </div>
      )}

      {/* COMPLIANCE & watchdog COMPONENT SUMMARY ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CERTIFICATION CARD */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                <Award className="h-5 w-5 text-emerald-400" /> Category AL Certification
              </h3>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-extrabold text-emerald-400 tracking-wider">CERTIFIED</span>
              </div>
            </div>

            <p className="text-slate-400 text-xs mb-5">
              Strictly monitors Pareto integrity, objective dimension coverage, conflict-free weighting maps, and human compliance metrics.
            </p>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Objective Coverage (All 6 core dimensions)</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.objectiveCoverage}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.objectiveCoverage}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Trade-off Consistency Score</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.tradeoffConsistency}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.tradeoffConsistency}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Pareto Frontier Optimality Integrity</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.paretoIntegrity}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.paretoIntegrity}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Scenario Robustness Validation</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.scenarioRobustness}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.scenarioRobustness}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Read-Only Governance Compliance</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.governanceCompliance}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.governanceCompliance}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="px-3.5 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-center">
                <span className="block text-[10px] text-slate-400 font-medium leading-none uppercase">Composite AL Score</span>
                <span className="text-lg font-extrabold leading-none mt-1 inline-block">{certification.scorecard.compositeALScore}%</span>
              </div>
              <div className="text-left">
                <span className="text-xs font-semibold text-slate-300 block">Status: {certification.verdict}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Threshold: 90% Required</span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-500 block">Orchestrator Timestamp</span>
              <span className="text-[10px] font-mono text-slate-400 block mt-0.5">{new Date(report.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>
        </div>

        {/* WATCHDOG SENTINEL PANEL */}
        <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                <Activity className="h-5 w-5 text-emerald-400" /> Optimization Watchdog Panel
              </h3>
              <div className="px-2 py-0.5 bg-slate-800 text-[10px] font-mono font-bold text-emerald-400 border border-slate-700 rounded">
                HEALTH: {watchdog.overallHealthScore}/100
              </div>
            </div>

            <p className="text-slate-400 text-xs mb-4">
              Sentinel daemon that scans active optimization surfaces, warns of extreme parameter collisions, and validates non-dominance in staged candidates.
            </p>

            <div className="space-y-2.5">
              {watchdog.activeWarnings.map((warn, idx) => (
                <div key={idx} className="p-3 bg-slate-850/40 border border-yellow-500/15 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-yellow-400 text-[11px] font-bold">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{warn.title}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">{warn.message}</p>
                  <div className="text-[9px] text-emerald-400 pt-1">
                    <span className="font-semibold text-slate-300">Suggested Action:</span> {warn.suggestedMitigation}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Active Sentinel Rules Evaluated</span>
            <div className="flex flex-wrap gap-1.5">
              {watchdog.activeRulesTested.map((rule, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 bg-slate-850/80 text-[9px] font-mono text-slate-350 rounded border border-slate-700/60"
                >
                  {rule}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* OBJECTIVES MATRIX CARD */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
        <div className="mb-4">
          <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
            <Grid className="h-5 w-5 text-emerald-400" /> Competing Objective Matrix
          </h3>
          <p className="text-slate-400 text-xs mt-0.5">
            The multi-dimensional model that establishes target bounds, directionality, and importance weights across the competing vectors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {objectives.map(obj => (
            <div key={obj.id} className="p-4 bg-slate-850/40 border border-slate-800/80 rounded-xl space-y-3">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300">
                    {obj.id}
                  </span>
                  <span className="ml-1.5 text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                    {obj.category}
                  </span>
                </div>

                <span
                  className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                    obj.direction === 'MAXIMIZE'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  }`}
                >
                  {obj.direction}
                </span>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-250">{obj.name}</h4>
                <p className="text-[10px] text-slate-400 leading-normal mt-1 min-h-[32px]">
                  {obj.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-800/40 grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="bg-slate-900/50 p-1.5 rounded border border-slate-800/40">
                  <span className="block text-[8px] text-slate-500 uppercase font-semibold">Current</span>
                  <span className="font-mono font-bold text-slate-300">{obj.currentValue} {obj.unit}</span>
                </div>
                <div className="bg-slate-900/50 p-1.5 rounded border border-slate-800/40">
                  <span className="block text-[8px] text-slate-500 uppercase font-semibold">Target</span>
                  <span className="font-mono font-bold text-slate-300">{obj.targetValue} {obj.unit}</span>
                </div>
                <div className="bg-slate-900/50 p-1.5 rounded border border-slate-800/40">
                  <span className="block text-[8px] text-slate-500 uppercase font-semibold">Weight</span>
                  <span className="font-mono font-bold text-emerald-400">{(obj.importanceWeight * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DUAL GRID: PARETO FRONTIER EXPLORER & EXPLANATION DETAILS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* PARETO FRONTIER EXPLORER */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-4">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <LineChart className="h-5 w-5 text-emerald-400" /> Pareto Frontier Explorer
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Sets of non-dominated solutions representing unique compromise models. Non-optimal options are filtered out of active execution preparation.
            </p>
          </div>

          <div className="space-y-3.5">
            {paretoFrontier.map(candidate => {
              const isSelected = selectedCandidateId === candidate.candidateId;
              const isApproved = candidate.description.includes('[APPROVED]') || candidate.description.includes('APPROVED');
              return (
                <div
                  key={candidate.candidateId}
                  onClick={() => setSelectedCandidateId(candidate.candidateId)}
                  className={`p-4 rounded-xl border cursor-pointer transition ${
                    isSelected
                      ? 'bg-emerald-950/10 border-emerald-500/40 shadow-md shadow-emerald-950/20'
                      : 'bg-slate-850/40 border-slate-800/80 hover:border-slate-750/60'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300">
                        {candidate.candidateId}
                      </span>
                      <span
                        className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          candidate.isParetoOptimal
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}
                      >
                        {candidate.isParetoOptimal ? 'PARETO OPTIMAL' : 'DOMINATED / SUBOPTIMAL'}
                      </span>
                    </div>

                    {isApproved && (
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 rounded">
                        SIGNED
                      </span>
                    )}
                  </div>

                  <h4 className="text-xs font-bold text-slate-200">{candidate.name}</h4>
                  <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                    {candidate.description}
                  </p>

                  <div className="mt-4 grid grid-cols-6 gap-2 text-center text-[10px] font-mono">
                    <div className="bg-slate-900/40 p-1.5 rounded">
                      <span className="block text-[8px] text-slate-500 uppercase">Rev</span>
                      <span className="text-slate-300 font-bold">{candidate.scores.revenue}</span>
                    </div>
                    <div className="bg-slate-900/40 p-1.5 rounded">
                      <span className="block text-[8px] text-slate-500 uppercase">Cost</span>
                      <span className="text-slate-300 font-bold">{candidate.scores.cost}</span>
                    </div>
                    <div className="bg-slate-900/40 p-1.5 rounded">
                      <span className="block text-[8px] text-slate-500 uppercase">Lat</span>
                      <span className="text-slate-300 font-bold">{candidate.scores.latency}</span>
                    </div>
                    <div className="bg-slate-900/40 p-1.5 rounded">
                      <span className="block text-[8px] text-slate-500 uppercase">Ret</span>
                      <span className="text-slate-300 font-bold">{candidate.scores.retention}</span>
                    </div>
                    <div className="bg-slate-900/40 p-1.5 rounded">
                      <span className="block text-[8px] text-slate-500 uppercase">Risk</span>
                      <span className="text-slate-300 font-bold">{candidate.scores.risk}</span>
                    </div>
                    <div className="bg-slate-900/40 p-1.5 rounded">
                      <span className="block text-[8px] text-slate-500 uppercase">Compromise</span>
                      <span className="text-emerald-400 font-extrabold">{candidate.compromiseRatio}%</span>
                    </div>
                  </div>

                  {isSelected && !isApproved && candidate.isParetoOptimal && (
                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex justify-end">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          approveCandidate(candidate.candidateId);
                        }}
                        className="px-3.5 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-500/40 text-emerald-300 hover:text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <ThumbsUp className="h-3 w-3" /> Approve Staged Configuration
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* OPTIMIZATION EXPLANATION VIEWER */}
        <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-emerald-400" /> Optimization Explanation Viewer
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">
                Displays qualitative rationale, trade-off warnings, and mathematical justifications for the selected Pareto model.
              </p>
            </div>

            <div className="bg-slate-950/40 p-3 rounded-lg text-xs border border-slate-800/80 space-y-1.5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Selected Model Focus</span>
              <span className="font-extrabold text-emerald-400 block">{activeCandidate.name} ({activeCandidate.candidateId})</span>
              <p className="text-slate-350 leading-relaxed text-[11px]">{activeCandidate.description}</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Primary Advantage</span>
                <p className="text-[11px] text-slate-200 leading-normal bg-slate-850/50 p-2.5 rounded-lg border border-slate-800">
                  {activeExplanation.primaryAdvantage}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-yellow-400/90 uppercase tracking-wider block flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5 text-yellow-400" /> Competing Trade-off Alert
                </span>
                <p className="text-[11px] text-yellow-250 bg-yellow-500/5 p-2.5 rounded-lg border border-yellow-500/15 leading-normal">
                  {activeExplanation.tradeoffWarning}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Mathematical Justification</span>
                <p className="text-[11px] text-slate-300 font-mono leading-normal bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                  {activeExplanation.mathematicalJustification}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-1.5">
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Human Advisor Recommendation Verdict</span>
            <p className="text-[11px] text-slate-200 italic leading-normal bg-emerald-950/10 p-2.5 rounded-lg border border-emerald-500/10">
              "{activeExplanation.humanRecommendationVerdict}"
            </p>
          </div>
        </div>
      </div>

      {/* OBJECTIVE CONFLICT CONSOLE & SCENARIO COMPARISON PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SCENARIO COMPARISON PANEL */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-4">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <Sliders className="h-5 w-5 text-emerald-400" /> Scenario Weighting Models
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Simulates balanced configurations under different prioritizations without executing or altering the production environment.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {scenarios.map(scen => {
              const isActive = selectedScenarioId === scen.scenarioId;
              return (
                <button
                  key={scen.scenarioId}
                  onClick={() => {
                    setSelectedScenarioId(scen.scenarioId);
                    setSelectedCandidateId(scen.recommendedCandidateId);
                  }}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    isActive
                      ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-400'
                      : 'bg-slate-850/40 border-slate-800/80 text-slate-400 hover:border-slate-700/60 hover:text-slate-300'
                  }`}
                >
                  <span className="text-[8px] font-mono block text-slate-500 uppercase tracking-wider">
                    {scen.scenarioId}
                  </span>
                  <span className="text-xs font-bold block mt-0.5 truncate">{scen.name}</span>
                </button>
              );
            })}
          </div>

          {/* ACTIVE SCENARIO METRICS DISPLAY */}
          <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-850 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Scenario Details</span>
                <p className="text-[11px] text-slate-300 leading-normal mt-0.5">{activeScenario.description}</p>
              </div>
            </div>

            <div className="pt-2.5 border-t border-slate-800/50 grid grid-cols-6 gap-2 text-center text-[10px] font-mono">
              <div className="bg-slate-900/60 p-1 rounded">
                <span className="block text-[8px] text-slate-500 uppercase">Rev</span>
                <span className="text-slate-350">{(activeScenario.weights.revenue * 100).toFixed(0)}%</span>
              </div>
              <div className="bg-slate-900/60 p-1 rounded">
                <span className="block text-[8px] text-slate-500 uppercase">Cost</span>
                <span className="text-slate-350">{(activeScenario.weights.cost * 100).toFixed(0)}%</span>
              </div>
              <div className="bg-slate-900/60 p-1 rounded">
                <span className="block text-[8px] text-slate-500 uppercase">Lat</span>
                <span className="text-slate-350">{(activeScenario.weights.latency * 100).toFixed(0)}%</span>
              </div>
              <div className="bg-slate-900/60 p-1 rounded">
                <span className="block text-[8px] text-slate-500 uppercase">Ret</span>
                <span className="text-slate-350">{(activeScenario.weights.retention * 100).toFixed(0)}%</span>
              </div>
              <div className="bg-slate-900/60 p-1 rounded">
                <span className="block text-[8px] text-slate-500 uppercase">Risk</span>
                <span className="text-slate-350">{(activeScenario.weights.risk * 100).toFixed(0)}%</span>
              </div>
              <div className="bg-slate-900/60 p-1 rounded">
                <span className="block text-[8px] text-slate-500 uppercase">Stb</span>
                <span className="text-slate-350">{(activeScenario.weights.stability * 100).toFixed(0)}%</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/50 flex justify-between items-center text-xs">
              <span className="text-slate-400">Recommended Model:</span>
              <span className="font-extrabold text-emerald-400">{activeScenario.recommendedCandidateId}</span>
            </div>
          </div>
        </div>

        {/* TRADE-OFF RELATIONSHIP MAP */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-4">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <Map className="h-5 w-5 text-emerald-400" /> Competing Correlation Matrices
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Identifies positive correlations and key negative compromises between active business objectives.
            </p>
          </div>

          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
            {tradeoffs.map((trade, idx) => (
              <div key={idx} className="p-3 bg-slate-850/40 border border-slate-800/80 rounded-xl space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 bg-slate-850 border border-slate-750 text-slate-400 rounded">
                      {trade.sourceObjectiveId}
                    </span>
                    <span>vs</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 bg-slate-850 border border-slate-750 text-slate-400 rounded">
                      {trade.targetObjectiveId}
                    </span>
                  </div>

                  <span
                    className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      trade.relationshipType.includes('NEGATIVE')
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}
                  >
                    {trade.relationshipType.replace('_', ' ')}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 leading-normal">{trade.description}</p>

                <div className="pt-2 border-t border-slate-800/40 flex justify-between items-center text-[10px] font-mono text-slate-500">
                  <span>Correlation Coefficient: <span className="font-semibold text-slate-350">{trade.correlationCoefficient > 0 ? '+' : ''}{trade.correlationCoefficient}</span></span>
                  <span
                    className={`font-semibold uppercase ${
                      trade.conflictSeverity === 'HIGH'
                        ? 'text-red-400'
                        : trade.conflictSeverity === 'MEDIUM'
                        ? 'text-yellow-400'
                        : 'text-slate-550'
                    }`}
                  >
                    {trade.conflictSeverity === 'NONE' ? 'Zero Conflict' : `${trade.conflictSeverity} Conflict`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
