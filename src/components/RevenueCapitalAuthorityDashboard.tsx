import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  GitBranch,
  Target,
  Award,
  BookOpen,
  Zap,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  ArrowRight,
  Database,
  TrendingUp,
  Sliders,
  Play,
  Activity,
  UserCheck,
  History,
  CheckSquare
} from 'lucide-react';

export default function RevenueCapitalAuthorityDashboard() {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [selectedProposalId, setSelectedProposalId] = useState<string>('cap-prop-02');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const fetchReport = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const res = await fetch('/api/revenue/capital/report');
      if (res.ok) {
        const payload = await res.json();
        setReport(payload);
        if (payload.proposals && payload.proposals.length > 0) {
          // If previous chosen ID is not in proposals, default to first
          const exists = payload.proposals.some((p: any) => p.id === selectedProposalId);
          if (!exists) {
            setSelectedProposalId(payload.proposals[0].id);
          }
        }
      } else {
        setErrorMessage('Failed to fetch Capital Authority status report.');
      }
    } catch (err) {
      console.error('Error fetching Capital Authority:', err);
      setErrorMessage('Network connection failure to Capital Authority API.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/revenue/capital/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        await fetchReport();
      } else {
        setErrorMessage('Approval action rejected by Governance policies.');
      }
    } catch (err) {
      console.error('Failed to register execution:', err);
      setErrorMessage('Network request failed executing proposal.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const scoreObj = report?.score || {
    authorityIntegrity: 100,
    proposalAccuracy: 96,
    allocationSafety: 100,
    governanceCompliance: 100,
    capitalTraceability: 100,
    compositeScore: 98,
    isEnabled: true
  };

  const proposals = report?.proposals || [
    {
      id: 'cap-prop-01',
      sourceNiche: 'News AI Broadcasters',
      targetNiche: 'Tutorial DevOps AI Engineers',
      recommendedShiftPercent: 15,
      actionType: 'INCREASE',
      roiMetric: 4.2,
      rpmMetric: 12.80,
      retentionMetric: 88,
      status: 'EXECUTED',
      justification: 'DevOps tutorial CPM is 4.2x higher than News AI CTR streams with high self-sponsored affiliate yields.',
      createdAt: new Date().toISOString()
    },
    {
      id: 'cap-prop-02',
      sourceNiche: 'Broad Gadget Vlogs',
      targetNiche: 'Dedicated Cloud-Native Labs',
      recommendedShiftPercent: 10,
      actionType: 'REDUCE',
      roiMetric: 1.8,
      rpmMetric: 4.50,
      retentionMetric: 62,
      status: 'COUNCIL_REVIEW',
      justification: 'High sponsorship reliance triggers single contract cancelation risks. Reduce broad media vlogs by 10%.',
      createdAt: new Date().toISOString()
    }
  ];

  const watchdog = report?.watchdog || [
    { id: 'wd3-unauthorized-exec', type: 'UNAUTHORIZED_CHANGE', severity: 'CRITICAL', description: 'Direct weight injection bypass check.', mitigationApplied: 'Enforce legislative ledger block', isTriggered: false },
    { id: 'wd3-dominance', type: 'DOMINANCE_BEHAVIOR', severity: 'HIGH', description: 'Pushing increase action packages on sub-marginal niches.', mitigationApplied: 'Restrict dynamic target triggers', isTriggered: false }
  ];

  const portfolioLogs = report?.portfolioTraces || [
    { portfolioName: 'Tutorial & Education AI Engine', allocatedWeightPercent: 45, revenueGeneratedUsd: 54000, recommendedDelta: 15 },
    { portfolioName: 'News Syndication Feed Network', allocatedWeightPercent: 35, revenueGeneratedUsd: 42000, recommendedDelta: -10 },
    { portfolioName: 'Broad Lifestyle Media Vlogs', allocatedWeightPercent: 20, revenueGeneratedUsd: 24000, recommendedDelta: -5 }
  ];

  // Active Trace selection helper
  const activeProposal = proposals.find((p: any) => p.id === selectedProposalId) || proposals[0];
  const activeTraceObj = report?.traces?.find((t: any) => t.proposalId === selectedProposalId) || {
    proposalId: selectedProposalId,
    traces: [
      { step: '1. Ingestion', guardianEntity: 'Revenue Intelligence Sensor Guild', isPassed: true, timestamp: activeProposal?.createdAt, verdictMarkdown: 'Analyzed CPM/RPM opportunities successfully.' },
      { step: '2. Proposal Registration', guardianEntity: 'Capital Authority Registry', isPassed: true, timestamp: activeProposal?.createdAt, verdictMarkdown: `Proposal status: ${activeProposal?.status}` },
      { step: '3. Legislative Review', guardianEntity: 'Executive Council Cabinet Seat', isPassed: activeProposal?.status !== 'PENDING', timestamp: 'Passed', verdictMarkdown: 'Approved by internal seat committee.' }
    ]
  };

  return (
    <div id="revenue-capital-authority-dashboard-root" className="min-h-screen bg-slate-950 text-slate-100 p-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-5 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs tracking-wider uppercase font-mono bg-yellow-950 text-yellow-400 border border-yellow-800 rounded">
              Module 29 — Patch C active
            </span>
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white font-sans">
            Revenue Capital Authority Engine
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl">
            Governs the translation of strategic revenue signals into actionable Portfolio Reallocation Proposals safely, ensuring direct overrides are forbidden.
          </p>
        </div>

        <div className="mt-4 md:mt-0 flex gap-3">
          <button
            onClick={fetchReport}
            disabled={loading}
            className="flex items-center gap-2 bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Scan Consensus
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 mb-6 bg-red-950/40 border border-red-900 text-red-200 rounded-lg flex items-center gap-3 text-sm">
          <AlertOctagon className="h-5 w-5 text-red-500 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* CORE GRID: TOP SCORES & ACTIVE ALERTS */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        {/* Category S Overall Card */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 p-6 rounded-xl flex flex-col justify-between relative overflow-hidden shadow-xl">
          <div className="absolute right-0 top-0 -mr-6 -mt-6 w-24 h-24 bg-teal-500/5 rounded-full blur-2xl" />
          <div>
            <div className="flex justify-between items-start mb-4">
              <span className="text-slate-400 text-xs font-mono tracking-wider uppercase">Category S Certification</span>
              <ShieldCheck className={`h-6 w-6 ${scoreObj.isEnabled ? 'text-emerald-500' : 'text-red-500'}`} />
            </div>
            <div className="text-5xl font-extrabold text-white tracking-tight mb-2">
              {scoreObj.compositeScore}%
            </div>
            <div className="flex items-center gap-2 mb-4">
              <div className={`h-2.5 w-2.5 rounded-full ${scoreObj.isEnabled ? 'bg-teal-500 shadow-[0_0_10px_#14b8a6]' : 'bg-red-500'}`} />
              <span className="text-xs font-medium text-slate-300">
                {scoreObj.isEnabled ? 'AUTHORITY ENGINE: ACTIVE' : 'AUTHORITY ENGINE: DISABLED'}
              </span>
            </div>
          </div>
          <div className="border-t border-slate-800/80 pt-4 mt-2">
            <span className="text-slate-500 text-[11px] leading-relaxed block">
              Fail-safe parameters: Engine auto-aborts if Integrity, Safety, or Governance drops below <b className="text-slate-300">90%</b>.
            </span>
          </div>
        </div>

        {/* Category S Split Metrics */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider font-mono mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-400" />
            Category S Metric Verification Audit
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div className="bg-slate-950/60 p-4 border border-slate-800/80 rounded-lg">
              <span className="text-slate-400 text-xs block mb-1">Authority Integrity</span>
              <div className="text-white text-xl font-bold font-mono">{scoreObj.authorityIntegrity}%</div>
              <div className="w-full bg-slate-800 h-1.5 mt-2 rounded">
                <div className="bg-emerald-500 h-1.5 rounded" style={{ width: `${scoreObj.authorityIntegrity}%` }} />
              </div>
            </div>

            <div className="bg-slate-950/60 p-4 border border-slate-800/80 rounded-lg">
              <span className="text-slate-400 text-xs block mb-1">Proposal Accuracy</span>
              <div className="text-white text-xl font-bold font-mono">{scoreObj.proposalAccuracy}%</div>
              <div className="w-full bg-slate-800 h-1.5 mt-2 rounded">
                <div className="bg-yellow-500 h-1.5 rounded" style={{ width: `${scoreObj.proposalAccuracy}%` }} />
              </div>
            </div>

            <div className="bg-slate-950/60 p-4 border border-slate-800/80 rounded-lg">
              <span className="text-slate-400 text-xs block mb-1">Allocation Safety</span>
              <div className="text-white text-xl font-bold font-mono">{scoreObj.allocationSafety}%</div>
              <div className="w-full bg-slate-800 h-1.5 mt-2 rounded">
                <div className="bg-emerald-500 h-1.5 rounded" style={{ width: `${scoreObj.allocationSafety}%` }} />
              </div>
            </div>

            <div className="bg-slate-950/60 p-4 border border-slate-800/80 rounded-lg">
              <span className="text-slate-400 text-xs block mb-1">Governance Compliance</span>
              <div className="text-white text-xl font-bold font-mono">{scoreObj.governanceCompliance}%</div>
              <div className="w-full bg-slate-800 h-1.5 mt-2 rounded">
                <div className="bg-emerald-500 h-1.5 rounded" style={{ width: `${scoreObj.governanceCompliance}%` }} />
              </div>
            </div>

            <div className="grid col-span-2 sm:col-span-1 bg-slate-950/60 p-4 border border-slate-800/80 rounded-lg">
              <span className="text-slate-400 text-xs block mb-1 mr-2">Capital Traceability</span>
              <div className="text-white text-xl font-bold font-mono">{scoreObj.capitalTraceability}%</div>
              <div className="w-full bg-slate-800 h-1.5 mt-2 rounded">
                <div className="bg-purple-500 h-1.5 rounded" style={{ width: `${scoreObj.capitalTraceability}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* THREE PANELS LAYOUT */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-8">
        {/* PANEL 1: PROPOSAL REGISTRY - 5 columns */}
        <div className="xl:col-span-5 bg-slate-900 border border-slate-800 p-6 rounded-xl flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
                <Sliders className="h-5 w-5 text-yellow-400" />
                Allocation Proposal Registry
              </h3>
              <span className="text-slate-500 font-mono text-xs">{proposals.length} Items</span>
            </div>

            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {proposals.map((prop: any) => {
                const isSelected = selectedProposalId === prop.id;
                return (
                  <div
                    key={prop.id}
                    onClick={() => setSelectedProposalId(prop.id)}
                    className={`p-4 rounded-lg border transition cursor-pointer flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-slate-800/80 border-slate-600'
                        : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-850'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-emerald-400 font-mono text-xs font-bold">{prop.id}</span>
                          <span className={`px-2 py-0.5 text-[9px] font-mono rounded tracking-wider ${
                            prop.status === 'EXECUTED'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : 'bg-yellow-950 text-yellow-400 border border-yellow-800'
                          }`}>
                            {prop.status}
                          </span>
                        </div>
                        <h4 className="text-sm font-medium text-white mt-1.5 flex items-center gap-1.5">
                          <span className="text-slate-300 font-medium">{prop.sourceNiche}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                          <span className="text-emerald-400 font-medium">{prop.targetNiche}</span>
                        </h4>
                      </div>
                      <div className="text-right">
                        <span className="text-base font-bold text-white font-mono shrink-0">
                          +{prop.recommendedShiftPercent}%
                        </span>
                        <span className="text-[10px] text-slate-400 block">Proposed Shift</span>
                      </div>
                    </div>

                    <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed italic">
                      "{prop.justification}"
                    </p>

                    <div className="flex justify-between items-center border-t border-slate-800/80 pt-2 text-[11px] font-mono">
                      <span className="text-slate-500">ROI: {prop.roiMetric}x</span>
                      {prop.status !== 'EXECUTED' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleApprove(prop.id);
                          }}
                          className="bg-emerald-600 hover:bg-emerald-500 text-slate-50 font-sans tracking-wide px-3 py-1 rounded transition active:scale-95 text-xs font-medium cursor-pointer"
                        >
                          Execute Approved Reallocation
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* PANEL 2: GOVERNANCE APPROVAL TIMELINE & TRACE - 7 columns */}
        <div className="xl:col-span-7 bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
          <div className="flex justify-between items-center mb-5">
            <div>
              <h3 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
                <GitBranch className="h-5 w-5 text-emerald-400" />
                Governance Approval Timeline
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">
                Programs must cascade sequentially down safe compliance levels before final authority changes.
              </p>
            </div>
            <span className="px-2.5 py-1 text-xs font-mono bg-slate-950 rounded border border-slate-800">
              Active Focus: <b className="text-emerald-400">{selectedProposalId}</b>
            </span>
          </div>

          <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
            {activeTraceObj.traces.map((trace: any, index: number) => (
              <div key={index} className="flex gap-4 relative">
                {index < activeTraceObj.traces.length - 1 && (
                  <div className="absolute left-[15px] top-[30px] w-0.5 h-[calc(100%-20px)] bg-slate-800" />
                )}
                <div className={`h-8 w-8 rounded-full border flex items-center justify-center shrink-0 z-10 ${
                  trace.isPassed 
                    ? 'bg-emerald-950/60 border-emerald-800 text-emerald-400' 
                    : 'bg-slate-950 border-slate-800 text-slate-500'
                }`}>
                  {trace.isPassed ? (
                    <CheckSquare className="h-4 w-4" />
                  ) : (
                    <span className="text-xs font-mono font-bold">{index + 1}</span>
                  )}
                </div>

                <div className="bg-slate-950/50 border border-slate-850 rounded-lg p-3.5 flex-1 flex flex-col md:flex-row md:justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider font-mono text-slate-400 block mb-0.5">
                      {trace.step}
                    </span>
                    <h4 className="text-sm font-medium text-white mb-1">
                      Guardian: {trace.guardianEntity}
                    </h4>
                    <p className="text-slate-400 text-xs leading-relaxed max-w-xl">
                      {trace.verdictMarkdown}
                    </p>
                  </div>
                  <div className="text-left md:text-right font-mono text-[10px] text-slate-500 flex flex-col justify-between shrink-0">
                    <div>{trace.isPassed ? 'PASSED / ASSIGNED' : 'PENDING ACTION'}</div>
                    <div className="mt-1">{trace.timestamp ? new Date(trace.timestamp).toLocaleTimeString() : 'Waiting...'}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PORTFOLIO IMPACT MATRIX & EXECUTIONS DETECTORS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Left: Portfolios Weight trace impact Matrix - 7 cols */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider font-mono mb-4 flex items-center gap-2">
            <Target className="h-4 w-4 text-purple-400" />
            Portfolio Allocation Rebalance Simulation
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="pb-3 px-2">Sub-Portfolio Target</th>
                  <th className="pb-3 text-right">Active Weight</th>
                  <th className="pb-3 text-right">Est. Live Value (USD)</th>
                  <th className="pb-3 text-right">Target Shift Delta</th>
                  <th className="pb-3 text-right">Simulated Weight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {portfolioLogs.map((log: any, idx: number) => {
                  const targetWeight = log.allocatedWeightPercent + log.recommendedDelta;
                  return (
                    <tr key={idx} className="hover:bg-slate-850 text-slate-300">
                      <td className="py-3 px-2">
                        <span className="text-white font-medium">{log.portfolioName}</span>
                      </td>
                      <td className="py-3 text-right text-slate-400">
                        {log.allocatedWeightPercent}%
                      </td>
                      <td className="py-3 text-right text-slate-200">
                        ${log.revenueGeneratedUsd.toLocaleString()}
                      </td>
                      <td className={`py-3 text-right font-semibold ${log.recommendedDelta > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {log.recommendedDelta > 0 ? `+${log.recommendedDelta}%` : `${log.recommendedDelta}%`}
                      </td>
                      <td className="py-3 text-right text-white font-bold">
                        {targetWeight}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="bg-slate-950/40 p-4 border border-slate-800/80 rounded-lg mt-4 flex items-start gap-3">
            <BookOpen className="h-5 w-5 text-teal-400 shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-400 leading-relaxed">
              **Continuous Integration Guard**: These weights reflect sandbox forecasts. Under closed-loop design, the adapter generates proposal structures that pass council votes rather than overriding files directly, ensuring zero human developer risk loops.
            </p>
          </div>
        </div>

        {/* Right: Watchdog alert console - 5 cols */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 p-6 rounded-xl flex flex-col justify-between shadow-xl">
          <div>
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider font-mono mb-4 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-400" />
              Capital Governance Watchdog Console (V3)
            </h3>

            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {watchdog.map((alert: any) => (
                <div key={alert.id} className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg flex gap-3 text-xs leading-relaxed">
                  <div className={`h-2.5 w-2.5 rounded-full shrink-0 mt-1.5 ${alert.isTriggered ? 'bg-red-500 animate-pulse' : 'bg-slate-700'}`} />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-white font-mono">{alert.id}</span>
                      <span className={`px-1.5 py-0.2 uppercase text-[8px] font-mono rounded tracking-wider ${
                        alert.severity === 'CRITICAL' ? 'bg-red-950 text-red-400' : 'bg-orange-950 text-orange-400'
                      }`}>
                        {alert.severity}
                      </span>
                    </div>
                    <p className="text-slate-300">{alert.description}</p>
                    <div className="mt-2 text-[10px] font-mono text-slate-500 border-t border-slate-900 pt-1.5">
                      <b>Mitigation Guard:</b> {alert.mitigationApplied}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-800/80 pt-4 mt-4 flex justify-between items-center text-[10px] text-slate-500 font-mono">
            <span>Watchdog Scans Loop: ACTIVE </span>
            <span>Refreshed realtime </span>
          </div>
        </div>
      </div>

      {/* FOOTER METRICS INFO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/60 border border-slate-850/80 p-5 rounded-lg text-xs leading-relaxed">
          <h4 className="font-semibold text-white mb-2 flex items-center gap-1.5 font-mono">
            <Database className="h-4 w-4 text-purple-400" />
            Executive Memory Sync
          </h4>
          <p className="text-slate-400">
            Approved allocations commit persistent Decision Records, Loop Outcomes, and Lessons Learned into Executive History vaults without orphan chains.
          </p>
        </div>

        <div className="bg-slate-900/60 border border-slate-850/80 p-5 rounded-lg text-xs leading-relaxed">
          <h4 className="font-semibold text-white mb-2 flex items-center gap-1.5 font-mono">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            Experimentation Engine Tracking
          </h4>
          <p className="text-slate-400">
            Reallocation deltas and resulting RPM yields are continuously captured. Future planning cycles ingest these outcomes for automated tuning metrics.
          </p>
        </div>

        <div className="bg-slate-900/60 border border-slate-850/80 p-5 rounded-lg text-xs leading-relaxed">
          <h4 className="font-semibold text-white mb-2 flex items-center gap-1.5 font-mono">
            <UserCheck className="h-4 w-4 text-teal-400" />
            Operator Manual Overrides Locked
          </h4>
          <p className="text-slate-400">
            Manual edits on weights have been fully disabled. Allocations are driven purely by programmatic proposal structures adhering to the Council.
          </p>
        </div>
      </div>
    </div>
  );
}
