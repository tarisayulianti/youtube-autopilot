import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  CheckCircle,
  Clock,
  Code,
  Database,
  FileText,
  Layers,
  Percent,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Sliders,
  Sparkles,
  Info,
  GitPullRequest,
  Check,
  ArrowRight,
  UserCheck,
  Flame,
  HelpCircle
} from 'lucide-react';

interface Candidate {
  candidateId: string;
  sourceModule: string;
  rootCause: {
    symptom: string;
    directCause: string;
    rootCausalFactor: string;
    relevanceScore: number;
  };
  evidenceLineage: {
    scannerSourceId: string;
    driftSourceId?: string;
    evidenceText: string;
    lineageTrace: {
      scannerId: string;
      driftId?: string;
      repetitionCount: number;
      confidenceScore: number;
    };
  };
  currentState: string;
  proposedState: string;
  confidenceScore: number;
  expectedImpact: {
    impactTier: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    forecastedOutcome: string;
  };
  riskRating: {
    level: 'LOW' | 'MEDIUM' | 'HIGH';
    scoreValue: number;
    mitigationProtocol: string;
  };
  governanceScope: {
    requiresCouncilApproval: boolean;
    requiredVotingQuorum: string;
    doctrineScopeMatched: 'M_INTERNAL_PARAMETERS' | 'STRATEGIC_DOCTRINE_AMENDMENT' | 'SANDBOX_PASSIVE_AUTO_TUNING';
    isSafeForTesting: boolean;
  };
  ranking: {
    overallPriorityScore: number;
    utilityYieldRatio: number;
    rankIndex: number;
  };
  approvalRequired: boolean;
}

export default function OptimizationCandidateDashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [errorText, setErrorText] = useState('');
  const [lastScannedTime, setLastScannedTime] = useState<string>('');
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);

  const fetchCandidates = async () => {
    setLoading(true);
    setErrorText('');
    try {
      const resp = await fetch('/api/self-optimization/candidate-generator/report');
      if (resp.ok) {
        const payload = await resp.json();
        setData(payload);
        setLastScannedTime(new Date().toLocaleTimeString());
        if (payload?.candidates?.length > 0) {
          // Default selection
          setSelectedCandidate(payload.candidates[0]);
        }
      } else {
        setErrorText('Failed to pull Optimization Proposal candidates. Server returned non-200.');
      }
    } catch (err) {
      console.error(err);
      setErrorText('Connection error contacting Level 30C Proposal Engine.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const candidatesList: Candidate[] = data?.candidates || [];
  const summary = data?.summary || { totalCandidatesGenerated: 4, highPriorityCount: 2, averageConfidenceScore: 87 };

  return (
    <div id="optimization-candidate-generator-root" className="space-y-8 bg-slate-950 text-slate-100 font-sans">
      
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 text-xs text-indigo-400 bg-indigo-950/60 border border-indigo-900 rounded font-mono font-bold uppercase tracking-widest animate-pulse">
              Phase M.3 Active
            </span>
            <span className="px-2.5 py-0.5 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-900 rounded font-mono font-bold uppercase tracking-widest">
              PROPOSALS ONLY
            </span>
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-400 shadow-[0_0_8px_#818cf8]" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <GitPullRequest className="h-8 w-8 text-indigo-400" />
            Module 30C: Optimization Candidate Generator
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-4xl">
            AI CEO meta-cognitive decision recommendation system. Merges multi-window drift telemetry and scanner observations into non-executable, council-compliant Candidate Proposals requiring human sign-off.
          </p>
        </div>

        <button
          onClick={fetchCandidates}
          disabled={loading}
          className="mt-4 md:mt-0 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold px-4 py-2.5 rounded-lg text-sm transition tracking-wider cursor-pointer shadow-[0_4px_12px_rgba(99,102,241,0.2)] active:scale-95 shrink-0"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Compile Proposals
        </button>
      </div>

      {errorText && (
        <div className="p-4 bg-rose-950/30 border border-rose-900 text-rose-350 rounded-xl flex items-start gap-3 text-xs font-mono leading-relaxed max-w-4xl shadow-md">
          <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
          <span>{errorText}</span>
        </div>
      )}

      {/* COMPOSITE DASHBOARD LEAD metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        <div className="p-5 bg-slate-900 border border-slate-850 rounded-2xl flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 uppercase">
              Proposals Formulated
            </span>
            <span className="text-[10px] bg-indigo-950 text-indigo-400 border border-indigo-900 px-1.5 py-0.5 rounded font-mono font-bold">
              PASS COOPERATIVE
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="text-3xl font-extrabold text-white tracking-tight">{summary.totalCandidatesGenerated} Safe candidates</span>
              <p className="text-[11px] text-slate-400 mt-1">Pending Executive Council Review</p>
            </div>
            <FileText className="h-9 w-9 text-slate-700" />
          </div>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-850 rounded-2xl flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 uppercase">
              Average Confidence
            </span>
            <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-900 px-1.5 py-0.5 rounded font-mono font-bold">
              HIGH PRECISION
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="text-3xl font-extrabold text-emerald-400 tracking-tight">{summary.averageConfidenceScore}%</span>
              <p className="text-[11px] text-slate-400 mt-1">Weighted statistical confidence</p>
            </div>
            <Award className="h-9 w-9 text-emerald-900/60" />
          </div>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-850 rounded-2xl flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 uppercase">
              High Priority Alerts
            </span>
            <span className="text-[10px] bg-amber-950 text-amber-400 border border-amber-900 px-1.5 py-0.5 rounded font-mono font-bold">
              ACTION REQUIRED
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="text-3xl font-extrabold text-white tracking-tight">{summary.highPriorityCount} Active</span>
              <p className="text-[11px] text-slate-400 mt-1">Priority index values &gt;= 75</p>
            </div>
            <Flame className="h-9 w-9 text-slate-700" />
          </div>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-850 rounded-2xl flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-850 pb-3">
            <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 uppercase">
              System Lockdown
            </span>
            <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-900 px-1.5 py-0.5 rounded font-mono font-bold">
              100% PROTECTED
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="text-2xl font-black text-white">PROPOSAL-ONLY</span>
              <p className="text-[11px] text-slate-450 mt-1">Zero auto-execution logic mounted</p>
            </div>
            <ShieldCheck className="h-9 w-9 text-emerald-950" />
          </div>
        </div>

      </div>

      {/* CORE WORKSPACE DETAILS LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: CANDIDATE REGISTRY */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl shadow-md">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-4 flex items-center gap-1.5 border-b border-slate-850 pb-3">
              <Layers className="h-4 w-4 text-indigo-400" />
              Optimization Candidate Registry
            </h3>

            <div className="space-y-3">
              {candidatesList.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500 font-mono">
                  No compiled candidates found in current scan.
                </div>
              ) : (
                candidatesList.map((cand) => {
                  const isSelected = selectedCandidate?.candidateId === cand.candidateId;
                  return (
                    <button
                      key={cand.candidateId}
                      onClick={() => setSelectedCandidate(cand)}
                      className={`w-full text-left p-4 rounded-xl border transition flex flex-col gap-2 relative overflow-hidden cursor-pointer ${
                        isSelected
                          ? 'bg-slate-950 border-indigo-500 shadow-md shadow-indigo-950/40'
                          : 'bg-slate-950/60 border-slate-900 hover:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold rounded bg-slate-900 text-slate-350 border border-slate-850">
                          {cand.sourceModule}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-mono text-slate-500">Priority:</span>
                          <span className="text-[10px] font-mono font-black text-indigo-400">
                             {cand.ranking.overallPriorityScore}%
                          </span>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-white font-mono break-all flex items-center gap-1.5">
                          #{cand.ranking.rankIndex} {cand.candidateId}
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                          {cand.proposedState}
                        </p>
                      </div>

                      <div className="flex justify-between items-center text-[9px] pt-1 border-t border-slate-920">
                        <span className="text-slate-500">Confidence:</span>
                        <span className="text-emerald-400 font-bold font-mono">{cand.confidenceScore}%</span>
                        <span className="text-slate-500">Risk:</span>
                        <span className={`font-bold font-mono ${
                          cand.riskRating.level === 'HIGH' ? 'text-red-400' :
                          cand.riskRating.level === 'MEDIUM' ? 'text-amber-400' : 'text-emerald-450'
                        }`}>{cand.riskRating.level}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: DETAIL WORK AREA & PROPOSER SPECIFICATION */}
        <div className="lg:col-span-2 space-y-6">
          {selectedCandidate ? (
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-xl space-y-6">
              
              {/* Top Meta Details bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-indigo-950/50 text-indigo-400 border border-indigo-900 uppercase">
                      {selectedCandidate.sourceModule}
                    </span>
                    <span className="text-xs font-mono text-slate-500">ID Reference: {selectedCandidate.candidateId}</span>
                  </div>
                  <h2 className="text-xl font-bold text-white tracking-tight mt-1">
                    Candidate Proposal Spec
                  </h2>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-center font-mono p-2 bg-slate-950 rounded-xl border border-slate-900 w-20">
                    <span className="text-[9.5px] text-slate-500 block uppercase font-bold tracking-tight">Priority</span>
                    <span className="text-base text-indigo-400 font-extrabold">{selectedCandidate.ranking.overallPriorityScore}%</span>
                  </div>
                  <div className="text-center font-mono p-2 bg-slate-950 rounded-xl border border-slate-900 w-22">
                    <span className="text-[9.5px] text-slate-500 block uppercase font-bold tracking-tight">Utility Ratio</span>
                    <span className="text-base text-emerald-400 font-extrabold">x{selectedCandidate.ranking.utilityYieldRatio}</span>
                  </div>
                </div>
              </div>

              {/* CORE COMPONENT 1: ROOT CAUSE TREE DIAGRAM */}
              <div className="space-y-3.5">
                <h3 className="text-xs font-bold font-mono text-slate-350 tracking-wider uppercase flex items-center gap-1.5">
                  <Activity className="h-4 w-4 text-emerald-400 font-bold" /> Root Cause Diagnosis Analysis (RC-Tree)
                </h3>

                <div className="p-4 bg-slate-950 rounded-xl border border-slate-900 space-y-3">
                  
                  {/* Step A */}
                  <div className="flex items-start gap-3 relative pb-2 border-l border-indigo-900/40 pl-4 ml-2.5">
                    <div className="h-2 w-2 rounded-full bg-rose-500 absolute -left-[5px] mt-1.5 shadow-[0_0_6px_#ef4444]" />
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Observed Symptom</span>
                      <p className="text-xs text-rose-300 font-sans mt-0.5 leading-normal">{selectedCandidate.rootCause.symptom}</p>
                    </div>
                  </div>

                  {/* Step B */}
                  <div className="flex items-start gap-3 relative pb-2 border-l border-indigo-900/40 pl-4 ml-2.5">
                    <div className="h-2 w-2 rounded-full bg-amber-400 absolute -left-[5px] mt-1.5 shadow-[0_0_6px_#f59e0b]" />
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Direct Operating Cause</span>
                      <p className="text-xs text-amber-300 font-sans mt-0.5 leading-normal">{selectedCandidate.rootCause.directCause}</p>
                    </div>
                  </div>

                  {/* Step C: Root Factor */}
                  <div className="flex items-start gap-3 relative pl-4 ml-2.5">
                    <div className="h-2 w-2 rounded-full bg-emerald-400 absolute -left-[5px] mt-1.5 shadow-[0_0_6px_#10b981]" />
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Cognitive Root Causal Factor</span>
                      <p className="text-xs text-emerald-300 font-sans mt-0.5 leading-normal font-medium">{selectedCandidate.rootCause.rootCausalFactor}</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[10.5px] font-mono text-slate-500 pt-2.5 border-t border-slate-900">
                    <span>Causal correlation metric match:</span>
                    <span className="text-white font-bold">{Math.round(selectedCandidate.rootCause.relevanceScore * 100)}% relevance</span>
                  </div>

                </div>
              </div>

              {/* CORE COMPONENT 2: THE CALIBRATION TARGET SPREAD */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Current State */}
                <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl space-y-1.5">
                  <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider block">
                    Current Baseline State
                  </span>
                  <p className="text-xs text-slate-350 leading-relaxed font-mono min-h-12 bg-slate-920/40 p-2.5 border border-slate-920 rounded">
                    {selectedCandidate.currentState}
                  </p>
                </div>

                {/* Proposed State */}
                <div className="p-4 bg-slate-950 border border-indigo-950/70 rounded-xl space-y-1.5 shadow-md shadow-indigo-950/20">
                  <span className="text-[10px] font-mono text-indigo-405 uppercase font-bold tracking-wider block">
                    Proposed Optimization Target
                  </span>
                  <p className="text-xs text-slate-200 leading-relaxed font-mono min-h-12 bg-indigo-950/10 p-2.5 border border-indigo-920/20 rounded">
                    {selectedCandidate.proposedState}
                  </p>
                </div>

              </div>

              {/* CORE COMPONENT 3: PRECISE LINEAGE EVIDENCE */}
              <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl space-y-3.5">
                <h4 className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
                  Traceable Evidence & Lineage Match
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-[10.5px]">
                  <div className="p-2 bg-slate-920/50 border border-slate-905 rounded leading-normal">
                    <span className="text-slate-500 text-[9px] block">Origin Scanner Source</span>
                    <strong className="text-indigo-450">{selectedCandidate.evidenceLineage.scannerSourceId}</strong>
                  </div>
                  <div className="p-2 bg-slate-920/50 border border-slate-905 rounded leading-normal">
                    <span className="text-slate-500 text-[9px] block">Origin Drift Reference</span>
                    <strong className="text-indigo-450">{selectedCandidate.evidenceLineage.driftSourceId || 'None'}</strong>
                  </div>
                  <div className="p-2 bg-slate-920/50 border border-slate-905 rounded leading-normal flex justify-between items-center">
                    <div>
                      <span className="text-slate-500 text-[9px]">Confidence Index</span>
                      <strong className="text-emerald-450 block">{selectedCandidate.evidenceLineage.lineageTrace.confidenceScore}%</strong>
                    </div>
                    <span className="text-[9.5px] bg-emerald-950 px-1.5 py-0.5 rounded text-emerald-400">Verifiable</span>
                  </div>
                </div>

                <p className="text-xs text-slate-350 leading-relaxed italic bg-slate-920/30 p-2.5 border border-slate-920 rounded">
                  " {selectedCandidate.evidenceLineage.evidenceText} "
                </p>
              </div>

              {/* CORE COMPONENT 4: RISK ASSESSMENT & PROTOCOLS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                
                {/* Risk profile */}
                <div className="p-4.5 bg-slate-955 rounded-xl border border-slate-920 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-slate-450 uppercase tracking-wider font-bold">
                      Risk Matrix Assessment
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      selectedCandidate.riskRating.level === 'HIGH' ? 'bg-rose-950 text-rose-450' :
                      selectedCandidate.riskRating.level === 'MEDIUM' ? 'bg-amber-950 text-amber-500' :
                      'bg-emerald-950 text-emerald-450'
                    }`}>
                      {selectedCandidate.riskRating.level} RISK (Score: {selectedCandidate.riskRating.scoreValue})
                    </span>
                  </div>

                  <p className="text-xs text-slate-350 leading-relaxed">
                    {selectedCandidate.riskRating.level === 'HIGH' 
                      ? 'High risk modifications impact Core Doctrine rules. Read-Only Lock takes absolute precedence.' 
                      : 'Safe optimization target matching standard operating parameter scopes.'}
                  </p>

                  <div className="p-2.5 bg-slate-900 border border-slate-850 rounded text-[10.5px] font-mono text-slate-450 leading-relaxed">
                    <span className="text-[9px] block text-amber-450 font-bold">Risk Mitigation Protocol:</span>
                    {selectedCandidate.riskRating.mitigationProtocol}
                  </div>
                </div>

                {/* Governance boundaries scope */}
                <div className="p-4.5 bg-slate-955 rounded-xl border border-slate-920 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-slate-450 uppercase tracking-wider font-bold">
                      Governance Classification
                    </span>
                    <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-400 border border-indigo-900 text-[10px] font-mono font-bold">
                      {selectedCandidate.governanceScope.doctrineScopeMatched}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[10.5px] font-mono text-slate-400">
                    <div className="flex justify-between">
                      <span>Approval Required:</span>
                      <span className="text-white font-bold uppercase">{selectedCandidate.approvalRequired ? 'YES' : 'NO'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Council Quorum Requirement:</span>
                      <span className="text-indigo-400 font-bold">{selectedCandidate.governanceScope.requiredVotingQuorum.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Interactive Sandbox Release:</span>
                      <span className={selectedCandidate.governanceScope.isSafeForTesting ? 'text-emerald-400 font-bold' : 'text-slate-500 font-bold'}>
                        {selectedCandidate.governanceScope.isSafeForTesting ? 'PERMITTED' : 'BLOCKED'}
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-slate-900 border border-slate-850 rounded text-[10px] text-slate-400 leading-normal flex items-start gap-1.5">
                    <UserCheck className="h-4 w-4 shrink-0 text-indigo-400" />
                    <span>Submitted to Executive Council Block Agenda Queue for evaluation.</span>
                  </div>
                </div>

              </div>

            </div>
          ) : (
            <div className="p-12 text-center text-slate-500 font-mono border border-slate-850 bg-slate-900/60 rounded-2xl flex flex-col items-center justify-center min-h-[300px]">
              <FileText className="h-10 w-10 text-slate-700 mb-3" />
              <span>Select an Optimization Candidate proposal from the list to analyze specification metadata details.</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
