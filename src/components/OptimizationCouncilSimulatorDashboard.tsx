import React, { useState, useEffect } from 'react';
import {
  Users,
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
  MessageSquare,
  Flame,
  CornerDownRight,
  TrendingDown,
  Info
} from 'lucide-react';

export default function OptimizationCouncilSimulatorDashboard() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activePackageId, setActivePackageId] = useState<string>('ALPHA');

  const fetchSimulationReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/self-optimization/council-simulator/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data);
      } else {
        setError('Failed to query multi-scenario simulation from M.10 API backend.');
      }
    } catch (err) {
      console.error(err);
      setError('System connection to Council Simulator lost.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSimulationReport();
  }, []);

  if (loading) {
    return (
      <div id="m10-loading" className="flex flex-col items-center justify-center p-12 text-slate-450 space-y-3">
        <RefreshCw className="h-8 w-8 animate-spin text-indigo-500" />
        <p className="text-sm font-mono tracking-widest uppercase animate-pulse">Assembling Simulated Delegate Assemblies...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div id="m10-error" className="p-8 bg-rose-950/20 border border-rose-900/40 rounded-xl text-center space-y-4">
        <AlertTriangle className="h-10 w-10 text-rose-500 mx-auto" />
        <h3 className="text-lg font-bold text-rose-300">Deliberative Sandbox Disconnected</h3>
        <p className="text-slate-400 max-w-lg mx-auto text-sm">{error || 'Unable to render council simulator data.'}</p>
        <button 
          onClick={fetchSimulationReport}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 transition text-white font-semibold rounded-lg text-xs"
        >
          Retry Assembly Simulation
        </button>
      </div>
    );
  }

  const { packages, projections, opinions, debates, consensus, categoryAB } = report;

  // Active dataset filtering
  const activePackage = packages.find((p: any) => p.packageId === activePackageId);
  const activeProjection = projections.find((p: any) => p.packageId === activePackageId);
  const activeOpinions = opinions.find((o: any) => o.packageId === activePackageId);
  const activeDebate = debates.find((d: any) => d.packageId === activePackageId);
  const activeConsensus = consensus.find((c: any) => c.packageId === activePackageId);

  return (
    <div id="council-simulator-container" className="space-y-8 animate-fadeIn">
      {/* SECTION HEADER CARD */}
      <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl relative overflow-hidden backdrop-blur-lg">
        <div className="absolute right-0 top-0 h-48 w-48 bg-teal-500/10 rounded-full blur-3xl -z-10" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-full text-xs font-mono font-bold tracking-wider">
              <Users className="h-3 w-3" /> PHASE M.10 — STRATEGIC DELIBERATION SIMULATOR
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
              Optimization Council Simulator
            </h1>
            <p className="text-slate-400 text-sm max-w-2xl">
              Model compound candidate strategies under Best, Expected, and Worst-Case macro-scenarios. Simulate objective department delegate votes and resolve architectural objections before deployment.
            </p>
          </div>

          <div className="flex gap-4">
            <button 
              onClick={fetchSimulationReport}
              className="p-2.5 bg-slate-800 hover:bg-slate-750 border border-slate-700/60 transition text-slate-300 rounded-lg text-sm cursor-pointer"
              title="Recalculate dynamic consensus metrics"
            >
              <RefreshCw className="h-4.5 w-4.5" />
            </button>
            <div className="border border-slate-800 px-5 py-2.5 rounded-xl bg-slate-950/40 text-center min-w-[125px]">
              <div className="text-xs font-mono text-slate-500 uppercase">Strategic Coherence</div>
              <div className="text-xl font-bold font-mono text-teal-400">{categoryAB.strategicCoherence}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* STRATEGY PACKAGE SELECTOR RAIL */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {packages.map((pkg: any) => {
          const isSelected = pkg.packageId === activePackageId;
          const proj = projections.find((p: any) => p.packageId === pkg.packageId);
          const cons = consensus.find((c: any) => c.packageId === pkg.packageId);

          return (
            <button
              key={pkg.packageId}
              onClick={() => setActivePackageId(pkg.packageId)}
              className={`text-left p-5 rounded-2xl border transition-all duration-300 cursor-pointer relative overflow-hidden flex flex-col justify-between min-h-[145px] ${
                isSelected
                  ? 'bg-gradient-to-br from-teal-950/20 to-slate-900 border-teal-500/40 shadow-lg shadow-teal-500/5'
                  : 'bg-slate-900/35 border-slate-800/80 hover:bg-slate-900/55 hover:border-slate-800'
              }`}
            >
              {isSelected && (
                <div className="absolute top-2 right-2 h-2 w-2 bg-teal-400 rounded-full" />
              )}
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-teal-400 font-bold tracking-wider">
                  STRATEGY {pkg.packageId}
                </span>
                <h3 className="text-sm font-semibold text-slate-100 line-clamp-1">{pkg.name}</h3>
                <p className="text-slate-450 text-[11px] line-clamp-2 mt-1 leading-relaxed">
                  {pkg.description}
                </p>
              </div>

              <div className="flex justify-between items-center border-t border-slate-800/60 pt-3 mt-3">
                <span className="text-[10px] font-mono text-slate-500">
                  Expected: <strong className="text-emerald-400 font-bold font-mono">+{proj?.expectedCase.projectedRoiPct}%</strong>
                </span>
                <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-mono font-bold leading-none ${
                  cons?.verdict === 'APPROVED'
                    ? 'bg-emerald-950/40 text-emerald-400'
                    : cons?.verdict === 'CONDITIONAL_APPROVED'
                    ? 'bg-amber-950/40 text-amber-400'
                    : 'bg-rose-950/40 text-rose-400'
                }`}>
                  {cons?.verdict.replace('_', ' ')}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* CORE WORKSPACE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT & CENTER AREAS — THE SELECTED PACKAGE DETAILS */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* PACKAGE METADATA AND SCENARIO SIMULATIONS */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800/60">
              <div className="space-y-1">
                <span className="text-[10px] text-teal-400 font-bold tracking-wider uppercase font-mono">
                  ACTIVE PACKAGE PREVIEW
                </span>
                <h2 className="text-lg font-bold text-slate-100">{activePackage.name}</h2>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500 block font-mono">Active Candidate Members:</span>
                <div className="flex gap-1.5 justify-end mt-1.5">
                  {activePackage.members.map((m: string) => (
                    <span key={m} className="px-2 py-0.5 bg-slate-950/80 text-teal-400 border border-slate-800 rounded font-mono text-[10px] font-bold">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* THREE MACRO SCENARIOS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* BEST CASE */}
              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-850/60 relative overflow-hidden">
                <div className="absolute right-2 top-2 text-[10px] text-emerald-400 font-mono tracking-widest uppercase font-bold">
                  Upside
                </div>
                <div className="text-[11px] font-mono text-slate-500 uppercase">BEST CASE</div>
                <div className="text-2xl font-bold font-mono text-emerald-400 mt-2">
                  +{activeProjection.bestCase.projectedRoiPct}%
                </div>
                <div className="text-xs text-slate-400 mt-2 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span>Stability:</span>
                    <span className="font-mono text-slate-300">{activeProjection.bestCase.residualStabilityPct}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hazards:</span>
                    <span className="font-mono text-slate-500">{activeProjection.bestCase.hazardRiskPct}%</span>
                  </div>
                </div>
              </div>

              {/* EXPECTED CASE */}
              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-850/60 relative overflow-hidden">
                <div className="absolute right-2 top-2 text-[10px] text-indigo-400 font-mono tracking-widest uppercase font-bold">
                  Central
                </div>
                <div className="text-[11px] font-mono text-slate-500 uppercase">EXPECTED CASE</div>
                <div className="text-2xl font-bold font-mono text-indigo-300 mt-2">
                  +{activeProjection.expectedCase.projectedRoiPct}%
                </div>
                <div className="text-xs text-slate-400 mt-2 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span>Stability:</span>
                    <span className="font-mono text-slate-300">{activeProjection.expectedCase.residualStabilityPct}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hazards:</span>
                    <span className="font-mono text-slate-500">{activeProjection.expectedCase.hazardRiskPct}%</span>
                  </div>
                </div>
              </div>

              {/* WORST CASE */}
              <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-850/60 relative overflow-hidden">
                <div className="absolute right-2 top-2 text-[10px] text-rose-400 font-mono tracking-widest uppercase font-bold">
                  Defensive
                </div>
                <div className="text-[11px] font-mono text-slate-500 uppercase">WORST CASE</div>
                <div className={`text-2xl font-bold font-mono mt-2 ${
                  activeProjection.worstCase.projectedRoiPct >= 0 ? 'text-slate-200' : 'text-rose-400'
                }`}>
                  {activeProjection.worstCase.projectedRoiPct >= 0 ? '+' : ''}
                  {activeProjection.worstCase.projectedRoiPct}%
                </div>
                <div className="text-xs text-slate-400 mt-2 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span>Stability:</span>
                    <span className="font-mono text-rose-350">{activeProjection.worstCase.residualStabilityPct}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hazards:</span>
                    <span className="font-mono text-rose-500">{activeProjection.worstCase.hazardRiskPct}%</span>
                  </div>
                </div>
              </div>

            </div>

            <div className="p-4 bg-slate-950/20 border border-slate-800/80 rounded-xl flex items-center gap-3.5 text-xs">
              <Info className="h-5 w-5 text-teal-400 shrink-0" />
              <p className="text-slate-400 leading-relaxed">
                Strategic analysis indicates that <strong className="text-slate-200">Strategy {activePackageId}</strong> demonstrates a worst-case robustness index of <strong className="text-teal-400 font-mono">{activeProjection.robustnessScore}%</strong>, heavily conditioned on structural alignment metrics.
              </p>
            </div>
          </div>

          {/* ADVERSARIAL DEBATE TRANSCRIPT */}
          <div id="debate-arena-panel" className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="h-5 w-5 text-indigo-400" />
                <h2 className="text-lg font-medium text-slate-200">Sovereign Debate Arena</h2>
              </div>
              {activeDebate.hasHeateDebate && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-rose-950/40 text-rose-400 border border-rose-900/40 rounded text-[10px] font-mono font-extrabold uppercase animate-pulse">
                  <Flame className="h-3 w-3" /> Conflict Warn
                </span>
              )}
            </div>

            <div className="space-y-4">
              {activeDebate.transcripts.map((exchange: any, idx: number) => {
                let badgeStyle = 'bg-slate-900 text-slate-400';
                if (exchange.stage === 'OBJECTION') badgeStyle = 'bg-rose-950/40 text-rose-400 border border-rose-900/20';
                else if (exchange.stage === 'COUNTER_ARGUMENT') badgeStyle = 'bg-teal-950/40 text-teal-400 border border-teal-950/20';
                else if (exchange.stage === 'MITIGATION') badgeStyle = 'bg-indigo-950/40 text-indigo-400 border border-indigo-950/20';

                return (
                  <div key={idx} className="flex gap-4 p-4 rounded-xl bg-slate-950/25 border border-slate-900 leading-relaxed">
                    <div className="text-2xl mt-0.5 shrink-0 select-none">
                      {exchange.roleIcon}
                    </div>
                    <div className="space-y-1.5 max-w-full">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-200">{exchange.speakerName}</span>
                        <span className="text-[10px] font-mono text-slate-500 uppercase">{exchange.speakerId}</span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase leading-none ${badgeStyle}`}>
                          {exchange.stage}
                        </span>
                      </div>
                      <p className="text-slate-400 text-xs md:text-sm">
                        {exchange.statement}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN — OPINIONS, CONSENSUS, CATEGORY AB CHECKPOINTS */}
        <div className="space-y-8">
          
          {/* CATEGORY AB CERTIFICATION PANEL */}
          <div id="category-ab-panel" className="bg-gradient-to-br from-teal-950/20 to-slate-900/40 border border-teal-900/30 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-teal-900/20">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-teal-400" />
                <h3 className="text-base font-semibold text-slate-200 font-display">Category AB Score</h3>
              </div>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase ${
                categoryAB.overallVerdict === 'CERTIFIED'
                  ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/30'
                  : 'bg-rose-950/30 text-rose-400 border border-rose-900/30'
              }`}>
                {categoryAB.overallVerdict}
              </span>
            </div>

            <div className="space-y-4">
              <div className="text-center py-4 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <span className="text-xs text-slate-500 uppercase tracking-widest font-mono">Strategic Coherence</span>
                <div className="text-4xl font-mono font-bold text-white mt-1.5">{categoryAB.overallScore}%</div>
                <p className="text-[11px] text-teal-355 mt-1">Required Threshold: &gt;= 90%</p>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-450 uppercase">
                    <span>Strategic Coherence</span>
                    <span className="text-slate-300 font-bold">{categoryAB.strategicCoherence}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full mt-1 overflow-hidden">
                    <div className="bg-teal-500 h-full rounded-full" style={{ width: `${categoryAB.strategicCoherence}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-450 uppercase">
                    <span>Conflict Immunity</span>
                    <span className="text-slate-300 font-bold">{categoryAB.conflictFreedom}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full mt-1 overflow-hidden">
                    <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${categoryAB.conflictFreedom}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-450 uppercase">
                    <span>Scenario Robustness</span>
                    <span className="text-slate-300 font-bold">{categoryAB.scenarioRobustness}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full mt-1 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${categoryAB.scenarioRobustness}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-450 uppercase">
                    <span>Consensus Quality</span>
                    <span className="text-slate-300 font-bold">{categoryAB.consensusQuality}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full mt-1 overflow-hidden">
                    <div className="bg-blue-500 h-full rounded-full" style={{ width: `${categoryAB.consensusQuality}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-450 uppercase">
                    <span>Regulatory Compliance</span>
                    <span className="text-slate-300 font-bold">{categoryAB.governanceCompliance}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full mt-1 overflow-hidden">
                    <div className="bg-violet-500 h-full rounded-full" style={{ width: `${categoryAB.governanceCompliance}%` }} />
                  </div>
                </div>
              </div>

              {categoryAB.failures.length > 0 && (
                <div className="p-3 bg-rose-950/20 border border-rose-900/35 rounded-lg">
                  <span className="text-[10px] font-mono uppercase text-rose-450 block font-bold">Certification Diagnostics:</span>
                  <ul className="list-disc list-inside text-rose-300 text-[11px] mt-1 space-y-1">
                    {categoryAB.failures.map((f: string, i: number) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* QUANTITATIVE CONSENSUS SCOREBOARD */}
          <div id="consensus-meter-panel" className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
              <Network className="h-5 w-5 text-indigo-400" />
              <h3 className="text-base font-semibold text-slate-200">Consensus Meter</h3>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-3 bg-slate-950/45 rounded-xl border border-slate-850/60">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Consensus Score</span>
                <span className="text-xl font-bold font-mono text-indigo-300 mt-1 block">
                  {activeConsensus.consensusScore}%
                </span>
              </div>
              <div className="p-3 bg-slate-950/45 rounded-xl border border-slate-850/60">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Risk Tension Rating</span>
                <span className={`text-xl font-bold font-mono mt-1 block ${
                  activeConsensus.riskTensionPct > 45 ? 'text-amber-400 font-extrabold' : 'text-slate-300'
                }`}>
                  {activeConsensus.riskTensionPct}%
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs pt-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Positive/Conditional Ratify:</span>
                <span className="font-mono text-slate-300">{activeConsensus.approvalRatioPct}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Compliance Veto Count:</span>
                <span className={`font-mono font-bold ${activeConsensus.vetoCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {activeConsensus.vetoCount} VETOES
                </span>
              </div>
            </div>
          </div>

          {/* INDIVIDUAL DELEGATE OPINION ROLL */}
          <div id="delegate-opinions-panel" className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-indigo-400" />
              <h3 className="text-base font-semibold text-slate-200">Department Positions</h3>
            </div>

            <div className="space-y-4 text-xs">
              {activeOpinions.opinions.map((op: any) => (
                <div key={op.delegateId} className="p-3.5 bg-slate-950/30 border border-slate-850/50 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{op.avatar}</span>
                      <div>
                        <span className="font-bold text-slate-200 block leading-tight">{op.name}</span>
                        <span className="text-[9px] text-slate-500 uppercase font-mono tracking-wider">{op.delegateId} DELEGATE</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold leading-none ${
                      op.vote === 'APPROVE'
                        ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30'
                        : op.vote === 'CONDITIONAL_APPROVE'
                        ? 'bg-amber-950/30 text-amber-400 border border-amber-900/35'
                        : 'bg-rose-950/40 text-rose-400 border border-rose-900/20'
                    }`}>
                      {op.vote.replace('_', ' ')}
                    </span>
                  </div>

                  <p className="text-slate-400 leading-relaxed text-[11px] font-sans">
                    {op.reasoning}
                  </p>

                  <div className="flex justify-between items-center text-[10px] font-mono border-t border-slate-900 pt-2.5 mt-2 text-slate-500">
                    <span>Focus: <strong className="text-slate-350">{op.focusMetric}</strong></span>
                    <span>Confidence: <strong className="text-slate-350">{op.confidence}%</strong></span>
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
