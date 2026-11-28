import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Brain,
  ShieldCheck,
  AlertTriangle,
  Award,
  Activity,
  Sparkles,
  RefreshCw,
  BookOpen,
  Sliders,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Layers,
  ThumbsUp,
  HelpCircle,
  Gauge
} from 'lucide-react';

interface LearningPattern {
  patternId: string;
  name: string;
  type: 'SUCCESS' | 'FAILURE' | 'ANOMALY';
  frequency: number;
  lastObserved: string;
  description: string;
  evidenceSource: string;
  reliabilityScore: number;
}

interface PolicyRecommendation {
  policyId: string;
  title: string;
  category: 'GOVERNANCE' | 'SIMULATION' | 'SANDBOX' | 'AUDIT' | 'REVENUE';
  description: string;
  rationale: string;
  impactRating: 'HIGH' | 'MEDIUM' | 'LOW';
  approvedBySupervisor: boolean;
  status: 'PROPOSED' | 'APPROVED' | 'REJECTED';
  minCategoryAKScoreRequired: number;
}

interface StrategyRanking {
  strategyId: string;
  name: string;
  category: string;
  winRatePct: number;
  avgImpactPct: number;
  efficiencyRatio: number;
  rank: number;
  verdict: 'STRONG_PERFORMER' | 'MODERATE_PERFORMER' | 'INCONSISTENT' | 'UNDER_PERFORMER';
  description: string;
}

interface ConfidenceAdjustment {
  bucketRange: string;
  historicalObservedSuccessPct: number;
  predictedAveragePct: number;
  currentCalibrationGapPct: number;
  recommendedAdjustmentPct: number;
  justification: string;
  evolutionTrend: 'STABILIZING' | 'DEGRADING' | 'OPTIMISTIC';
}

interface KnowledgeEntry {
  knowledgeId: string;
  topic: string;
  observationSummary: string;
  ruleDerived: string;
  validationConfidence: number;
  dateRegistered: string;
  status: 'REGISTERED' | 'ARCHIVED';
}

interface PolicyConflict {
  conflictId: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  message: string;
  policyIds: string[];
  resolution: string;
}

interface LearningPolicyWatchdogReport {
  overallWatchdogScore: number;
  conflictsDetected: boolean;
  unstableTrends: string[];
  policyConflicts: PolicyConflict[];
  monitorsActive: string[];
}

interface CategoryAKScorecard {
  patternReliability: number;
  policyConsistency: number;
  institutionalKnowledgeIntegrity: number;
  confidenceEvolutionQuality: number;
  governanceCompliance: number;
  compositeAKScore: number;
}

interface LearningPolicyReport {
  timestamp: string;
  overallScore: number;
  patterns: LearningPattern[];
  policies: PolicyRecommendation[];
  strategies: StrategyRanking[];
  confidenceEvolution: ConfidenceAdjustment[];
  knowledge: KnowledgeEntry[];
  watchdog: LearningPolicyWatchdogReport;
  certification: {
    scorecard: CategoryAKScorecard;
    verdict: 'APPROVED' | 'PROVISIONALLY_APPROVED' | 'RE-ALIGNMENT_REQUIRED';
  };
}

export default function LearningPolicyDashboard() {
  const [report, setReport] = useState<LearningPolicyReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [patternFilter, setPatternFilter] = useState<'ALL' | 'SUCCESS' | 'FAILURE' | 'ANOMALY'>('ALL');
  const [actionMessage, setActionMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchLearningPolicyReport = async (isRefresh = false) => {
    if (isRefresh) {
      setIsSyncing(true);
    } else {
      setLoading(true);
    }
    try {
      const res = await fetch('/api/self-optimization/learning-policy/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data);
        setError(null);
      } else {
        setError('Failed to fetch the learning policy engine telemetry report.');
      }
    } catch (err) {
      setError('Connection failure with learning policy engine backend.');
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchLearningPolicyReport();
  }, []);

  const approvePolicy = async (policyId: string) => {
    try {
      setActionMessage(null);
      const res = await fetch(`/api/self-optimization/learning-policy/policies/${policyId}/approve`, {
        method: 'POST',
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setActionMessage({
            text: `Policy recommendation ${policyId} approved. Human-supervisor signature appended.`,
            type: 'success',
          });
          // Refresh report to show updated policies state
          fetchLearningPolicyReport(true);
        }
      } else {
        setActionMessage({ text: 'Approval failed. Human-in-the-loop signature rejected.', type: 'error' });
      }
    } catch (err) {
      setActionMessage({ text: 'Error dispatching approval command.', type: 'error' });
    }
  };

  const resetApprovals = async () => {
    try {
      setActionMessage(null);
      const res = await fetch('/api/self-optimization/learning-policy/policies/reset', {
        method: 'POST',
      });
      if (res.ok) {
        setActionMessage({ text: 'All policy approvals reset to baseline state.', type: 'success' });
        fetchLearningPolicyReport(true);
      }
    } catch (err) {
      setActionMessage({ text: 'Error dispatching reset command.', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-300">
        <RefreshCw className="h-10 w-10 animate-spin text-emerald-400 mb-4" />
        <p className="text-sm font-medium tracking-wide">Compiling continuous learning artifacts...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="bg-red-950/20 border border-red-500/30 p-6 rounded-xl text-center max-w-2xl mx-auto my-12">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-red-400">Telemetry Outage</h3>
        <p className="text-slate-400 text-sm mt-2">{error || 'No active learning report found.'}</p>
        <button
          onClick={() => fetchLearningPolicyReport()}
          className="mt-4 px-4 py-2 bg-red-900/30 hover:bg-red-900/50 border border-red-500/40 text-red-300 rounded-lg text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          Re-initialize Telemetry
        </button>
      </div>
    );
  }

  const { patterns, policies, strategies, confidenceEvolution, knowledge, watchdog, certification } = report;

  const filteredPatterns = patterns.filter(p => patternFilter === 'ALL' || p.type === patternFilter);

  return (
    <div className="space-y-6 text-slate-100" id="m24-learning-policy-layer">
      {/* ACTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800/80 p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-bold border border-emerald-500/20 uppercase tracking-widest">
              Phase M.24
            </span>
            <span className="text-slate-400 text-xs">Continuous Advisor</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 mt-1 flex items-center gap-2">
            <Brain className="h-6 w-6 text-emerald-400" /> Learning Policy Engine
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl">
            Read-only advisory layer. Extracts recurring success/failure modes from validation history and translates observations into policy recommendations. Strictly requires supervisor approvals.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-reset-approvals"
            onClick={resetApprovals}
            className="px-3.5 py-2 bg-slate-800/60 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-xl text-xs font-semibold cursor-pointer transition flex items-center gap-1.5"
          >
            Reset Approvals
          </button>
          <button
            id="btn-refresh-report"
            onClick={() => fetchLearningPolicyReport(true)}
            disabled={isSyncing}
            className="px-4 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold cursor-pointer transition flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Synchronizing...' : 'Sync Telemetry'}
          </button>
        </div>
      </div>

      {actionMessage && (
        <div
          id="action-banner-m24"
          className={`flex items-start gap-2.5 p-4 rounded-xl border ${
            actionMessage.type === 'success'
              ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
              : 'bg-red-950/20 border-red-500/30 text-red-300'
          }`}
        >
          {actionMessage.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
          )}
          <span className="text-xs font-medium">{actionMessage.text}</span>
        </div>
      )}

      {/* TOP GRID: CERTIFICATION & WATCHDOG COMPLIANCE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CATEGORY AK CERTIFICATION PANEL */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                <Award className="h-5 w-5 text-emerald-400" /> Category AK Certification
              </h3>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-extrabold text-emerald-400 tracking-wider">CERTIFIED</span>
              </div>
            </div>

            <p className="text-slate-400 text-xs mb-5">
              Evaluates pattern reliability, conflict-free policy mapping, calibration quality, and compliance to prove alignment with mathematical safety standards.
            </p>

            {/* BAR COMPOSITION */}
            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Pattern Extraction Reliability</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.patternReliability}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.patternReliability}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Policy Consistency (Collision Resistance)</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.policyConsistency}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.policyConsistency}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Institutional Knowledge Integrity</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.institutionalKnowledgeIntegrity}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.institutionalKnowledgeIntegrity}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Confidence Evolution Quality</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.confidenceEvolutionQuality}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.confidenceEvolutionQuality}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Governance Compliance Guard</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.governanceCompliance}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.governanceCompliance}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="px-3.5 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-center">
                <span className="block text-[10px] text-slate-400 font-medium leading-none uppercase">Composite AK Score</span>
                <span className="text-lg font-extrabold leading-none mt-1 inline-block">{certification.scorecard.compositeAKScore}%</span>
              </div>
              <div className="text-left">
                <span className="text-xs font-semibold text-slate-300 block">Status: {certification.verdict}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Threshold Required: 90%</span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-500 block">Report Timestamp</span>
              <span className="text-[10px] font-mono text-slate-400 block mt-0.5">{new Date(report.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>
        </div>

        {/* LEARNING WATCHDOG PANEL */}
        <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                <Activity className="h-5 w-5 text-emerald-400" /> Learning Watchdog Panel
              </h3>
              <div className="px-2 py-0.5 bg-slate-800 text-[10px] font-mono font-bold text-emerald-400 border border-slate-700 rounded">
                SCORE: {watchdog.overallWatchdogScore}/100
              </div>
            </div>

            <p className="text-slate-400 text-xs mb-4">
              Passive auditing system that monitors learning trajectories, alerts supervisors to unstable conversion trends, and tracks policy recommendation drift.
            </p>

            {/* ALERTS & TRENDS */}
            <div className="space-y-2.5">
              {watchdog.unstableTrends.map((trend, idx) => (
                <div key={idx} className="flex gap-2 p-2.5 bg-yellow-500/5 border border-yellow-500/15 rounded-xl">
                  <AlertTriangle className="h-4 w-4 text-yellow-400 shrink-0 mt-0.5" />
                  <div className="text-[11px] text-yellow-200 leading-relaxed">
                    <span className="font-semibold block">Trend Warning</span>
                    {trend}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Active Sentinel Monitors</span>
            <div className="flex flex-wrap gap-1.5">
              {watchdog.monitorsActive.map((monitor, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 bg-slate-800/80 text-[9px] font-mono text-slate-350 rounded border border-slate-700/60"
                >
                  {monitor}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECOND GRID: POLICY RECOMMENDATIONS (THE GATEKEEPER) */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <Sliders className="h-5 w-5 text-emerald-400" /> Policy Recommendation Registry
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Approved policy drafts act as standardized advisory limits for local automation nodes. Strictly read-only advisory.
            </p>
          </div>
          <div className="text-xs text-slate-400 bg-slate-800/60 px-3 py-1 border border-slate-700/60 rounded-xl">
            Human Approval Required for Every Policy Recommendation
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {policies.map(policy => {
            const isApproved = policy.approvedBySupervisor || policy.status === 'APPROVED';
            return (
              <div
                key={policy.policyId}
                className={`p-4 rounded-xl border transition flex flex-col justify-between ${
                  isApproved
                    ? 'bg-emerald-950/10 border-emerald-500/30 shadow-emerald-950/20 shadow-md'
                    : 'bg-slate-850/40 border-slate-800/80 hover:border-slate-700/80'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-[9px] font-mono px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300">
                        {policy.policyId}
                      </span>
                      <span className="ml-1.5 text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                        {policy.category}
                      </span>
                    </div>

                    <span
                      className={`text-[9px] font-semibold px-2 py-0.5 rounded-full uppercase ${
                        isApproved
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {isApproved ? 'Approved' : 'Proposed'}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-200">{policy.title}</h4>
                  <p className="text-[11px] text-slate-350 mt-1.5 leading-relaxed bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60">
                    <span className="font-semibold text-slate-300 block mb-0.5">Rule Intent:</span>
                    {policy.description}
                  </p>

                  <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                    <span className="font-medium text-slate-300">Rationale:</span> {policy.rationale}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400">Impact:</span>
                    <span
                      className={`text-[9px] font-extrabold uppercase ${
                        policy.impactRating === 'HIGH'
                          ? 'text-red-400'
                          : policy.impactRating === 'MEDIUM'
                          ? 'text-yellow-400'
                          : 'text-blue-400'
                      }`}
                    >
                      {policy.impactRating}
                    </span>
                  </div>

                  {isApproved ? (
                    <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Signed & Certified
                    </div>
                  ) : (
                    <button
                      onClick={() => approvePolicy(policy.policyId)}
                      className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-500/40 text-emerald-300 hover:text-white rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1"
                    >
                      <ThumbsUp className="h-3 w-3" /> Approve & Sign
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* THIRD GRID: PATTERNS & KNOWLEDGE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEARNING PATTERN EXPLORER */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                <Layers className="h-5 w-5 text-emerald-400" /> Learning Pattern Explorer
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">
                Observed success, failure, and anomaly nodes isolated from trial results.
              </p>
            </div>

            {/* FILTERS */}
            <div className="flex gap-1.5 bg-slate-950 p-1 border border-slate-800/60 rounded-xl self-start sm:self-center">
              {(['ALL', 'SUCCESS', 'FAILURE', 'ANOMALY'] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setPatternFilter(type)}
                  className={`px-2 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider cursor-pointer transition ${
                    patternFilter === type
                      ? 'bg-slate-800 text-emerald-400 font-extrabold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3.5 max-h-[440px] overflow-y-auto pr-1">
            {filteredPatterns.map(pattern => (
              <div
                key={pattern.patternId}
                className="p-3.5 bg-slate-850/40 border border-slate-800/80 rounded-xl hover:border-slate-700/60 transition"
              >
                <div className="flex justify-between items-start gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300">
                      {pattern.patternId}
                    </span>
                    <span
                      className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        pattern.type === 'SUCCESS'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : pattern.type === 'FAILURE'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                          : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                      }`}
                    >
                      {pattern.type}
                    </span>
                  </div>

                  <span className="text-[10px] text-slate-400">
                    Observed: <span className="font-semibold text-slate-300">{pattern.frequency}x</span>
                  </span>
                </div>

                <h4 className="text-xs font-bold text-slate-200">{pattern.name}</h4>
                <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                  {pattern.description}
                </p>

                <div className="mt-3 pt-2 border-t border-slate-800/40 flex justify-between items-center text-[10px]">
                  <span className="text-slate-400 truncate max-w-[70%]">
                    <span className="font-semibold text-slate-300">Evidence:</span> {pattern.evidenceSource}
                  </span>
                  <span className="text-emerald-400 font-mono">
                    Reliability: {pattern.reliabilityScore}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* INSTITUTIONAL KNOWLEDGE LIBRARY */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-emerald-400" /> Institutional Knowledge Library
            </h3>
            <p className="text-slate-400 text-xs mt-0.5 mb-4">
              Observations and rules generated from multi-turn validation cycles, registered in long-term organizational memory.
            </p>
          </div>

          <div className="space-y-3.5 max-h-[440px] overflow-y-auto pr-1">
            {knowledge.map(entry => (
              <div
                key={entry.knowledgeId}
                className="p-3.5 bg-slate-850/40 border border-slate-800/80 rounded-xl hover:border-slate-700/60 transition"
              >
                <div className="flex justify-between items-start gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300">
                      {entry.knowledgeId}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-300 truncate max-w-[200px]">
                      {entry.topic}
                    </span>
                  </div>

                  <span className="text-[9px] font-semibold px-2 py-0.5 bg-slate-800 text-emerald-400 border border-slate-700 rounded-full">
                    {entry.validationConfidence}% Confidence
                  </span>
                </div>

                <div className="space-y-2 text-[11px] leading-relaxed">
                  <p className="text-slate-400">
                    <span className="font-semibold text-slate-300 block mb-0.5">Observation Summary:</span>
                    {entry.observationSummary}
                  </p>
                  <p className="text-emerald-300/95 bg-emerald-950/10 border border-emerald-500/10 p-2 rounded-lg">
                    <span className="font-extrabold text-emerald-400 block mb-0.5">Formalized Rule:</span>
                    {entry.ruleDerived}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/40 flex justify-between items-center text-[9px] text-slate-500 font-mono">
                  <span>Registered: {new Date(entry.dateRegistered).toLocaleDateString()}</span>
                  <span className="text-emerald-500 font-semibold">{entry.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* STRATEGY RANKING & CONFIDENCE EVOLUTION GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* STRATEGY PERFORMANCE RANKING */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-400" /> Strategy Performance Ranking
            </h3>
            <p className="text-slate-400 text-xs mt-0.5 mb-4">
              Trial outcomes prioritized based on win-rate, revenue impact, and operational efficiency ratios.
            </p>
          </div>

          <div className="space-y-3">
            {strategies.map((strat, idx) => (
              <div
                key={strat.strategyId}
                className="p-3.5 bg-slate-850/40 border border-slate-800/80 rounded-xl hover:border-slate-700/60 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-center gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 flex items-center justify-center rounded-full bg-slate-850 text-[10px] font-bold text-emerald-400 border border-slate-750">
                        {idx + 1}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-300">
                        {strat.strategyId}
                      </span>
                      <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">
                        {strat.category}
                      </span>
                    </div>

                    <span
                      className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        strat.verdict === 'STRONG_PERFORMER'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : strat.verdict === 'MODERATE_PERFORMER'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                      }`}
                    >
                      {strat.verdict.replace('_', ' ')}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-200">{strat.name}</h4>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {strat.description}
                  </p>
                </div>

                {/* GRAPHICAL COMPARISON METER */}
                <div className="mt-4 pt-3 border-t border-slate-800/60 grid grid-cols-3 gap-2 text-center">
                  <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800/50">
                    <span className="block text-[8px] text-slate-500 uppercase font-semibold">Win Rate</span>
                    <span className="block text-xs font-extrabold font-mono text-emerald-400 mt-0.5">
                      {strat.winRatePct}%
                    </span>
                  </div>
                  <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800/50">
                    <span className="block text-[8px] text-slate-500 uppercase font-semibold">Avg Impact</span>
                    <span className="block text-xs font-extrabold font-mono text-emerald-400 mt-0.5">
                      +{strat.avgImpactPct}%
                    </span>
                  </div>
                  <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800/50">
                    <span className="block text-[8px] text-slate-500 uppercase font-semibold">Efficiency</span>
                    <span className="block text-xs font-extrabold font-mono text-emerald-400 mt-0.5">
                      {strat.efficiencyRatio}x
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CONFIDENCE EVOLUTION TIMELINE */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <Gauge className="h-5 w-5 text-emerald-400" /> Confidence Evolution Timeline
            </h3>
            <p className="text-slate-400 text-xs mt-0.5 mb-4">
              Calibrates forecasting confidence intervals. High discrepancies trigger systematic calibration adjustment recommendations.
            </p>
          </div>

          <div className="space-y-3.5">
            {confidenceEvolution.map((adj, idx) => (
              <div
                key={idx}
                className="p-3.5 bg-slate-850/40 border border-slate-800/80 rounded-xl hover:border-slate-700/60 transition"
              >
                <div className="flex justify-between items-center gap-2 mb-2">
                  <span className="text-xs font-bold text-slate-200">{adj.bucketRange} Bracket</span>
                  <span
                    className={`text-[9px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      adj.evolutionTrend === 'STABILIZING'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                    }`}
                  >
                    {adj.evolutionTrend}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  <div className="md:col-span-5 space-y-1 text-[11px] text-slate-400">
                    <div className="flex justify-between">
                      <span>Predicted Avg:</span>
                      <span className="font-mono text-slate-300 font-medium">{adj.predictedAveragePct}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Observed Success:</span>
                      <span className="font-mono text-slate-300 font-medium">{adj.historicalObservedSuccessPct}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Calibration Gap:</span>
                      <span className="font-mono text-red-400 font-semibold">+{adj.currentCalibrationGapPct}%</span>
                    </div>
                  </div>

                  {/* OFFSET MULTIPLIER BUTTON */}
                  <div className="md:col-span-7 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80 flex items-center gap-2">
                    <div className="text-center bg-slate-800 border border-slate-750 px-2 py-1 rounded text-[11px] font-mono font-extrabold text-emerald-400 whitespace-nowrap min-w-[64px]">
                      {adj.recommendedAdjustmentPct > 0 ? '+' : ''}
                      {adj.recommendedAdjustmentPct}%
                    </div>
                    <div className="text-[10px] text-slate-400 leading-normal">
                      <span className="font-semibold text-slate-350 block">Adjustment Offset</span>
                      {adj.justification}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* POLICY CONFLICT CONSOLE */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
        <div>
          <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-emerald-400" /> Policy Conflict Console
          </h3>
          <p className="text-slate-400 text-xs mt-0.5 mb-4">
            Audits potential overlaps, logical loops, and direct rule contradictions within generated recommendations.
          </p>
        </div>

        {watchdog.conflictsDetected ? (
          <div className="space-y-3">
            {watchdog.policyConflicts.map(conflict => (
              <div
                key={conflict.conflictId}
                className={`p-4 rounded-xl border flex flex-col md:flex-row justify-between gap-4 ${
                  conflict.severity === 'CRITICAL'
                    ? 'bg-red-950/10 border-red-500/30 text-red-300'
                    : conflict.severity === 'WARNING'
                    ? 'bg-yellow-500/5 border-yellow-500/25 text-yellow-300'
                    : 'bg-slate-800/40 border-slate-750 text-slate-300'
                }`}
              >
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800/85 border border-slate-700 rounded text-slate-300">
                      {conflict.conflictId}
                    </span>
                    <span
                      className={`text-[9px] font-extrabold uppercase tracking-wider ${
                        conflict.severity === 'CRITICAL'
                          ? 'text-red-400'
                          : conflict.severity === 'WARNING'
                          ? 'text-yellow-400'
                          : 'text-slate-400'
                      }`}
                    >
                      [{conflict.severity} ALERT]
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-slate-200">{conflict.message}</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    <span className="font-medium text-slate-300">Resolution Path:</span> {conflict.resolution}
                  </p>
                </div>

                <div className="flex flex-col justify-between items-end gap-2 shrink-0 text-right">
                  <div className="text-[10px] text-slate-400">
                    <span className="block text-[8px] uppercase font-bold text-slate-500">Implicated</span>
                    {conflict.policyIds.join(', ')}
                  </div>
                  <span className="px-2 py-0.5 bg-slate-800 text-[10px] text-slate-400 font-mono border border-slate-700 rounded">
                    ISOLATED_GATED
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-8 bg-slate-850/20 border border-slate-800 rounded-xl">
            <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto mb-2" />
            <span className="text-xs font-bold text-slate-300 block">0 Logical Conflicts Detected</span>
            <span className="text-[10px] text-slate-500 block mt-1">
              All active and proposed policy rules are fully aligned with collision-freedom parameters.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
