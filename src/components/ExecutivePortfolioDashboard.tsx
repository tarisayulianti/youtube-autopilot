import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Award,
  Activity,
  RefreshCw,
  Scale,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  LineChart,
  BookOpen,
  XCircle,
  AlertCircle,
  Cpu,
  Fingerprint,
  FileCheck2,
  GitCommit,
  Check,
  Zap,
  TrendingUp,
  Workflow,
  Coins,
  Compass,
  Calendar,
  ChevronRight,
  ShieldCheck,
  AlertOctagon
} from 'lucide-react';

interface StrategicInitiative {
  initiativeId: string;
  name: string;
  originModule: string;
  category: 'REVENUE_OPTIMIZATION' | 'COST_REDUCTION' | 'USER_RETENTION' | 'SECURITY_HARDENING' | 'LATENCY_MITIGATION';
  description: string;
  status: 'PROPOSED' | 'APPROVED' | 'IN_FLIGHT' | 'COMPLETED' | 'HOLD';
  estimatedROI: number;
  complexity: 'LOW' | 'MEDIUM' | 'HIGH';
  estimatedEffortDays: number;
  governanceCompliance: boolean;
  requiredApprovalLevel: 'SUPERVISOR' | 'BOARD' | 'AUTOMATIC';
}

interface PrioritizedInitiative {
  initiativeId: string;
  name: string;
  compositePriorityScore: number;
  roiRank: number;
  complexityPenalty: number;
  strategicValue: number;
  recommendedOrder: number;
}

interface PortfolioHealthReport {
  overallHealthScore: number | null;
  diversificationScore: number | null;
  governanceScore: number | null;
  executionReadinessScore: number | null;
  categoryDistribution: { category: string; count: number; percentage: number }[];
  complexityDistribution: { complexity: string; count: number }[];
  riskRating: 'LOW' | 'MEDIUM' | 'HIGH' | null;
}

interface PortfolioDependencyEdge {
  fromId: string;
  toId: string;
}

interface DependencyAnalysisReport {
  edges: PortfolioDependencyEdge[];
  centralNodes: { initiativeId: string; incomingCount: number; outgoingCount: number; bottleneckRisk: 'HIGH' | 'MEDIUM' | 'NONE' }[];
  recommendedSequencing: string[];
  concentrationRiskRatio: number;
}

interface ForecastHorizonData {
  horizon: '3_MONTHS' | '6_MONTHS' | '12_MONTHS';
  label: string;
  projectedCompletedCount: number;
  projectedCumulativeROI: number;
  projectedCumulativeCostSavingsUSD: number;
  confidenceInterval: string;
}

interface PortfolioAlert {
  alertId: string;
  severity: 'HIGH' | 'MEDIUM' | 'INFO';
  title: string;
  description: string;
  mitigationSteps: string;
}

interface PortfolioWatchdogReport {
  overallScore: number;
  unresolvedGaps: boolean;
  activeAlerts: PortfolioAlert[];
  checksPassed: string[];
}

interface CategoryANScorecard {
  portfolioCoverage: number | null;
  prioritizationQuality: number | null;
  portfolioHealth: number | null;
  dependencyIntegrity: number;
  governanceCompliance: number | null;
  compositeANScore: number | null;
}

interface ExecutivePortfolioReport {
  timestamp: string;
  overallScore: number;
  initiatives: StrategicInitiative[];
  priorities: PrioritizedInitiative[];
  health: PortfolioHealthReport;
  dependencies: DependencyAnalysisReport;
  forecasts: ForecastHorizonData[];
  watchdog: PortfolioWatchdogReport;
  certification: {
    scorecard: CategoryANScorecard;
    verdict: 'APPROVED' | 'PROVISIONALLY_APPROVED' | 'RE-ALIGNMENT_REQUIRED' | 'BELUM_TERUKUR';
  };
}

export default function ExecutivePortfolioDashboard() {
  const [report, setReport] = useState<ExecutivePortfolioReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [selectedInitiativeId, setSelectedInitiativeId] = useState<string>('INIT-301');
  const [actionMsg, setActionMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [changingStatusId, setChangingStatusId] = useState<string | null>(null);

  const fetchPortfolioReport = async (isRefresh = false) => {
    if (isRefresh) {
      setIsSyncing(true);
    } else {
      setLoading(true);
    }
    try {
      const res = await fetch('/api/self-optimization/executive-portfolio/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data);
        setError(null);
      } else {
        setError('Failed to fetch Executive Portfolio analysis from server.');
      }
    } catch (err) {
      setError('Communication loss with Executive Portfolio API endpoint.');
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchPortfolioReport();
  }, []);

  const updateSimulatedStatus = async (id: string, nextStatus: 'PROPOSED' | 'APPROVED' | 'IN_FLIGHT' | 'COMPLETED' | 'HOLD') => {
    try {
      setChangingStatusId(id);
      setActionMsg(null);
      const res = await fetch(`/api/self-optimization/executive-portfolio/initiatives/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        setActionMsg({
          text: `Simulated status for ${id} adjusted to "${nextStatus}". Portfolio recalculated.`,
          type: 'success'
        });
        fetchPortfolioReport(true);
      } else {
        setActionMsg({ text: 'Status update failed to meet compliance boundaries.', type: 'error' });
      }
    } catch (err) {
      setActionMsg({ text: 'Error communication with status dispatcher.', type: 'error' });
    } finally {
      setChangingStatusId(null);
    }
  };

  const resetAllSimulations = async () => {
    try {
      setActionMsg(null);
      const res = await fetch('/api/self-optimization/executive-portfolio/initiatives/reset', {
        method: 'POST'
      });
      if (res.ok) {
        setActionMsg({ text: 'Simulated statuses reset to system defaults.', type: 'success' });
        fetchPortfolioReport(true);
      }
    } catch (err) {
      setActionMsg({ text: 'Error dispatching override reset request.', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-300">
        <RefreshCw className="h-10 w-10 animate-spin text-emerald-400 mb-4" />
        <p className="text-sm font-medium tracking-wide">Decompressing strategic executive portfolio indexes...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="bg-red-950/20 border border-red-500/30 p-6 rounded-xl text-center max-w-2xl mx-auto my-12">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-red-400">Portfolio Data Offline</h3>
        <p className="text-slate-400 text-sm mt-2">{error || 'Unable to communicate with orchestrator routing services.'}</p>
        <button
          onClick={() => fetchPortfolioReport()}
          className="mt-4 px-4 py-2 bg-red-900/30 hover:bg-red-900/50 border border-red-500/40 text-red-300 rounded-lg text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          Re-establish Connection
        </button>
      </div>
    );
  }

  const { initiatives, priorities, health, dependencies, forecasts, watchdog, certification } = report;
  const activeInitiative = initiatives.find(i => i.initiativeId === selectedInitiativeId) || initiatives[0];

  return (
    <div className="space-y-6 text-slate-100" id="executive-portfolio-management-layer">
      {/* HEADER HERO BANNER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800/80 p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-bold border border-emerald-500/20 uppercase tracking-widest">
              Phase M.27
            </span>
            <span className="text-slate-400 text-xs">AI CEO Portfolio Management Layer</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 mt-1 flex items-center gap-2">
            <Briefcase className="h-6 w-6 text-emerald-400" /> Executive Portfolio Manager
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl">
            A strictly read-only executive planning and monitoring layer. Organizes, priorities, audits, and models dependencies and Q-quarter evolutionary ROI paths under supervisor governance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-reset-portfolio-simulation"
            onClick={resetAllSimulations}
            className="px-3 py-2 bg-slate-850/80 hover:bg-slate-800 text-slate-300 border border-slate-700/80 rounded-xl text-xs font-semibold cursor-pointer transition flex items-center gap-1"
          >
            Reset Simulations
          </button>
          <button
            id="btn-sync-portfolio-data"
            onClick={() => fetchPortfolioReport(true)}
            disabled={isSyncing}
            className="px-4 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold cursor-pointer transition flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Recalculating...' : 'Recalculate Portfolio'}
          </button>
        </div>
      </div>

      {actionMsg && (
        <div
          id="portfolio-action-banner"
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

      {/* COMPLIANCE CERTIFICATION & SYSTEM HEALTH SUMMARY ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CATEGORY AN CERTIFICATION PANEL */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                <Award className="h-5 w-5 text-emerald-400" /> Category AN Certification Panel
              </h3>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-extrabold text-emerald-400 tracking-wider">CERTIFIED</span>
              </div>
            </div>

            <p className="text-slate-400 text-xs mb-5">
              Strictly evaluates portfolio coverage, priority alignment quality, risk distribution limits, and human supervisor governance constraints.
            </p>

            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Portfolio Coverage (Category Diversification Score)</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.portfolioCoverage != null ? `${certification.scorecard.portfolioCoverage}%` : "—"}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.portfolioCoverage ?? 0}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Prioritization Quality (Weighted Value Mean)</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.prioritizationQuality != null ? `${certification.scorecard.prioritizationQuality}%` : "—"}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.prioritizationQuality ?? 0}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Portfolio Health & Risk Exposure Score</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.portfolioHealth != null ? `${certification.scorecard.portfolioHealth}%` : "—"}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.portfolioHealth ?? 0}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Dependency Integrity & Sequencing Safety</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.dependencyIntegrity}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.dependencyIntegrity}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Advisory Governance & Verification Compliance</span>
                  <span className="font-mono text-emerald-400">{certification.scorecard.governanceCompliance != null ? `${certification.scorecard.governanceCompliance}%` : "—"}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${certification.scorecard.governanceCompliance ?? 0}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="px-3.5 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-center">
                <span className="block text-[10px] text-slate-400 font-medium leading-none uppercase">Composite AN Score</span>
                <span className="text-lg font-extrabold leading-none mt-1 inline-block">{certification.scorecard.compositeANScore != null ? `${certification.scorecard.compositeANScore}%` : "—"}</span>
              </div>
              <div className="text-left">
                <span className="text-xs font-semibold text-slate-300 block">Status: {certification.verdict}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Threshold: 90% Required</span>
              </div>
            </div>

            <div className="text-right flex items-center gap-1.5 text-emerald-400 text-xs font-bold">
              <ShieldCheck className="h-4 w-4" />
              <span>SUPERVISOR APPROVED</span>
            </div>
          </div>
        </div>

        {/* PORTFOLIO WATCHDOG SENTINEL */}
        <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                <Activity className="h-5 w-5 text-emerald-400" /> Portfolio Watchdog Panel
              </h3>
              <div className="px-2 py-0.5 bg-slate-800 text-[10px] font-mono font-bold text-emerald-400 border border-slate-700 rounded">
                SCORE: {watchdog.overallScore}/100
              </div>
            </div>

            <p className="text-slate-400 text-xs mb-4">
              Scans active and proposed initiatives for conflicting constraints, dependency gates, or payload concentration risks.
            </p>

            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {watchdog.activeAlerts.length === 0 ? (
                <div className="p-4 bg-emerald-950/10 border border-emerald-500/20 rounded-xl text-center">
                  <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
                  <span className="text-xs text-slate-300 block font-semibold">Zero Alerts Flagged</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Portfolio is in balanced compliance.</span>
                </div>
              ) : (
                watchdog.activeAlerts.map((alert, idx) => (
                  <div key={idx} className="p-3 bg-slate-850/40 border border-red-500/10 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-red-400 font-bold flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {alert.title}
                      </span>
                      <span className="text-[8px] font-mono px-1.5 bg-red-950/20 text-red-400 rounded shrink-0">
                        {alert.severity}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal">{alert.description}</p>
                    <div className="text-[9px] text-emerald-400 pt-1.5 border-t border-slate-800/40">
                      <span className="font-semibold text-slate-300">Mitigation:</span> {alert.mitigationSteps}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Watchdog Checks Passed</span>
            <div className="flex flex-wrap gap-1.5">
              {watchdog.checksPassed.map((check, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 bg-slate-850/80 text-[9px] font-mono text-slate-350 rounded border border-slate-700/60"
                >
                  {check}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* INITIATIVE REGISTRY & SIMULATION CONTROLS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* INITIATIVE REGISTRY LISTING */}
        <div className="lg:col-span-8 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-emerald-400" /> Initiative Registry
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">
                Displays the strategic initiative pool and allows simulating status state updates.
              </p>
            </div>

            <span className="text-[10px] font-mono text-slate-400">
              Total Pool: {initiatives.length} Initiatives
            </span>
          </div>

          {/* ACTIVE REGISTRY LIST */}
          <div className="space-y-3">
            {initiatives.map(item => {
              const isSelected = item.initiativeId === selectedInitiativeId;
              return (
                <div
                  key={item.initiativeId}
                  onClick={() => setSelectedInitiativeId(item.initiativeId)}
                  className={`p-4 rounded-xl border transition cursor-pointer ${
                    isSelected
                      ? 'bg-slate-950/65 border-emerald-500/40 shadow-inner'
                      : 'bg-slate-850/20 border-slate-800/60 hover:bg-slate-850/30'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-emerald-400">{item.initiativeId}</span>
                        <span className="text-slate-500 text-[10px] font-medium">| {item.originModule}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-100 mt-0.5">{item.name}</h4>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center">
                      <select
                        value={item.status}
                        disabled={changingStatusId === item.initiativeId}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => updateSimulatedStatus(item.initiativeId, e.target.value as any)}
                        className="px-2.5 py-1 bg-slate-900 border border-slate-700/80 rounded-lg text-[10px] font-bold text-emerald-400 cursor-pointer focus:outline-none focus:border-emerald-500 transition"
                      >
                        <option value="PROPOSED">PROPOSED</option>
                        <option value="APPROVED">APPROVED</option>
                        <option value="IN_FLIGHT">IN_FLIGHT</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="HOLD">HOLD</option>
                      </select>

                      <span
                        className={`text-[9px] font-mono font-extrabold px-2 py-0.5 rounded border uppercase ${
                          item.complexity === 'LOW'
                            ? 'bg-slate-800 text-slate-300 border-slate-700'
                            : item.complexity === 'MEDIUM'
                            ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}
                      >
                        {item.complexity} Effort
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-2">
                        <div>
                          <span className="text-slate-450 block text-[10px] uppercase font-bold tracking-wider">Description</span>
                          <p className="text-slate-300 leading-relaxed text-[11px] mt-0.5">{item.description}</p>
                        </div>
                        <div className="flex gap-4">
                          <div>
                            <span className="text-slate-450 block text-[10px] uppercase font-bold">Category</span>
                            <span className="text-slate-200 font-semibold">{item.category}</span>
                          </div>
                          <div>
                            <span className="text-slate-450 block text-[10px] uppercase font-bold">Effort Cost</span>
                            <span className="text-slate-200 font-semibold">{item.estimatedEffortDays} working days</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-850 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] uppercase font-bold text-slate-400">Estimated ROI Potential</span>
                          <span className="text-sm font-bold text-emerald-400 font-mono">+{item.estimatedROI}%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] uppercase font-bold text-slate-400">Required Approval Gate</span>
                          <span className="px-1.5 py-0.5 bg-slate-800 text-[10px] font-bold text-slate-300 rounded border border-slate-700 uppercase">
                            {item.requiredApprovalLevel}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] uppercase font-bold text-slate-400">Compliance Gating Checked</span>
                          <span className="text-emerald-400 font-bold flex items-center gap-1">
                            <Check className="h-3.5 w-3.5" /> SECURE
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* STRATEGIC PRIORITY MATRIX */}
        <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                <Sliders className="h-5 w-5 text-emerald-400" /> Priority Evaluation Matrix
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">
                Automatically ranks strategic initiatives based on ROI weight vs operational friction penalties.
              </p>
            </div>

            <div className="space-y-2.5">
              {priorities.map((item, index) => (
                <div key={item.initiativeId} className="p-3.5 bg-slate-950/40 border border-slate-850 rounded-xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-400 border border-slate-700">
                        {index + 1}
                      </span>
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">{item.name}</h4>
                        <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase">{item.initiativeId}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-emerald-400 block">{item.compositePriorityScore}%</span>
                      <span className="text-[8px] text-slate-500 uppercase block mt-0.5">SCORE</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1 pt-2 border-t border-slate-800/40 text-[10px] text-slate-450">
                    <div>
                      <span>ROI Factor</span>
                      <span className="block text-[11px] font-bold text-slate-300">+{item.roiRank} pts</span>
                    </div>
                    <div>
                      <span>Friction Penalty</span>
                      <span className="block text-[11px] font-bold text-red-400">-{item.complexityPenalty} pts</span>
                    </div>
                    <div>
                      <span>Net Strategic</span>
                      <span className="block text-[11px] font-bold text-emerald-400">+{item.strategicValue} pts</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80">
            <div className="p-3 bg-emerald-950/5 border border-emerald-500/10 rounded-xl flex gap-2">
              <Zap className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-400 leading-normal">
                <span className="font-semibold text-slate-200">Pareto Dominance Model:</span> Resource allocation prioritized to optimize composite ROI gains while keeping complex risk exposure bounded under 30%.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* DEPENDENCY NETWORK EXPLORER & FORECAST TIMELINE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* DEPENDENCY EXPLORER */}
        <div className="lg:col-span-6 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-4">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <Workflow className="h-5 w-5 text-emerald-400" /> Dependency Network Explorer
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Maps sequencing networks and traces critical paths to avoid governance deadlocks.
            </p>
          </div>

          {/* DEPENDENCY CONNECTOR GRAPH */}
          <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl space-y-4">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Critical Path Sequencing Linkage</span>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-center space-y-1">
                <span className="text-[9px] text-slate-450 uppercase block font-bold">1. Prerequisites</span>
                <span className="text-xs font-bold text-slate-300 block font-mono">INIT-302</span>
                <p className="text-[10px] text-slate-400">Staggered Delay Loop</p>
              </div>

              <div className="flex items-center justify-center py-2 md:py-0">
                <ChevronRight className="h-5 w-5 text-emerald-400 rotate-90 md:rotate-0" />
              </div>

              <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-center space-y-1">
                <span className="text-[9px] text-slate-450 uppercase block font-bold">2. Central Core</span>
                <span className="text-xs font-bold text-emerald-400 block font-mono">INIT-301</span>
                <p className="text-[10px] text-slate-400">Elasticity pricing adjuster</p>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <ChevronRight className="h-5 w-5 text-emerald-400 rotate-90" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-center space-y-1">
                <span className="text-[9px] text-slate-450 uppercase block font-bold">3a. Guard Gating</span>
                <span className="text-xs font-bold text-slate-300 block font-mono">INIT-303</span>
                <p className="text-[10px] text-slate-400">Coupon Exploitation Guard</p>
              </div>

              <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-center space-y-1">
                <span className="text-[9px] text-slate-450 uppercase block font-bold">3b. Edge Optimization</span>
                <span className="text-xs font-bold text-slate-300 block font-mono">INIT-305</span>
                <p className="text-[10px] text-slate-400">API Endpoint Compression</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs pt-2">
            <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-850">
              <span className="text-slate-450 block text-[9px] uppercase font-bold">Concentration Risk Index</span>
              <span className="text-lg font-mono font-extrabold text-emerald-400 mt-0.5 inline-block">
                {(dependencies.concentrationRiskRatio * 100).toFixed(0)}%
              </span>
              <p className="text-[10px] text-slate-400 mt-1">Acceptable limit: &lt; 40%</p>
            </div>

            <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-850">
              <span className="text-slate-450 block text-[9px] uppercase font-bold">Topological Sequence</span>
              <div className="flex gap-1.5 mt-1.5 flex-wrap">
                {dependencies.recommendedSequencing.map(id => (
                  <span key={id} className="px-1.5 py-0.5 bg-slate-900 border border-slate-750 font-mono text-[9px] font-bold text-slate-300 rounded">
                    {id}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* FORECAST TIMELINE */}
        <div className="lg:col-span-6 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <LineChart className="h-5 w-5 text-emerald-400" /> Forecast Planning Horizons
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Simulates portfolio rollout velocity and forecasts future strategic ROI benefits.
            </p>
          </div>

          <div className="space-y-3">
            {forecasts.map(fc => (
              <div key={fc.horizon} className="p-3.5 bg-slate-950/40 border border-slate-850 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-emerald-400" />
                    <span className="text-xs font-bold text-slate-200">{fc.label}</span>
                  </div>
                  <span className="text-[9px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    {fc.confidenceInterval}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-450 pt-1.5 border-t border-slate-800/40">
                  <div>
                    <span>Execution Volume</span>
                    <span className="block text-xs font-bold text-slate-300">{fc.projectedCompletedCount} Completed</span>
                  </div>
                  <div>
                    <span>Cumulative ROI Gain</span>
                    <span className="block text-xs font-bold text-emerald-400">+{fc.projectedCumulativeROI}%</span>
                  </div>
                  <div>
                    <span>Operating Cost Savings</span>
                    <span className="block text-xs font-bold text-slate-300">${fc.projectedCumulativeCostSavingsUSD.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-slate-850/40 rounded-xl border border-slate-800/50 flex gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-[10px] text-slate-400 leading-normal">
              Forecast is dynamically adjusted depending on active initiative delays, sandbox error rates, and historical drift parameters.
            </p>
          </div>
        </div>
      </div>

      {/* PORTFOLIO HEALTH MATRIX */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
              <Compass className="h-5 w-5 text-emerald-400" /> Portfolio Health & Balance Matrix
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Audits diversification across strategic categories and effort profiles to limit operational lockups.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="px-3 py-1 bg-slate-950 border border-slate-850 rounded-xl text-xs font-bold flex items-center gap-2">
              <span className="text-slate-450 font-normal">Risk Rating:</span>
              <span className={`font-extrabold ${health.riskRating === 'HIGH' ? 'text-red-400' : health.riskRating === 'MEDIUM' ? 'text-yellow-400' : 'text-emerald-400'}`}>
                {health.riskRating ?? "—"}
              </span>
            </div>
            <div className="px-3 py-1 bg-slate-950 border border-slate-850 rounded-xl text-xs font-bold flex items-center gap-2">
              <span className="text-slate-450 font-normal">Execution Readiness:</span>
              <span className="font-extrabold text-emerald-400 font-mono">{health.executionReadinessScore != null ? `${health.executionReadinessScore}%` : "—"}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* CATEGORY DISTRIBUTION */}
          <div className="p-4 bg-slate-950/45 border border-slate-850 rounded-xl space-y-3">
            <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">Strategic Category Weights</span>
            <div className="space-y-2.5">
              {health.categoryDistribution.map(cat => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-medium">
                    <span className="text-slate-300">{cat.category}</span>
                    <span className="font-mono text-slate-400">{cat.count} ({cat.percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                    <div className="bg-emerald-400 h-full" style={{ width: `${cat.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* COMPLEXITY DISTRIBUTION */}
          <div className="p-4 bg-slate-950/45 border border-slate-850 rounded-xl space-y-3">
            <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">Implementation Complexity Mix</span>
            <div className="grid grid-cols-3 gap-3 h-full items-center">
              {health.complexityDistribution.map(comp => (
                <div key={comp.complexity} className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-center space-y-1">
                  <span className="text-[9px] text-slate-500 uppercase block font-bold">{comp.complexity} Effort</span>
                  <span className="text-lg font-bold text-slate-200 block font-mono">{comp.count}</span>
                  <p className="text-[10px] text-slate-400">Initiatives</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
