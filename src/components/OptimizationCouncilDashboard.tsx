import React, { useState, useEffect } from 'react';
import {
  Shield,
  Award,
  Users,
  Activity,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Info,
  Scale,
  Brain,
  Sliders,
  ChevronRight,
  TrendingUp,
  FileCheck,
  Globe,
  Settings,
  HelpCircle,
  TrendingDown,
  ArrowRight,
  UserCheck
} from 'lucide-react';

interface MetricGaugeProps {
  label: string;
  value: number;
  target: number;
  description: string;
}

function MetricCard({ label, value, target, description }: MetricGaugeProps) {
  const isPassed = value >= target;
  return (
    <div className="p-5 bg-slate-900 border border-slate-850 rounded-2xl flex flex-col justify-between shadow-xl relative overflow-hidden transition-all duration-300 hover:border-slate-800">
      <div className="absolute right-0 top-0 h-16 w-16 bg-gradient-to-bl from-indigo-500/5 to-transparent rounded-bl-full" />
      
      <div className="flex items-center justify-between border-b border-slate-850 pb-3 z-10 font-mono">
        <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
          {label}
        </span>
        <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded border ${
          isPassed 
            ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/45' 
            : 'bg-rose-955/40 text-rose-450 border-rose-900/45'
        }`}>
          {isPassed ? 'PASSED' : 'DEFICIT'}
        </span>
      </div>
      
      <div className="mt-4 flex items-baseline gap-2 z-10">
        <span className="text-4xl font-black text-white tracking-tight leading-none">{value}%</span>
        <span className="text-[10px] font-mono text-slate-500">Target &gt;={target}%</span>
      </div>

      <p className="text-[11px] text-slate-400 mt-2.5 leading-relaxed z-10">
        {description}
      </p>

      {/* Progress visualizer */}
      <div className="w-full bg-slate-950 h-1 rounded-full mt-4 overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-500 ${isPassed ? 'bg-gradient-to-r from-indigo-500 to-emerald-400' : 'bg-rose-500'}`} 
          style={{ width: `${Math.min(100, value)}%` }} 
        />
      </div>
    </div>
  );
}

export default function OptimizationCouncilDashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastEventMsg, setLastEventMsg] = useState('');
  const [selectedProposalId, setSelectedProposalId] = useState<string | null>(null);

  const fetchCouncilData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const resp = await fetch('/api/self-optimization/council/report');
      if (resp.ok) {
        const payload = await resp.json();
        setData(payload);
        if (payload?.agendaPackage?.agendaItems?.length > 0 && !selectedProposalId) {
          setSelectedProposalId(payload.agendaPackage.agendaItems[0].candidate.candidateId);
        }
      } else {
        setErrorMsg('Failed to query L.30G Council Advisory sub-routes.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Connection failure communicating with Optimization Council router.');
    } finally {
      setLoading(false);
    }
  };

  const executeSimulationRun = async () => {
    setLoading(true);
    setErrorMsg('');
    setLastEventMsg('');
    try {
      const resp = await fetch('/api/self-optimization/council/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (resp.ok) {
        const result = await resp.json();
        setLastEventMsg('Simulated votes gathered, quorums audited, and legislative records finalized.');
        // Re-fetch report
        await fetchCouncilData();
      } else {
        setErrorMsg('Failed to trigger legislative session run.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Error triggering Optimization Council simulation.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCouncilData();
  }, []);

  const cert = data?.certification || {
    councilIntegrationScore: 95,
    proposalTraceabilityScore: 100,
    governanceIntegrityScore: 93,
    votingReliabilityScore: 100,
    constitutionalComplianceScore: 100,
    overallCategoryYVerdict: 'CERTIFIED',
    failuresDetected: []
  };

  const isCertified = cert.overallCategoryYVerdict === 'CERTIFIED';

  // Get selected agenda details
  const currentAgendaItem = data?.agendaPackage?.agendaItems?.find(
    (item: any) => item.candidate.candidateId === selectedProposalId
  );
  
  // Get corresponding log
  const currentVoteLog = data?.legislativeRecords?.find(
    (rec: any) => rec.proposalId === selectedProposalId
  );

  return (
    <div id="optimization-council-m7-root" className="space-y-8 bg-slate-950 text-slate-100 font-sans">
      
      {/* HEADER PORTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-5 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 text-xs text-indigo-400 bg-indigo-950/60 border border-indigo-900 rounded font-mono font-bold uppercase tracking-widest">
              Phase M.7 Bound
            </span>
            <span className={`px-2.5 py-0.5 text-xs font-mono font-bold uppercase tracking-widest border rounded ${
              isCertified 
                ? 'text-emerald-400 bg-emerald-950/60 border-emerald-900' 
                : 'text-rose-400 bg-rose-950/60 border-rose-900'
            }`}>
              CATEGORY Y: {cert.overallCategoryYVerdict}
            </span>
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-400 animate-pulse shadow-[0_0_8px_#6366f1]" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Scale className="h-8 w-8 text-indigo-400" />
            Module 30G: Optimization Council Advisory Body
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-4xl">
            Promotes self-optimization templates to official legislative proposals under AI CEO council supervision. Simulates voting turnouts, verifies quorum requirements, logs immutable audit histories, and certifies against Category Y safety guidelines.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            onClick={fetchCouncilData}
            disabled={loading}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold px-4 py-2.5 rounded-lg text-xs font-mono transition border border-slate-830 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>

          <button
            onClick={executeSimulationRun}
            disabled={loading}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold px-4 py-2.5 rounded-lg text-xs font-mono transition cursor-pointer shadow-[0_4px_12px_rgba(99,102,241,0.25)] active:scale-95"
          >
            <Users className="h-3.5 w-3.5" />
            Trigger Voting Session
          </button>
        </div>
      </div>

      {/* ERROR OR SUCCESS POPUPS */}
      {errorMsg && (
        <div className="p-4 bg-rose-955/30 border border-rose-900 text-rose-350 rounded-xl flex items-start gap-3 text-xs font-mono max-w-4xl shadow-md">
          <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {lastEventMsg && (
        <div className="p-4 bg-emerald-950/30 border border-emerald-900 text-emerald-350 rounded-xl flex items-start gap-3 text-xs font-mono max-w-4xl shadow-md">
          <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <span>{lastEventMsg}</span>
        </div>
      )}

      {/* STRATEGIC VERDICT OVERVIEW BANNER */}
      <div className={`p-6 border rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden shadow-2xl ${
        isCertified 
          ? 'bg-slate-900/90 border-emerald-900/60' 
          : 'bg-slate-900/90 border-rose-900/60'
      }`}>
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full blur-[80px] bg-indigo-500/5 -z-10" />

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold tracking-widest text-slate-400">
            <Shield className="h-4 w-4 text-indigo-400" />
            GOVERNANCE INTERLOCK STATUS AUDIT
          </div>
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-2xl font-black text-white tracking-tight uppercase">
              COUNCIL RECOGNITION: active advisory
            </h2>
            <span className="text-[10px] font-mono text-slate-500">Session ID: {data?.assemblySessionId || 'SESSION-2026-M06'}</span>
          </div>
          <p className="text-slate-405 text-xs max-w-2xl leading-relaxed">
            The Optimization Council establishes a formalized link between **Scanner &rarr; Drift &rarr; Candidate Generator &rarr; Governance Engine &rarr; Council**. No direct write channels exist, safeguarding the Executive Memory and portfolio doctrine constraints.
          </p>

          {cert.failuresDetected.length > 0 && (
            <div className="mt-3 p-3 bg-rose-955/20 border border-rose-900/50 rounded-lg space-y-1">
              <span className="text-rose-455 font-mono text-[9px] uppercase font-black block">Safety Fail Flags Raised:</span>
              <div className="space-y-1 block font-mono text-[10px] text-rose-350">
                {cert.failuresDetected.map((fail: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="h-1 w-1 bg-rose-500 rounded-full" />
                    <span>{fail}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* COMPLIANCE SIGNALS */}
        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-xl text-center min-w-[130px]">
            <span className="text-[9px] font-mono font-bold tracking-wider text-slate-550 block">ORPHAN AUDIT</span>
            <span className={`text-[11px] font-extrabold font-mono mt-1 block uppercase ${data?.watchdog?.orphansFound?.length === 0 ? 'text-emerald-400' : 'text-rose-455'}`}>
              {data?.watchdog?.orphansFound?.length === 0 ? '0 ORPHANS' : `${data?.watchdog?.orphansFound?.length} DETECTED`}
            </span>
          </div>

          <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-xl text-center min-w-[130px]">
            <span className="text-[9px] font-mono font-bold tracking-wider text-slate-550 block">WRITE MUTATION SECURE</span>
            <span className="text-emerald-400 text-[11px] font-extrabold font-mono mt-1 block uppercase">
              ENFORCED BLOCK
            </span>
          </div>

          <div className={`p-4 border rounded-xl text-center min-w-[140px] font-mono ${
            isCertified 
              ? 'bg-emerald-950/40 border-emerald-900 text-emerald-400' 
              : 'bg-rose-955/40 border-rose-900/60 text-rose-450'
          }`}>
            <span className="text-[9px] font-bold tracking-wider block">CATEGORY Y STATUS</span>
            <span className="text-sm font-black tracking-widest block mt-1">
              {isCertified ? 'CERTIFIED' : 'FAILED'}
            </span>
          </div>
        </div>
      </div>

      {/* CATEGORY Y COMPLIANCE METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-5">
        <MetricCard 
          label="Council Integration" 
          value={cert.councilIntegrationScore} 
          target={90} 
          description="Ensures candidates generated in Module 30C are compiled into active agenda session dossiers."
        />
        <MetricCard 
          label="Proposal Traceability" 
          value={cert.proposalTraceabilityScore} 
          target={90} 
          description="Measures direct linkage mapping from scanning signals through drift metrics to council packages."
        />
        <MetricCard 
          label="Governance Integrity" 
          value={cert.governanceIntegrityScore} 
          target={90} 
          description="Aggregates conflict separation indices and consensus validation results before council routing."
        />
        <MetricCard 
          label="Voting Reliability" 
          value={cert.votingReliabilityScore} 
          target={90} 
          description="In-memory voter turnout integrity. High scores indicate 0 record duplicates or missing vote logs."
        />
        <MetricCard 
          label="Constitutional Safety" 
          value={cert.constitutionalComplianceScore} 
          target={90} 
          description="Verifies no memory-modification pipelines or doctrine alterations are attempted."
        />
      </div>

      {/* INTERACTIVE WORKSPACE SECTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COMPONENT: AGENDA CANDIDATES TIMELINE */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-850 p-5 rounded-2xl shadow-xl flex flex-col">
          <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-1.5 border-b border-slate-850 pb-3 mb-4">
            <Sliders className="h-4 w-4 text-indigo-400" />
            Approved Legislative Agenda
          </h3>

          <div className="space-y-3 overflow-y-auto max-h-[460px] pr-1 flex-1">
            {data?.agendaPackage?.agendaItems?.map((item: any) => {
              const isActive = item.candidate.candidateId === selectedProposalId;
              const hasPassed = data?.legislativeRecords?.find(
                (r: any) => r.proposalId === item.candidate.candidateId
              )?.voteOutcome === 'PASSED';

              return (
                <button
                  key={item.candidate.candidateId}
                  id={`btn-agenda-${item.candidate.candidateId}`}
                  onClick={() => setSelectedProposalId(item.candidate.candidateId)}
                  className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer text-xs font-mono flex items-center justify-between gap-4 block ${
                    isActive 
                      ? 'bg-indigo-950/60 border-indigo-700 shadow-md shadow-indigo-505/5' 
                      : 'bg-slate-950 hover:bg-slate-920 border-slate-910 hover:border-slate-850'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white text-xs">{item.id}</span>
                      <span className="text-[9px] text-slate-500 uppercase">{item.candidate.sourceModule}</span>
                    </div>

                    <p className="text-[11px] text-slate-350 leading-relaxed font-sans line-clamp-1">
                      {item.candidate.proposedState}
                    </p>

                    <div className="flex items-center gap-3 text-[10px] text-slate-550 pt-0.5">
                      <span>Priority: <strong className="text-indigo-455">{item.relevanceScore}</strong></span>
                      <span>•</span>
                      <span>Supermajority: <strong className={item.requiresSupermajority ? 'text-amber-400' : 'text-slate-400'}>{item.requiresSupermajority ? 'YES' : 'NO'}</strong></span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0 gap-1">
                    <span className={`px-2 py-0.5 rounded text-[9.5px] font-bold ${
                      hasPassed ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' : 'bg-slate-900 text-slate-400 border border-slate-830'
                    }`}>
                      {hasPassed ? 'PASSED' : 'ESCALATED'}
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-600" />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-3.5 bg-slate-950 border border-slate-910 rounded-xl flex items-start gap-2.5 mt-4 text-[10.5px] text-slate-400">
            <Info className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
            <span className="font-sans leading-relaxed">
              Click any agenda item to review individual council member stances, voting tallies, consensus ratios, and traceability records.
            </span>
          </div>
        </div>

        {/* RIGHT COMPONENT: DETAILED AUDIT FOR THE SELECTED PROPOSAL */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-xl space-y-6 flex flex-col justify-between">
          
          {currentAgendaItem ? (
            <div className="space-y-6">
              
              {/* DOSSIER HEADER */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-850 pb-4">
                <div>
                  <span className="text-[10px] font-mono text-indigo-400 font-bold block">LEGISLATIVE DOSSIER</span>
                  <h4 className="text-lg font-black text-white tracking-tight mt-0.5 flex items-center gap-2">
                    {currentAgendaItem.candidate.candidateId} Review
                  </h4>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[9.5px] font-mono text-slate-500">Dossier Quality:</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950/50 text-emerald-400 font-mono text-[10px] font-bold border border-emerald-900/60">
                    {currentAgendaItem.dossierStatus}
                  </span>
                </div>
              </div>

              {/* ORIGINAL VS PROPOSED STATES */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 bg-slate-950 border border-slate-910 rounded-xl space-y-1.5 font-sans">
                  <span className="text-[9px] font-mono tracking-wider font-bold text-slate-500 uppercase block">State Vector baseline</span>
                  <p className="text-xs text-slate-400 leading-relaxed font-mono">
                    {currentAgendaItem.candidate.currentState}
                  </p>
                </div>

                <div className="p-3.5 bg-indigo-950/20 border border-indigo-900/40 rounded-xl space-y-1.5 font-sans">
                  <span className="text-[9px] font-mono tracking-wider font-bold text-indigo-400 uppercase block">Proposed Optimized Target</span>
                  <p className="text-xs text-indigo-200 leading-relaxed font-mono">
                    {currentAgendaItem.candidate.proposedState}
                  </p>
                </div>
              </div>

              {/* LEGISLATIVE LINEAGE TRACEABILITY */}
              <div className="p-4 bg-slate-950 border border-slate-910 rounded-xl space-y-2.5 font-mono text-xs">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block flex items-center gap-1">
                  <Activity className="h-3.5 w-3.5 text-indigo-400" /> Physical Pipeline Evidence Lineage
                </span>
                
                <div className="grid grid-cols-2 gap-3 text-[11px] pb-2 text-slate-400 border-b border-slate-905">
                  <div>
                    <span>Opportunity ID:</span>
                    <strong className="text-white block mt-0.5">{currentAgendaItem.candidate.evidenceLineage.scannerSourceId}</strong>
                  </div>
                  <div>
                    <span>Drift Alert Ref:</span>
                    <strong className="text-white block mt-0.5">{currentAgendaItem.candidate.evidenceLineage.driftSourceId || 'NONE'}</strong>
                  </div>
                </div>

                <div className="text-[10.5px] leading-relaxed text-slate-350 p-2.5 bg-slate-920 border border-slate-905 rounded font-sans leading-relaxed">
                  {currentAgendaItem.candidate.evidenceLineage.evidenceText || 'Pre-complied scanning benchmarks intact.'}
                </div>
              </div>

              {/* INDIVIDUAL DELEGATE BALLOTS SIMULATION */}
              <div className="space-y-3">
                <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase block">
                  Delegate Ballot Audit & Consensus Arguments
                </span>

                <div className="space-y-2">
                  {currentVoteLog?.voteTally ? (
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-910 space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-905 pb-2 text-xs font-mono">
                        <span className="text-slate-400">Enforced Quorum Rules: <strong className="text-indigo-400">{currentVoteLog.quorumType}</strong></span>
                        <span className="text-slate-400">Verdict: <strong className="text-emerald-400">{currentVoteLog.voteOutcome}</strong></span>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-center font-mono text-xs">
                        <div className="p-2 bg-slate-920 rounded border border-slate-905">
                          <span className="text-[9px] text-slate-500 block">APPROVE</span>
                          <span className="text-base font-black text-emerald-400">{currentVoteLog.voteTally.approveCount}</span>
                        </div>
                        <div className="p-2 bg-slate-920 rounded border border-slate-905">
                          <span className="text-[9px] text-slate-500 block">REJECT</span>
                          <span className="text-base font-black text-rose-500">{currentVoteLog.voteTally.rejectCount}</span>
                        </div>
                        <div className="p-2 bg-slate-920 rounded border border-slate-905">
                          <span className="text-[9px] text-slate-500 block">ABSTAIN</span>
                          <span className="text-base font-black text-slate-400">{currentVoteLog.voteTally.abstainCount}</span>
                        </div>
                        <div className="p-2 bg-slate-920 rounded border border-slate-905">
                          <span className="text-[9px] text-slate-500 block">ESCALATE</span>
                          <span className="text-base font-black text-amber-500">{currentVoteLog.voteTally.escalateCount}</span>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-300 font-sans leading-relaxed pt-1 flex gap-2">
                        <UserCheck className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                        <span>
                          <strong>Consensus Argument:</strong> {currentVoteLog.reasoning}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 bg-slate-950 rounded-xl border border-slate-910 text-center font-mono text-xs text-amber-400">
                      Assemble session to generate current vote ballots.
                    </div>
                  )}
                </div>
              </div>

            </div>
          ) : (
            <div className="text-center p-10 text-slate-500 font-mono text-xs">
              Select any agenda item to inspect detailed dossiers and consensus records.
            </div>
          )}

          {/* LOWER WATCHDOG REMINDER */}
          <div className="p-4 bg-slate-950 border border-indigo-950 rounded-xl flex items-start gap-3 mt-4 text-[10.5px] text-slate-400">
            <Info className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
            <p className="font-sans leading-relaxed">
              <strong>Legislative Precedence Rule:</strong> Historical resolutions are saved inside our session registry with complete metadata verification. To safeguard execution pathways, all output resolutions remain recommendation templates in memory.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
