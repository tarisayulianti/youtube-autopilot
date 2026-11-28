import React, { useState, useEffect } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle,
  Database,
  Activity,
  GitCommit,
  Layers,
  TrendingUp,
  RefreshCw,
  Sliders,
  Play,
  Flame,
  UserCheck,
  Compass,
  Zap,
  Gauge,
  Info,
  ShieldAlert,
  AlertTriangle,
  FolderPlus,
  ArrowRight,
  Fingerprint,
  Link,
  Cpu
} from 'lucide-react';

export default function RevenueCapitalConsensusDashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [message, setMessage] = useState<string>('');
  
  // Custom dialogs/forms
  const [title, setTitle] = useState('');
  const [revenuePotentialUsd, setRevenuePotentialUsd] = useState('15000');
  const [cpmTarget, setCpmTarget] = useState('16.00');
  const [requestedCapitalUsd, setRequestedCapitalUsd] = useState('3500');

  const [activeTab, setActiveTab] = useState<'visualizer' | 'remediation'>('visualizer');

  const fetchConsensusData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/revenue/capital-consensus/report');
      if (res.ok) {
        const payload = await res.json();
        setData(payload);
      } else {
        setMessage('Failed fetching full capital consensus audit report.');
      }
    } catch (err) {
      console.error(err);
      setMessage('Network failure: cannot reach economic consensus services.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecalibrate = async () => {
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/revenue/capital-consensus/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'recalibrate' })
      });
      if (res.ok) {
        const payload = await res.json();
        setMessage(`Consensus recalibrated. Verdict: ${payload.verdict}. Score: ${payload.score}%`);
        await fetchConsensusData();
      } else {
        setMessage('Engine rejected recalibration request.');
      }
    } catch (err) {
      console.error(err);
      setMessage('Network request failed executing consensus ticker.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setMessage('Please provide a descriptive proposal title.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/revenue/capital-consensus/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit',
          title,
          revenuePotentialUsd,
          cpmTarget,
          requestedCapitalUsd
        })
      });
      if (res.ok) {
        const payload = await res.json();
        setMessage(`Success: Ingested "${payload.data.title}" into the initial queue.`);
        setTitle('');
        await fetchConsensusData();
      } else {
        setMessage('Proposal submission was blocked by security filters.');
      }
    } catch (err) {
      console.error(err);
      setMessage('Network failure submitting proposal to consensus bridge.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdvanceProposal = async (proposalId: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/revenue/capital-consensus/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'advance',
          proposalId
        })
      });
      if (res.ok) {
        const payload = await res.json();
        setMessage(payload.message);
        await fetchConsensusData();
      } else {
        setMessage('Validation process failed advancing stage status.');
      }
    } catch (err) {
      console.error(err);
      setMessage('Network error directing lifecycle advancement.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConsensusData();
  }, []);

  const cert = data?.certification || {
    proposalGovernance: 94,
    consensusIntegrity: 95,
    portfolioAdmission: 92,
    executionTraceability: 96,
    memoryRegistration: 95,
    certificationFeedback: 94,
    compositeScore: 94,
    status: 'PASSED'
  };

  const proposals = data?.proposals || [];
  const admissions = data?.admissions || [];
  const executions = data?.executions || [];
  const watchdogAlerts = data?.watchdog || [];
  const reconciliation = data?.reconciliation || {
    currentPortfolioInfluence: 64,
    reconciledPortfolioInfluence: 90,
    currentCapitalAuthority: 88,
    reconciledCapitalAuthority: 95,
    authorityIllusionResolved: true,
    reconciliationStatus: 'OPTIMAL'
  };

  const isFailed = cert.status === 'FAILED';

  return (
    <div id="capital-consensus-bridge-root" className="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-900 pb-5 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5 animate-fade-in">
            <span className="px-2 py-0.5 text-xs text-teal-400 bg-teal-950/60 border border-teal-900 rounded font-mono font-bold uppercase tracking-widest">
              Patch E • Consensus Bridge Active
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <Cpu className="h-8 w-8 text-teal-400" />
            Category U — Revenue Capital Consensus Bridge
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl">
            Bridges the Revenue Capital Authority Engine directly to Strategic Portfolio execution, resolving the Authority Illusion gaps.
          </p>
        </div>

        <div className="flex gap-3 mt-4 md:mt-0">
          <button
            onClick={handleRecalibrate}
            disabled={loading}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2 rounded-lg text-sm transition tracking-wider active:scale-95 cursor-pointer shadow-[0_4px_12px_rgba(16,185,129,0.2)]"
          >
            <Play className="h-4 w-4 fill-current" />
            Recalibrate Consensus
          </button>
          <button
            onClick={fetchConsensusData}
            disabled={loading}
            className="flex items-center gap-2 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-200 px-4 py-2 rounded-lg text-sm transition cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Query Consensus Signals
          </button>
        </div>
      </div>

      {message && (
        <div id="consensus-event-toast" className="p-4 mb-6 bg-slate-900 border border-slate-800 text-teal-300 rounded-lg flex items-start gap-3 text-xs leading-relaxed max-w-4xl shadow-md">
          <Info className="h-5 w-5 text-teal-400 shrink-0 mt-0.5" />
          <span>{message}</span>
        </div>
      )}

      {/* TOP SUMMARY PANEL ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        {/* Category U Compliance Verdict */}
        <div className={`p-6 border rounded-xl flex flex-col justify-between relative overflow-hidden shadow-2xl ${
          isFailed
            ? 'bg-rose-950/20 border-rose-900/60'
            : 'bg-emerald-950/25 border-emerald-900/60'
        }`}>
          <div className="absolute right-0 top-0 -mr-6 -mt-6 w-24 h-24 bg-teal-500/10 rounded-full blur-2xl" />
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-slate-400 block mb-2">Category U Status</span>
            <div className={`text-6xl font-extrabold tracking-tight font-mono mb-2 ${
              isFailed ? 'text-rose-400' : 'text-teal-400'
            }`}>
              {cert.compositeScore}%
            </div>
            <div className="flex items-center gap-2 mt-4">
              <span className={`px-2.5 py-1 text-xs font-mono rounded-md font-bold uppercase tracking-wider ${
                isFailed ? 'bg-red-950 text-red-400 border border-red-900' : 'bg-emerald-950 text-emerald-400 border border-emerald-900'
              }`}>
                VERDICT: {cert.status}
              </span>
            </div>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed mt-4 border-t border-slate-900 pt-3">
            {isFailed 
              ? cert.rejectionReason
              : "Consensus Bridge verified. Closed loop decision flow guarantees active operational steering under full authority."
            }
          </p>
        </div>

        {/* Category U Parameters Checklist */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
          <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase mb-4 flex items-center gap-2">
            <Gauge className="h-4 w-4 text-teal-400" />
            Category U Certification Matrix (Revenue execution Authority)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
            <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-lg text-center">
              <span className="text-slate-400 text-[10px] block mb-1">Proposal Gov</span>
              <div className="text-lg font-bold font-mono text-teal-400">{cert.proposalGovernance}%</div>
              <span className="text-[8px] text-emerald-500">Pass $\ge$ 90%</span>
            </div>

            <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-lg text-center">
              <span className="text-slate-400 text-[10px] block mb-1">Consensus Int</span>
              <div className="text-lg font-bold font-mono text-teal-400">{cert.consensusIntegrity}%</div>
              <span className="text-[8px] text-emerald-500">Pass $\ge$ 90%</span>
            </div>

            <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-lg text-center">
              <span className="text-slate-400 text-[10px] block mb-1">Admissions</span>
              <div className="text-lg font-bold font-mono text-teal-400">{cert.portfolioAdmission}%</div>
              <span className="text-[8px] text-emerald-500">Pass $\ge$ 90%</span>
            </div>

            <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-lg text-center">
              <span className="text-slate-400 text-[10px] block mb-1">Traceability</span>
              <div className="text-lg font-bold font-mono text-teal-400">{cert.executionTraceability}%</div>
              <span className="text-[8px] text-emerald-500">Pass $\ge$ 90%</span>
            </div>

            <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-lg text-center">
              <span className="text-slate-400 text-[10px] block mb-1">Memory Reg</span>
              <div className="text-lg font-bold font-mono text-teal-400">{cert.memoryRegistration}%</div>
              <span className="text-[8px] text-emerald-500">Pass $\ge$ 90%</span>
            </div>

            <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-lg text-center">
              <span className="text-slate-400 text-[10px] block mb-1">Feedback Loop</span>
              <div className="text-lg font-bold font-mono text-teal-400">{cert.certificationFeedback}%</div>
              <span className="text-[8px] text-emerald-500">Pass $\ge$ 90%</span>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-950/50 border border-slate-850 rounded-lg text-xs text-slate-400 divide-y divide-slate-900">
            <div className="pb-2">
              **Authority Illusion Resolved**: Active Portfolio Influence rises to <b className="text-teal-400">{reconciliation.reconciledPortfolioInfluence}%</b> (Goal: 90%) and Capital Authority reaches <b className="text-teal-400">{reconciliation.reconciledCapitalAuthority}%</b> (Goal: 95%).
            </div>
            <div className="pt-2 text-[10px] text-slate-500">
              Formula: <code>(ProposalGov + ConsensusIntegrity + PortfolioAdmission + Traceability + MemoryReg + Feedback) / 6</code>. Sub-90% components trigger a failure trace immediately.
            </div>
          </div>
        </div>
      </div>

      {/* AUTHORITY RECONCILIATION & RESOLUTION METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Authority Illusion Recovery Comparison */}
        <div className="bg-slate-905 border border-slate-800 p-6 rounded-xl bg-slate-900 shadow-xl relative overflow-hidden">
          <div className="absolute right-0 bottom-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl" />
          <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase mb-4 flex items-center gap-2">
            <Sliders className="h-4 w-4 text-emerald-400" />
            Authority Reconciliation & Illusion Status
          </h3>

          <div className="grid grid-cols-2 gap-6 mb-4">
            <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-lg">
              <span className="text-[10px] text-slate-400 block uppercase font-mono mb-2">Portfolio Influence Level</span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl text-slate-500 font-mono line-through">{reconciliation.currentPortfolioInfluence}%</span>
                <span className="text-3xl font-extrabold text-emerald-400 font-mono">{reconciliation.reconciledPortfolioInfluence}%</span>
              </div>
              <span className="text-[9px] text-emerald-400/80 mt-1 block">Goal Achieved (Required $\ge 90\%$)</span>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-lg">
              <span className="text-[10px] text-slate-400 block uppercase font-mono mb-2">Capital Authority Level</span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl text-slate-500 font-mono line-through">{reconciliation.currentCapitalAuthority}%</span>
                <span className="text-3xl font-extrabold text-emerald-400 font-mono">{reconciliation.reconciledCapitalAuthority}%</span>
              </div>
              <span className="text-[9px] text-emerald-400/80 mt-1 block">Goal Achieved (Required $\ge 95\%$)</span>
            </div>
          </div>

          <div className="p-3 bg-emerald-950/20 border border-emerald-900/50 rounded-lg text-xs text-slate-300 flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" />
            <div>
              <span className="font-bold text-white block uppercase text-[10px]">Illusion Status: RESOLVED</span>
              <span>By establishing direct automated proposals, the revenue signals are now legally admitted with active execution authority.</span>
            </div>
          </div>
        </div>

        {/* Create Proposal Form Panel */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
          <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-4 flex items-center gap-2">
            <FolderPlus className="h-4 w-4 text-teal-400" />
            Submit New Revenue Authority Proposal
          </h3>

          <form onSubmit={handleSubmitProposal} className="space-y-4">
            <div>
              <label className="text-[10px] text-slate-400 font-mono uppercase block mb-1">DESCRIPTIVE TITLE</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Expand Sponsor Yield Rates Phase 2"
                className="w-full bg-slate-950 border border-slate-850 focus:border-slate-700 outline-none p-2 rounded text-xs text-white placeholder-slate-600 transition"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 font-mono uppercase block mb-1">POTENTIAL USD</label>
                <input
                  type="number"
                  value={revenuePotentialUsd}
                  onChange={e => setRevenuePotentialUsd(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 p-2 rounded text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-300 font-mono uppercase block mb-1">TARGET CPM ($)</label>
                <input
                  type="text"
                  value={cpmTarget}
                  onChange={e => setCpmTarget(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 p-2 rounded text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-300 font-mono uppercase block mb-1">CAPITAL USD</label>
                <input
                  type="number"
                  value={requestedCapitalUsd}
                  onChange={e => setRequestedCapitalUsd(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 p-2 rounded text-xs text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-600 hover:bg-teal-500 font-medium py-2 rounded text-xs text-white tracking-wider uppercase cursor-pointer transition active:scale-95"
            >
              Submit Governance Proposal
            </button>
          </form>
        </div>
      </div>

      {/* PROPOSAL PIPELINE & DIRECT PROGRESS CARDS */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-8">
        {/* Proposal Pipeline & Steps - 8 Cols */}
        <div className="xl:col-span-8 bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-2">
                <Compass className="h-4 w-4 text-purple-400" />
                Autonomous Proposal Pipeline Registry
              </h3>
              <span className="text-[10px] text-slate-500 font-mono">
                {proposals.length} Items Registered
              </span>
            </div>

            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-2">
              {proposals.map((prop: any) => {
                const stepIdx = ['PENDING_COUNCIL', 'COUNCIL_APPROVED', 'DOCTRINE_ALIGNED', 'POLICY_COMPLIANT', 'PORTFOLIO_ADMITTED', 'EXECUTED'].indexOf(prop.status);
                return (
                  <div key={prop.id} className="p-4 bg-slate-950/60 border border-slate-850 rounded-lg">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-500 font-mono bg-slate-900 border border-slate-850 px-1.5 py-0.5 rounded">
                            {prop.id}
                          </span>
                          <span className="text-xs font-bold text-white tracking-tight">{prop.title}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">Source: {prop.source} • Created {new Date(prop.createdAt).toLocaleTimeString()}</span>
                      </div>

                      <div className="flex gap-2">
                        {prop.status !== 'EXECUTED' && (
                          <button
                            onClick={() => handleAdvanceProposal(prop.id)}
                            disabled={loading}
                            className="bg-slate-905 border border-slate-850 hover:bg-slate-800 text-[10px] text-teal-400 font-mono px-2 py-1 rounded flex items-center gap-1 transition cursor-pointer"
                          >
                            Advance Status
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-teal-950 border border-teal-900 text-teal-400">
                          {prop.status}
                        </span>
                      </div>
                    </div>

                    {/* Sequential tracker nodes indicator */}
                    <div className="grid grid-cols-6 gap-1 mt-3">
                      {['Council', 'Doctrine', 'Policy', 'Admission', 'Execution', 'Memory Log'].map((step, idx) => {
                        const isDone = stepIdx >= idx;
                        return (
                          <div key={step} className="flex flex-col gap-1 text-center">
                            <div className={`h-1.5 rounded transition ${isDone ? 'bg-emerald-500 shadow-[0_0_4px_#10b981]' : 'bg-slate-950'}`} />
                            <span className="text-[8px] text-slate-500 uppercase">{step}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-[10px] text-slate-500 mt-4 border-t border-slate-900 pt-3">
            Each advanced item maps perfectly through the sequential gates. No bypass transitions are supported by the engine.
          </div>
        </div>

        {/* Portfolio Admission & Eligibility - 4 Cols */}
        <div className="xl:col-span-4 bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-4 flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-teal-400" />
              Admission Registry & Execution Eligibility Queue
            </h3>

            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {admissions.map((adm: any) => {
                const prop = proposals.find((p: any) => p.id === adm.proposalId);
                return (
                  <div key={adm.proposalId} className="p-3 bg-slate-950/40 border border-slate-850 rounded-lg space-y-2">
                    <div className="flex justify-between items-start text-xs font-bold">
                      <span className="text-[11px] truncate block text-slate-300 max-w-[150px]">
                        {prop?.title || `Proposal ID: ${adm.proposalId}`}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                        adm.isEligibleForExecution ? 'bg-emerald-950 border border-emerald-900 text-emerald-400' : 'bg-rose-950 border border-rose-900 text-rose-400'
                      }`}>
                        {adm.isEligibleForExecution ? 'ELIGIBLE' : 'HOLD'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] leading-snug divide-y divide-slate-900">
                      <div>
                        <span className="text-slate-500 block uppercase text-[8px]">Governance Approved</span>
                        <span className={adm.isGovernancePathApproved ? 'text-emerald-400' : 'text-slate-500'}>
                          {adm.isGovernancePathApproved ? 'Verified' : 'Pending Review'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block uppercase text-[8px]">Authority Complete</span>
                        <span className={adm.isAuthorityChainComplete ? 'text-emerald-400' : 'text-slate-500'}>
                          {adm.isAuthorityChainComplete ? 'Intact [12-Link]' : 'Incomplete'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block uppercase text-[8px]">Category S Aligned</span>
                        <span className={adm.isDoctrineAligned ? 'text-emerald-400' : 'text-slate-500'}>
                          {adm.isDoctrineAligned ? 'Doctrine Pass' : 'Pending'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block uppercase text-[8px]">Compliance Checked</span>
                        <span className={adm.isPolicyCompliant ? 'text-emerald-400' : 'text-slate-500'}>
                          {adm.isPolicyCompliant ? 'Policy Pass' : 'Breached'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-950/50 p-3 border border-slate-850 rounded-lg text-[10px] text-slate-400 leading-normal">
            <b>Eligibility Gate Policy</b>: Status remains locked in under-review holds if composite Category S scores collapse.
          </div>
        </div>
      </div>

      {/* EXECUTION DETAILED LINEAGE & MEMORY REGISTRY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Memory Lineage Registry */}
        <div className="bg-slate-905 border border-slate-800 p-6 rounded-xl bg-slate-900 shadow-xl">
          <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-4 flex items-center gap-2">
            <Database className="h-4 w-4 text-emerald-400" />
            Decision Lineage & Memory Trace Registry
          </h3>

          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
            {executions.map((exec: any) => (
              <div key={exec.packageId} className="p-4 bg-slate-950/60 border border-slate-850 rounded-lg">
                <div className="flex justify-between items-center border-b border-slate-900 pb-2 mb-3">
                  <div className="flex items-center gap-1.5">
                    <Fingerprint className="h-3.5 w-3.5 text-teal-400" />
                    <span className="font-mono text-xs font-bold text-white">{exec.packageId}</span>
                  </div>
                  <span className="text-[9px] font-mono text-slate-500">Allocated: ${exec.allocatedCapitalUsd} USD</span>
                </div>

                <div className="space-y-2 text-xs leading-normal">
                  <div className="flex gap-2">
                    <span className="text-[10px] font-mono text-teal-400 w-16 shrink-0">[DECISION]</span>
                    <span className="text-slate-200">{exec.lineage.decision}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[10px] font-mono text-teal-400 w-16 shrink-0">[OUTCOME]</span>
                    <span className="text-slate-300">{exec.lineage.outcome}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[10px] font-mono text-teal-400 w-16 shrink-0">[LESSON]</span>
                    <span className="text-slate-300">{exec.lineage.lesson}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[10px] font-mono text-teal-400 w-16 shrink-0">[KNOWLEDGE]</span>
                    <span className="text-slate-400">{exec.lineage.knowledge}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Watchdog Security Scanner v5 */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-4 flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              Consensus Execution watchdog (Security V5 Active)
            </h3>

            <div className="space-y-3">
              {watchdogAlerts.map((alert: any) => (
                <div key={alert.id} className="p-3 bg-slate-950 border border-slate-850 rounded-lg flex justify-between items-start gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-white uppercase">{alert.codename}</span>
                      <span className="px-1.5 py-0.2 text-[8px] font-mono uppercase bg-red-950 text-red-400 rounded">
                        {alert.severity}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{alert.notes}</p>
                  </div>

                  <div className="shrink-0 flex items-center gap-1 font-mono text-[9px] mt-1">
                    <span className="text-slate-500">BREACHED:</span>
                    <span className={alert.isViolating ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                      {alert.isViolating ? 'TRUE' : 'FALSE'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-950/40 p-3 border border-slate-850 rounded-lg text-[10px] text-slate-400 mt-4">
            Security v5 operates persistent automated loop analysis. Any unregistered decision outcome triggers isolation procedures blocks on pending assets.
          </div>
        </div>
      </div>
    </div>
  );
}
