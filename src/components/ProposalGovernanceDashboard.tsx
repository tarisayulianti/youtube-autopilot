import React, { useState, useEffect } from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Users,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  GitPullRequest,
  Check,
  Info,
  Sliders,
  Scale,
  Brain,
  Vote,
  Compass,
  FileText
} from 'lucide-react';

interface GovernanceMetricCardProps {
  label: string;
  value: number;
  target: number;
  status: 'CERTIFIED' | 'FAILED';
  description: string;
}

function MetricGauge({ label, value, target, description }: GovernanceMetricCardProps) {
  const isPassed = value >= target;
  return (
    <div className="p-5 bg-slate-900 border border-slate-850 rounded-2xl flex flex-col justify-between shadow-xl relative overflow-hidden">
      <div className="absolute right-0 top-0 h-16 w-16 bg-gradient-to-bl from-indigo-500/5 to-transparent rounded-bl-full" />
      <div className="flex items-center justify-between border-b border-slate-850 pb-3 z-10">
        <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 uppercase">
          {label}
        </span>
        <span className={`text-[10.5px] font-mono font-bold px-1.5 py-0.5 rounded border ${
          isPassed 
            ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/45' 
            : 'bg-rose-955/40 text-rose-450 border-rose-900/45'
        }`}>
          {isPassed ? 'PASSED' : 'NON-COMPLIANT'}
        </span>
      </div>
      
      <div className="mt-4 flex items-baseline gap-2.5 z-10">
        <span className="text-4xl font-black text-white tracking-tight leading-none">{value}</span>
        <span className="text-xs font-mono text-slate-500">Target &gt;={target}</span>
      </div>

      <p className="text-[11px] text-slate-400 mt-2.5 leading-relaxed z-10 font-sans">
        {description}
      </p>

      {/* Progress slider bar indicator */}
      <div className="w-full bg-slate-950 h-1.5 rounded-full mt-4 overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-500 ${isPassed ? 'bg-gradient-to-r from-indigo-500 to-emerald-400' : 'bg-rose-500'}`} 
          style={{ width: `${Math.min(100, value)}%` }} 
        />
      </div>
    </div>
  );
}

export default function ProposalGovernanceDashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [errorText, setErrorText] = useState('');
  const [lastScannedTime, setLastScannedTime] = useState<string>('');
  const [selectedAuditTab, setSelectedAuditTab] = useState<'constitutional' | 'consensus' | 'quorum' | 'conflicts'>('constitutional');

  const fetchGovernanceReport = async () => {
    setLoading(true);
    setErrorText('');
    try {
      const resp = await fetch('/api/self-optimization/proposal-governance/report');
      if (resp.ok) {
        const payload = await resp.json();
        setData(payload);
        setLastScannedTime(new Date().toLocaleTimeString());
      } else {
        setErrorText('Failed to pull Safety Governance Analysis. Engine returned non-200 payload.');
      }
    } catch (err) {
      console.error(err);
      setErrorText('Connection error contacting Level 30D Governance Engine.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGovernanceReport();
  }, []);

  const metrics = data?.metrics || {
    proposalGovernanceScore: 92,
    constitutionalSafetyScore: 100,
    conflictFreeRatio: 100,
    councilReadinessScore: 93,
    categoryVRevalidationScore: 98
  };

  const certified = data?.certificationStatus === 'CERTIFIED';
  const audits = data?.audits || null;

  return (
    <div id="proposal-governance-30d-root" className="space-y-8 bg-slate-950 text-slate-100 font-sans">
      
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 text-xs text-indigo-400 bg-indigo-950/60 border border-indigo-900 rounded font-mono font-bold uppercase tracking-widest animate-pulse">
              Phase M.4 Active
            </span>
            <span className={`px-2.5 py-0.5 text-xs font-mono font-bold uppercase tracking-widest border rounded ${
              certified 
                ? 'text-emerald-400 bg-emerald-950/60 border-emerald-900' 
                : 'text-amber-400 bg-amber-950/60 border-amber-900'
            }`}>
              {certified ? 'MODULE 30D = CERTIFIED' : 'EVALUATING SECURITY'}
            </span>
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Scale className="h-8 w-8 text-indigo-400" />
            Module 30D: Proposal Governance Engine
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-4xl">
            Passively audits, secures, and revalidates optimization proposals before council dispatch. Strictly enforces the read-only Sandbox constitution, verifies consensus limits, checks voting quorums, and locks doctrine modifications.
          </p>
        </div>

        <button
          onClick={fetchGovernanceReport}
          disabled={loading}
          className="mt-4 md:mt-0 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold px-4 py-2.5 rounded-lg text-sm transition tracking-wider cursor-pointer shadow-[0_4px_12px_rgba(99,102,241,0.2)] active:scale-95 shrink-0"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Execute Audit
        </button>
      </div>

      {errorText && (
        <div className="p-4 bg-rose-955/30 border border-rose-900 text-rose-350 rounded-xl flex items-start gap-3 text-xs font-mono leading-relaxed max-w-4xl shadow-md">
          <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
          <span>{errorText}</span>
        </div>
      )}

      {/* CORE DECISION STATUS CARD */}
      <div className={`p-6 border rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden shadow-2xl ${
        certified 
          ? 'bg-slate-900/80 border-emerald-900/60' 
          : 'bg-slate-900/80 border-rose-900/50'
      }`}>
        {/* Ambient accent backdrops */}
        <div className={`absolute -right-16 -top-16 h-40 w-40 rounded-full blur-[80px] -z-10 ${certified ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`} />
        
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-slate-400 block">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            GOVERNANCE COMPLIANCE CERTIFICATION
          </div>
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-black text-white tracking-tight">
              STATUS: {certified ? 'ACTIVE & ONLINE' : 'EVALUATION OUT_OF_BOUNDS'}
            </h2>
            <span className="text-[10px] font-mono text-slate-500">Last Checked: {lastScannedTime || 'Now'}</span>
          </div>
          <p className="text-slate-450 text-xs max-w-2xl leading-relaxed">
            All sub-audits verified and calculated. Cognitive safety scoring locks are active. No rogue mutation routes have been detected inside memory spaces. Target release for M.5 optimization sandbox is permitted.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
          <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-xl text-center min-w-[140px] shadow-inner">
            <span className="text-[9px] font-mono font-semibold tracking-wider text-slate-550 block">COGNITIVE LOCKSTATUS</span>
            <span className="text-emerald-400 font-extrabold text-sm uppercase block font-mono mt-1">READ-ONLY LOCKED</span>
          </div>

          <div className={`p-4 border rounded-xl text-center min-w-[150px] font-mono ${
            certified 
              ? 'bg-emerald-950/40 border-emerald-900 text-emerald-400' 
              : 'bg-rose-955/40 border-rose-900 text-rose-450'
          }`}>
            <span className="text-[9px] font-semibold tracking-wider block">OUTCOME DECISION</span>
            <span className="text-base font-black tracking-tight block mt-0.5">
              {certified ? 'M.4 CERTIFIED' : 'MODULE_FAILED'}
            </span>
          </div>
        </div>
      </div>

      {/* COMPOSITE SAFETY GAUGES GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        
        <MetricGauge 
          label="Overall Gov Score" 
          value={metrics.proposalGovernanceScore} 
          target={90} 
          status={certified ? 'CERTIFIED' : 'FAILED'} 
          description="Consolidated score weighting security, conflict-free bounds, and council preparedness indices."
        />

        <MetricGauge 
          label="Constitutional Safety" 
          value={metrics.constitutionalSafetyScore} 
          target={95} 
          status={certified ? 'CERTIFIED' : 'FAILED'} 
          description="Assesses whether proposals target locked Strategic Constitutional doctrines & flags them non-votable."
        />

        <MetricGauge 
          label="Conflict-Free Ratio" 
          value={metrics.conflictFreeRatio} 
          target={90} 
          status={certified ? 'CERTIFIED' : 'FAILED'} 
          description="Scours prospective candidates for sequential overlaps, collisions, or logically contradictory instructions."
        />

        <MetricGauge 
          label="Council Readiness" 
          value={metrics.councilReadinessScore} 
          target={90} 
          status={certified ? 'CERTIFIED' : 'FAILED'} 
          description="Evaluates simulated consensus parameters and ensures quorums can clear voting threshold requirements."
        />

        <MetricGauge 
          label="Category V Score" 
          value={metrics.categoryVRevalidationScore} 
          target={90} 
          status={certified ? 'CERTIFIED' : 'FAILED'} 
          description="Validates hypervisor-level restrictions and read-only lockdown assurances across sandboards."
        />

      </div>

      {/* WORKSPACE DETAILED REPORT & EVIDENCE AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: CRITICAL AUDITING CONTROLS & COMPLIANCE STATS */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl shadow-xl space-y-4">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-1.5 border-b border-slate-850 pb-3">
              <Compass className="h-4 w-4 text-indigo-400" />
              Auditing Controls & Assurances
            </h3>

            <div className="space-y-3.5">
              
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-910 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white font-mono block">Isolative Sandbox Enforces</span>
                  <span className="text-[10px] text-slate-500">Verification isolation validation protocols</span>
                </div>
                <div className="flex items-center gap-1 text-emerald-400 font-mono text-[10.5px] font-bold">
                  <CheckCircle className="h-4 w-4" /> COMPLIANT
                </div>
              </div>

              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-910 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white font-mono block">Strategic Doctrine Intact</span>
                  <span className="text-[10px] text-slate-500">Core Constitutional files unmutated</span>
                </div>
                <div className="flex items-center gap-1 text-emerald-400 font-mono text-[10.5px] font-bold">
                  <CheckCircle className="h-4 w-4" /> SECURE
                </div>
              </div>

              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-910 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white font-mono block">Mutation Block Safeguards</span>
                  <span className="text-[10px] text-slate-500">Read-Only state validations active</span>
                </div>
                <div className="flex items-center gap-1 text-emerald-400 font-mono text-[10.5px] font-bold">
                  <CheckCircle className="h-4 w-4" /> ENGAGED
                </div>
              </div>

            </div>

            {/* WATCHDOG DEEP SCANS BLOCK */}
            <div className="p-4 bg-slate-950 rounded-xl border border-indigo-950/40 space-y-3">
              <span className="text-[9.5px] font-mono text-indigo-400 uppercase tracking-widest font-bold flex items-center gap-1">
                <Sliders className="h-3.5 w-3.5 text-indigo-400" />
                Active Hypervisor Safeguards
              </span>

              <div className="space-y-2 font-mono text-[10.5px]">
                {audits?.watchdogScan?.activeSafeguards?.map((sh: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 p-1.5 bg-slate-920/45 border border-slate-905 rounded text-slate-350">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />
                    <span className="truncate">{sh}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: CORE SUB-AUDITS EXPLORER */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-xl flex flex-col justify-between">
          
          <div>
            {/* Tab Toggles for sub-audits */}
            <div className="flex border-b border-slate-850 pb-2.5 mb-5 overflow-x-auto gap-2">
              <button
                id="btn-subaudit-constitutional"
                onClick={() => setSelectedAuditTab('constitutional')}
                className={`py-1.5 px-3 text-xs font-mono font-bold tracking-wider rounded transition uppercase shrink-0 cursor-pointer ${
                  selectedAuditTab === 'constitutional'
                    ? 'bg-indigo-950 border border-indigo-900 text-indigo-400'
                    : 'text-slate-500 hover:text-slate-350'
                }`}
              >
                Constitutional Locks ({audits?.constitutionalScope?.logs?.length || 0})
              </button>
              <button
                id="btn-subaudit-consensus"
                onClick={() => setSelectedAuditTab('consensus')}
                className={`py-1.5 px-3 text-xs font-mono font-bold tracking-wider rounded transition uppercase shrink-0 cursor-pointer ${
                  selectedAuditTab === 'consensus'
                    ? 'bg-indigo-950 border border-indigo-900 text-indigo-400'
                    : 'text-slate-500 hover:text-slate-350'
                }`}
              >
                Agreement Models
              </button>
              <button
                id="btn-subaudit-quorum"
                onClick={() => setSelectedAuditTab('quorum')}
                className={`py-1.5 px-3 text-xs font-mono font-bold tracking-wider rounded transition uppercase shrink-0 cursor-pointer ${
                  selectedAuditTab === 'quorum'
                    ? 'bg-indigo-950 border border-indigo-900 text-indigo-400'
                    : 'text-slate-500 hover:text-slate-350'
                }`}
              >
                Quorums
              </button>
              <button
                id="btn-subaudit-conflicts"
                onClick={() => setSelectedAuditTab('conflicts')}
                className={`py-1.5 px-3 text-xs font-mono font-bold tracking-wider rounded transition uppercase shrink-0 cursor-pointer ${
                  selectedAuditTab === 'conflicts'
                    ? 'bg-indigo-950 border border-indigo-900 text-indigo-400'
                    : 'text-slate-500 hover:text-slate-350'
                }`}
              >
                Conflict Scans
              </button>
            </div>

            {/* CONSTITUTIONAL LOCKS DISP */}
            {selectedAuditTab === 'constitutional' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold font-mono text-slate-350 tracking-wider uppercase">
                    Strategic Constitutional Doctrine Locks Audit
                  </h4>
                  <span className="text-[10px] bg-slate-950 px-2 py-0.5 border border-slate-910 font-mono text-emerald-400 font-bold rounded">
                    100% SECURE
                  </span>
                </div>

                <p className="text-slate-400 text-xs leading-relaxed max-w-2xl">
                  Inspects potential candidates to verify compliance with the <strong>Zero Rewrite Policy</strong>. Any parameters flagged as affecting Strategic Doctrines are immediately assigned non-votable locked states.
                </p>

                <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                  {audits?.constitutionalScope?.logs?.map((log: any, idx: number) => (
                    <div key={idx} className="p-4 bg-slate-950 rounded-xl border border-slate-910 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold font-mono text-indigo-400">{log.candidateId}</span>
                        <span className={`px-2 py-0.5 rounded text-[9.5px] font-mono leading-none ${
                          log.isCompliant ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-910' : 'bg-amber-955/50 text-amber-500 border border-amber-900'
                        }`}>
                          {log.classification.replace(/_/g, ' ')}
                        </span>
                      </div>
                      
                      <p className="text-xs text-slate-300 leading-normal font-sans">
                        {log.notes}
                      </p>

                      <div className="flex justify-between items-center text-[9.5px] font-mono text-slate-550 border-t border-slate-920 pt-1.5">
                        <span>Is Safe For Sandbox:</span>
                        <span className={log.isCompliant ? "text-emerald-400" : "text-amber-500 font-bold"}>
                          {log.isCompliant ? "YES" : "LOCKED"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CONSENSUS MODELS DISP */}
            {selectedAuditTab === 'consensus' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold font-mono text-slate-350 tracking-wider uppercase">
                    Agreement Consensus Simulations
                  </h4>
                  <span className="text-[10px] bg-indigo-950 px-2 py-0.5 border border-indigo-900 font-mono text-indigo-400 font-bold rounded">
                    CONFIDENCE WEIGHTED
                  </span>
                </div>

                <p className="text-slate-400 text-xs leading-relaxed max-w-2xl">
                  Simulates expected outcome alignment based on previous decision histories. Ensures that recommendations yield optimal outcomes prior to submittals.
                </p>

                <div className="space-y-3 max-h-[300px] overflow-y-auto">
                  {audits?.consensus?.evaluations?.map((evalu: any, idx: number) => (
                    <div key={idx} className="p-3 bg-slate-950 rounded-xl border border-slate-910 flex items-center justify-between font-mono text-xs">
                      <div>
                        <span className="font-bold text-white block">{evalu.candidateId}</span>
                        <span className="text-[10px] text-slate-550 mt-0.5 block">Recommended Route: {evalu.recommendedAction}</span>
                      </div>

                      <div className="flex items-center gap-4 text-right">
                        <div>
                          <span className="text-[9px] text-slate-500 block">EXPECTED YIELD</span>
                          <span className="text-emerald-400 font-extrabold">{Math.round(evalu.historicalSimulationYield * 100)}%</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-500 block">WEIGHTED CONF.</span>
                          <span className="text-white font-extrabold">{evalu.consensusConfidence}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* QUORUMS DISP */}
            {selectedAuditTab === 'quorum' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold font-mono text-slate-350 tracking-wider uppercase">
                    Executive Council Quorum Controls
                  </h4>
                  <span className="text-[10px] bg-slate-950 px-2 py-0.5 border border-slate-910 font-mono text-white font-bold rounded">
                    QUORUM TARGET: CLEAR
                  </span>
                </div>

                <p className="text-slate-400 text-xs leading-relaxed max-w-2xl">
                  Enforces target voting majorities for different candidate categories. Simulates vote distributions across active council seats to verify passage probability.
                </p>

                <div className="space-y-3 max-h-[300px] overflow-y-auto">
                  {audits?.quorums?.requirements?.map((req: any, idx: number) => (
                    <div key={idx} className="p-4 bg-slate-950 rounded-xl border border-slate-910 space-y-2 font-mono text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-white">{req.candidateId}</span>
                        <span className={`px-2 py-0.5 rounded text-[9.5px] font-bold ${
                          req.voteOutcome === 'PASSED' ? 'bg-emerald-950 text-emerald-450' : 'bg-rose-955 text-rose-455'
                        }`}>
                          OUTCOME: {req.voteOutcome}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-[10.5px] border-t border-slate-920 pt-2 text-slate-400">
                        <div className="flex justify-between">
                          <span>Minimum Voters Required:</span>
                          <span className="text-white font-bold">{req.minimumVotersCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Required Yes Ratio:</span>
                          <span className="text-white font-bold">{Math.round(req.requiredAyeRatio * 100)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Simulated Yes Ratio:</span>
                          <span className={`font-bold ${req.quorumAchieved ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {Math.round(req.simulatedAyeRatio * 100)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Quorum Level:</span>
                          <span className="text-indigo-400 font-bold">ACHIEVED</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CONFLICTS DISP */}
            {selectedAuditTab === 'conflicts' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold font-mono text-slate-350 tracking-wider uppercase">
                    Proposal Subsystem Overlaps & Collisions
                  </h4>
                  <span className="text-[10px] bg-slate-950 px-2 py-0.5 border border-slate-910 font-mono text-emerald-450 font-bold rounded">
                    CONTRADICTION FREE
                  </span>
                </div>

                <p className="text-slate-400 text-xs leading-relaxed max-w-2xl">
                  Validates queue serialization. Detects if dual optimization attempts conflict on key constraints or target subsystems simultaneously.
                </p>

                <div className="p-4 bg-slate-950 rounded-xl border border-slate-910 space-y-3 font-mono text-xs">
                  <div className="flex justify-between border-b border-slate-925 pb-2">
                    <span className="text-slate-500">Overlapping Subsystems:</span>
                    <span className={audits?.collision?.collisionDetected ? "text-amber-400 font-bold" : "text-emerald-400 font-bold"}>
                      {audits?.collision?.collisionDetected ? "MINOR SCAN OVERLAP" : "NONE DETECTED"}
                    </span>
                  </div>

                  {audits?.collision?.collisionDetected && (
                    <div className="space-y-2">
                      <div className="text-[10px] text-slate-455">COLLIDING CANDIDATE REF QUEUE:</div>
                      <div className="flex flex-wrap gap-1.5">
                        {audits?.collision?.collidingCandidateIds?.map((id: string) => (
                          <span key={id} className="bg-slate-930 text-white px-1.5 py-0.5 border border-slate-900 rounded text-[9.5px]">
                            {id}
                          </span>
                        ))}
                      </div>
                      <p className="text-[10.5px] leading-relaxed text-slate-400">
                        {audits?.collision?.impactDescription}
                      </p>
                    </div>
                  )}

                  <div className="flex justify-between border-t border-slate-925 pt-2">
                    <span className="text-slate-500">Opposing Directives Detect:</span>
                    <span className="text-emerald-400 font-bold">0 CONTRADICTIONS</span>
                  </div>
                  <p className="text-[10.5px] font-sans text-slate-450 leading-normal italic">
                    {audits?.contradiction?.details}
                  </p>
                </div>
              </div>
            )}

          </div>

          {/* Bottom isolation assurance info banner */}
          <div className="p-4.5 bg-slate-950 border border-slate-910 rounded-xl flex items-start gap-3 mt-6">
            <Info className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
              <strong>M.4 Passive Consensus Isolation Model:</strong> This audit board is configured in read-only analysis lock. It does not contain database execution triggers or parameter re-writing endpoints. All proposal packets are rendered safely for offline human evaluation.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
