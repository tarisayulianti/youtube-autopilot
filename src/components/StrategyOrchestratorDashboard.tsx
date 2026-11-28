import React, { useState, useEffect } from 'react';
import {
  Compass,
  AlertTriangle,
  Briefcase,
  TrendingUp,
  Shield,
  HelpCircle,
  Network,
  RefreshCw,
  Clock,
  Layers,
  CheckCircle,
  XCircle,
  ArrowRightLeft,
  ChevronRight,
  Sparkles,
  GitPullRequest
} from 'lucide-react';

export default function StrategyOrchestratorDashboard() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>(['PC-RF-442', 'PC-PF-443']);

  const fetchOrchestrationReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/self-optimization/strategy-orchestrator/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data);
      } else {
        setError('Failed to query strategic decision models from M.9 API backend.');
      }
    } catch (err) {
      console.error(err);
      setError('System connection to Strategy Orchestrator lost.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrchestrationReport();
  }, []);

  const handleToggleComparison = (id: string) => {
    if (selectedCandidates.includes(id)) {
      if (selectedCandidates.length > 1) {
        setSelectedCandidates(selectedCandidates.filter(c => c !== id));
      }
    } else {
      if (selectedCandidates.length < 3) {
        setSelectedCandidates([...selectedCandidates, id]);
      } else {
        // Swap last
        setSelectedCandidates([selectedCandidates[1], id]);
      }
    }
  };

  if (loading) {
    return (
      <div id="m9-loading" className="flex flex-col items-center justify-center p-12 text-slate-450 space-y-3">
        <RefreshCw className="h-8 w-8 animate-spin text-indigo-500" />
        <p className="text-sm font-mono tracking-widest uppercase">Initializing Decision Matrix Matrices...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div id="m9-error" className="p-8 bg-rose-950/20 border border-rose-900/40 rounded-xl text-center space-y-4">
        <AlertTriangle className="h-10 w-10 text-rose-500 mx-auto" />
        <h3 className="text-lg font-bold text-rose-300">Strategy Matrix Core Disconnected</h3>
        <p className="text-slate-400 max-w-lg mx-auto text-sm">{error || 'Unable to render orchestrator data.'}</p>
        <button 
          onClick={fetchOrchestrationReport}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 transition text-white font-semibold rounded-lg text-xs"
        >
          Re-establish Connection
        </button>
      </div>
    );
  }

  const { aggregatedCandidates, priorities, roiMetrics, conflictsAudit, readinessReview, categoryAA } = report;

  // Compile full prioritized queue view
  const formattedQueue = aggregatedCandidates.map((cand: any) => {
    const priorityObj = priorities.find((p: any) => p.candidateId === cand.candidate.candidateId);
    const roiObj = roiMetrics.find((r: any) => r.candidateId === cand.candidate.candidateId);
    const readinessObj = readinessReview.find((r: any) => r.candidateId === cand.candidate.candidateId);

    return {
      id: cand.candidate.candidateId,
      module: cand.candidate.sourceModule,
      proposed: cand.candidate.proposedState,
      current: cand.candidate.currentState,
      priorityScore: priorityObj?.overallPriorityScore || 0,
      confidenceScore: cand.candidate.confidenceScore,
      expectedRoiPct: roiObj?.expectedRoiPct || 0,
      riskAdjustedRoiPct: roiObj?.riskAdjustedRoiPct || 0,
      paybackHorizon: roiObj?.paybackHorizon || 'N/A',
      annualValue: roiObj?.annualValueEstimateUsd || 0,
      readiness: readinessObj?.overallReadiness || 'BLOCKED',
      blockReason: readinessObj?.blockReason,
      vetoRisk: cand.governanceLimits.vetoRiskScore,
      fidelity: cand.outcomeValidation.historicalFidelityPct,
      stability: cand.sandboxTelemetry.finalStabilityScore
    };
  }).sort((a: any, b: any) => b.priorityScore - a.priorityScore);

  return (
    <div id="strategy-orchestrator-container" className="space-y-8 animate-fadeIn">
      {/* SECTION HEADER CARD */}
      <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl relative overflow-hidden backdrop-blur-lg">
        <div className="absolute right-0 top-0 h-48 w-48 bg-indigo-500/10 rounded-full blur-3xl -z-10" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full text-xs font-mono font-bold tracking-wider">
              <Sparkles className="h-3 w-3" /> CHIEF STRATEGY OFFICING ENGINE
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
              Optimization Strategy Orchestrator
            </h1>
            <p className="text-slate-400 text-sm max-w-2xl">
              Compare strategic candidates across multiple sandboxes and meta-learning models. Prioritize ROI and mitigate cascading risk feedback loops with sovereign Category AA safety ratings.
            </p>
          </div>

          {/* QUICK STATS ACCENT */}
          <div className="flex gap-4">
            <button 
              onClick={fetchOrchestrationReport}
              className="p-2.5 bg-slate-800 hover:bg-slate-705 border border-slate-700/60 transition text-slate-300 rounded-lg text-sm cursor-pointer"
              title="Refresh decision matrix telemetry"
            >
              <RefreshCw className="h-4.5 w-4.5" />
            </button>
            <div className="border border-slate-800 px-5 py-2.5 rounded-xl bg-slate-950/40 text-center min-w-[120px]">
              <div className="text-xs font-mono text-slate-500 uppercase">Strategic Value</div>
              <div className="text-xl font-bold font-mono text-indigo-400">{categoryAA.strategicValue}%</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* EXECUTIVE QUEUE GRID - LEFT 2 COLUMNS */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* STRATEGIC QUEUE PANEL */}
          <div id="priority-queue-panel" className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Briefcase className="h-5 w-5 text-indigo-400" />
                <h2 className="text-lg font-medium text-slate-200">Executive Priority Queue</h2>
              </div>
              <span className="text-xs font-mono text-slate-500">
                {formattedQueue.length} Active Candidates
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/80 text-xs font-mono text-slate-500 uppercase tracking-widest">
                    <th className="py-3 px-4">Rank</th>
                    <th className="py-3 px-4">Candidate ID</th>
                    <th className="py-3 px-4 text-right">Priority</th>
                    <th className="py-3 px-4 text-right">Confidence</th>
                    <th className="py-3 px-4 text-right">Risk Adjusted ROI</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Compare</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-sm">
                  {formattedQueue.map((item: any, idx: number) => {
                    const isSelected = selectedCandidates.includes(item.id);
                    return (
                      <tr 
                        key={item.id}
                        className={`hover:bg-slate-850/30 transition-colors ${
                          isSelected ? 'bg-indigo-950/20' : ''
                        }`}
                      >
                        <td className="py-4 px-4 font-mono font-semibold text-slate-400 text-center">
                          #{idx + 1}
                        </td>
                        <td className="py-4 px-4 space-y-1">
                          <div className="font-semibold text-slate-200 flex items-center gap-2">
                            {item.id}
                            <span className="text-[10px] px-2 py-0.5 bg-slate-800 text-slate-400 rounded">
                              {item.module}
                            </span>
                          </div>
                          <div className="text-xs text-slate-400 line-clamp-1">
                            {item.proposed}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right font-mono font-bold text-indigo-300">
                          {item.priorityScore}%
                        </td>
                        <td className="py-4 px-4 text-right font-mono text-slate-350">
                          {item.confidenceScore}%
                        </td>
                        <td className="py-4 px-4 text-right font-mono text-emerald-400">
                          {item.riskAdjustedRoiPct}%
                          <span className="block text-[10px] text-slate-500">
                            ROI: {item.expectedRoiPct}%
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className={`inline-flex px-2 py-1 rounded text-xs font-semibold ${
                            item.readiness === 'READY' 
                              ? 'bg-emerald-900/20 text-emerald-400 border border-emerald-900/30'
                              : item.readiness === 'NEEDS_REVIEW'
                              ? 'bg-amber-900/20 text-amber-400 border border-amber-900/30'
                              : 'bg-rose-900/20 text-rose-400 border border-rose-900/30'
                          }`}>
                            {item.readiness}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <button
                            onClick={() => handleToggleComparison(item.id)}
                            className={`p-1.5 rounded transition ${
                              isSelected
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                            }`}
                            title="Toggle candidate for multi-dimensional comparison"
                          >
                            <ArrowRightLeft className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* CANDIDATE COMPARISON MATRIX */}
          <div id="comparison-matrix-panel" className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Layers className="h-5 w-5 text-indigo-400" />
                <h2 className="text-lg font-medium text-slate-200">Side-by-Side Strategy Matrix</h2>
              </div>
              <span className="text-xs text-slate-450 font-mono">
                Select up to 3 candidates above to compare
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {selectedCandidates.map(cId => {
                const item = formattedQueue.find(i => i.id === cId);
                if (!item) return null;
                return (
                  <div key={item.id} className="border border-slate-800/80 rounded-xl bg-slate-950/40 p-5 space-y-5 relative">
                    <button 
                      onClick={() => handleToggleComparison(item.id)}
                      className="absolute right-3 top-3 text-[10px] text-rose-450 hover:text-rose-400 uppercase font-mono font-bold tracking-wider cursor-pointer"
                    >
                      Remove
                    </button>
                    <div>
                      <span className="text-[10px] text-indigo-400 font-mono uppercase tracking-widest">{item.module}</span>
                      <h4 className="text-base font-bold text-white mt-1">{item.id}</h4>
                    </div>

                    <div className="space-y-3.5 text-xs">
                      <div className="p-3 bg-slate-900/85 border border-slate-850/60 rounded">
                        <span className="text-slate-500 uppercase text-[9px] font-mono block">Proposed Alteration:</span>
                        <p className="text-slate-300 mt-1 leading-relaxed">{item.proposed}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-1">
                        <div>
                          <span className="text-slate-500 font-mono text-[10px] uppercase">Priority Index</span>
                          <div className="text-lg font-bold font-mono text-indigo-300 mt-0.5">{item.priorityScore}%</div>
                        </div>
                        <div>
                          <span className="text-slate-500 font-mono text-[10px] uppercase">Confidence</span>
                          <div className="text-lg font-bold font-mono text-slate-300 mt-0.5">{item.confidenceScore}%</div>
                        </div>
                        <div>
                          <span className="text-slate-500 font-mono text-[10px] uppercase">Discounted ROI</span>
                          <div className="text-lg font-bold font-mono text-emerald-400 mt-0.5">{item.riskAdjustedRoiPct}%</div>
                        </div>
                        <div>
                          <span className="text-slate-500 font-mono text-[10px] uppercase">Payback Horizon</span>
                          <div className="text-lg font-bold font-mono text-slate-300 mt-0.5">{item.paybackHorizon}</div>
                        </div>
                      </div>

                      <div className="border-t border-slate-900 pt-3 space-y-2">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Unmitigated ROI:</span>
                          <span className="font-mono text-slate-300 font-semibold">{item.expectedRoiPct}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Veto Risk Rating:</span>
                          <span className="font-mono text-rose-400 font-semibold">{item.vetoRisk}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Outcome Fidelity:</span>
                          <span className="font-mono text-indigo-300 font-semibold">{item.fidelity}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Sandbox Stability Score:</span>
                          <span className="font-mono text-sky-400 font-semibold">{item.stability}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RISK ASSURANCES & CATEGORY AA - RIGHT COLUMN */}
        <div className="space-y-8">
          
          {/* CATEGORY AA CERTIFICATION PANEL */}
          <div id="category-aa-panel" className="bg-gradient-to-br from-indigo-950/20 to-slate-900/40 border border-indigo-900/30 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-indigo-900/20">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-indigo-400" />
                <h3 className="text-base font-semibold text-slate-200">Category AA Certification</h3>
              </div>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold ${
                categoryAA.overallVerdict === 'CERTIFIED'
                  ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/30'
                  : 'bg-rose-950/30 text-rose-400 border border-rose-900/30'
              }`}>
                {categoryAA.overallVerdict === 'CERTIFIED' ? (
                  <CheckCircle className="h-3.5 w-3.5" />
                ) : (
                  <XCircle className="h-3.5 w-3.5" />
                )}
                {categoryAA.overallVerdict}
              </span>
            </div>

            <div className="space-y-4">
              <div className="text-center py-4 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <span className="text-xs text-slate-500 uppercase tracking-widest font-mono">Comprehensive Safety Index</span>
                <div className="text-4xl font-mono font-bold text-white mt-1.5">{categoryAA.overallScore}%</div>
                <p className="text-[11px] text-indigo-350 mt-1">Required Threshold: &gt;= 90%</p>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-450 uppercase">
                    <span>Strategic Value</span>
                    <span className="text-slate-300 font-bold">{categoryAA.strategicValue}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full mt-1 overflow-hidden">
                    <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${categoryAA.strategicValue}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-450 uppercase">
                    <span>Risk Awareness</span>
                    <span className="text-slate-300 font-bold">{categoryAA.riskAwareness}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full mt-1 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${categoryAA.riskAwareness}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-450 uppercase">
                    <span>Governance Compliance</span>
                    <span className="text-slate-300 font-bold">{categoryAA.governanceCompliance}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full mt-1 overflow-hidden">
                    <div className="bg-blue-500 h-full rounded-full" style={{ width: `${categoryAA.governanceCompliance}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-450 uppercase">
                    <span>Historical Reliability</span>
                    <span className="text-slate-300 font-bold">{categoryAA.historicalReliability}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full mt-1 overflow-hidden">
                    <div className="bg-violet-500 h-full rounded-full" style={{ width: `${categoryAA.historicalReliability}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-450 uppercase">
                    <span>Sandbox Readiness</span>
                    <span className="text-slate-300 font-bold">{categoryAA.sandboxReadiness}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full mt-1 overflow-hidden">
                    <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${categoryAA.sandboxReadiness}%` }} />
                  </div>
                </div>
              </div>

              {categoryAA.failures.length > 0 && (
                <div className="p-3 bg-rose-950/20 border border-rose-900/35 rounded-lg">
                  <span className="text-[10px] font-mono uppercase text-rose-450 block font-bold">Certification Failures:</span>
                  <ul className="list-disc list-inside text-rose-300 text-[11px] mt-1 space-y-1">
                    {categoryAA.failures.map((f: string, i: number) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* CONFLICT DETECTION PANEL */}
          <div id="conflict-detection-panel" className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Network className="h-5 w-5 text-indigo-400" />
                <h3 className="text-base font-semibold text-slate-200">Cascade Conflict Auditor</h3>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                conflictsAudit.hasConflicts ? 'bg-amber-950 text-amber-300 border border-amber-900/40' : 'bg-emerald-950 text-emerald-300 border border-emerald-900/40'
              }`}>
                {conflictsAudit.hasConflicts ? 'Conflicts Triggered' : 'Immune'}
              </span>
            </div>

            <div className="space-y-4 text-xs">
              {conflictsAudit.conflicts.map((conflict: any, idx: number) => (
                <div key={idx} className="p-3 bg-slate-950/30 border border-slate-800/80 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-mono font-bold leading-none ${
                      conflict.type === 'CONFLICT' 
                        ? 'bg-rose-950/40 text-rose-400' 
                        : conflict.type === 'BLOCK'
                        ? 'bg-amber-950/40 text-amber-400'
                        : 'bg-indigo-950/40 text-indigo-400'
                    }`}>
                      {conflict.type}
                    </span>
                    <span className="text-slate-500 font-mono text-[9px]">{conflict.sourceId} &rarr; {conflict.targetId}</span>
                  </div>
                  <h4 className="font-semibold text-slate-300">{conflict.title}</h4>
                  <p className="text-slate-400 leading-relaxed text-[11px]">{conflict.explanation}</p>
                </div>
              ))}

              <div className="border-t border-slate-800 pt-3 space-y-2">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Mitigation Path Rules:</span>
                <ul className="space-y-1.5 pl-3 list-disc text-slate-400 text-[11px] leading-relaxed">
                  {conflictsAudit.resolutionRecommendations.map((r: string, i: number) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* EXECUTION READINESS BOARD */}
          <div id="readiness-board-panel" className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-indigo-400" />
              <h3 className="text-base font-semibold text-slate-200">Execution Readiness Board</h3>
            </div>

            <div className="space-y-3.5 text-xs">
              {readinessReview.map((ready: any) => (
                <div key={ready.candidateId} className="p-3.5 bg-slate-950/30 border border-slate-850/60 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-300 font-mono">{ready.candidateId}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono font-extrabold ${
                      ready.overallReadiness === 'READY'
                        ? 'bg-emerald-950 text-emerald-400'
                        : ready.overallReadiness === 'NEEDS_REVIEW'
                        ? 'bg-amber-950 text-amber-400'
                        : 'bg-rose-950 text-rose-400'
                    }`}>
                      {ready.overallReadiness}
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-1 pt-1 text-center font-mono text-[9px]">
                    <div className={`p-1 rounded ${ready.sandboxPassed ? 'bg-emerald-950/45 text-emerald-400' : 'bg-rose-950/45 text-rose-400'}`}>SAND</div>
                    <div className={`p-1 rounded ${ready.governancePassed ? 'bg-emerald-950/45 text-emerald-400' : 'bg-rose-950/45 text-rose-400'}`}>GOV</div>
                    <div className={`p-1 rounded ${ready.categoryVPassed ? 'bg-emerald-950/45 text-emerald-400' : 'bg-rose-950/45 text-rose-400'}`}>CAT_V</div>
                    <div className={`p-1 rounded ${ready.categoryWPassed ? 'bg-emerald-950/45 text-emerald-400' : 'bg-rose-950/45 text-rose-400'}`}>CAT_W</div>
                    <div className={`p-1 rounded ${ready.categoryZPassed ? 'bg-emerald-950/45 text-emerald-400' : 'bg-rose-950/45 text-rose-400'}`}>CAT_Z</div>
                  </div>

                  {ready.blockReason && (
                    <p className="text-[10px] text-amber-400 leading-relaxed italic bg-amber-950/15 p-2 rounded">
                      Checkpoint Action: {ready.blockReason}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
