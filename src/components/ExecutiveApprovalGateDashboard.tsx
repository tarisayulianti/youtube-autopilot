import React, { useState, useEffect } from 'react';
import {
  Shield,
  Award,
  Lock,
  Clock,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileCode,
  Calendar,
  Layers,
  Fingerprint,
  ChevronRight,
  TrendingUp,
  Sliders,
  Bell
} from 'lucide-react';

interface Prerequisite {
  candidateId: string;
  categoryVPassed: boolean;
  categoryWPassed: boolean;
  categoryXPassed: boolean;
  categoryZPassed: boolean;
  categoryAAPassed: boolean;
  categoryABPassed: boolean;
  categoryACPassed: boolean;
  prerequisitesMet: boolean;
}

interface Signature {
  candidateId: string;
  signatureHash: string;
  signerAuthority: string;
  signedTimestamp: string;
  traceKeys: string[];
}

interface Expiration {
  candidateId: string;
  issuedAt: string;
  expiresAt: string;
  isExpired: boolean;
  daysRemaining: number;
}

interface Ledger {
  candidateId: string;
  authorizationState: 'APPROVED' | 'CONDITIONALLY_APPROVED' | 'REQUIRES_HUMAN_REVIEW' | 'REJECTED' | 'EXPIRED';
  finalConfidenceScore: number;
  cryptographicSignature: string;
  verdictRationale: string;
  isLocked: boolean;
}

interface WatchdogIncident {
  incidentId: string;
  severity: 'CRITICAL' | 'WARNING' | 'CLEAR';
  violationType: string;
  affectedId: string;
  incidentLog: string;
}

interface CategoryAD {
  approvalIntegrity: number;
  authorizationTraceability: number;
  governanceContinuity: number;
  certificationValidity: number;
  expirationCompliance: number;
  overallScore: number;
  overallVerdict: 'CERTIFIED' | 'FAILED';
  reasons: string[];
}

interface ReportData {
  timestamp: string;
  prerequisites: Prerequisite[];
  signatures: Signature[];
  expirations: Expiration[];
  ledger: Ledger[];
  watchdog: WatchdogIncident[];
  categoryAD: CategoryAD;
}

export default function ExecutiveApprovalGateDashboard() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>('PC-RF-442');

  const fetchApprovalGateReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/self-optimization/approval-gate/report');
      if (res.ok) {
        const payload: ReportData = await res.json();
        setData(payload);
        if (payload?.ledger?.length > 0) {
          setSelectedCandidateId(payload.ledger[0].candidateId);
        }
      } else {
        setError('Failed to extract real-time authorization ledger values.');
      }
    } catch (err) {
      console.error(err);
      setError('Communication with the Level 5 Governance Gate timed out.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovalGateReport();
  }, []);

  if (loading) {
    return (
      <div id="m12-loading-screen" className="flex flex-col items-center justify-center p-16 text-slate-400 space-y-3">
        <RefreshCw className="h-9 w-9 animate-spin text-violet-400" />
        <p className="text-xs font-mono tracking-widest uppercase animate-pulse text-violet-300">
          Syncing Formal Governance Gate Authorization Ledger (M.12)...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div id="m12-error-screen" className="p-10 bg-indigo-950/20 border border-indigo-900/40 rounded-2xl text-center space-y-4 max-w-xl mx-auto my-8">
        <AlertTriangle className="h-12 w-12 text-indigo-500 mx-auto" />
        <h3 className="text-xl font-bold text-slate-200 font-display">Authorization Ledger Frozen</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{error || 'Unable to retrieve compiled authorization metrics.'}</p>
        <button
          onClick={fetchApprovalGateReport}
          className="px-5 py-2.5 bg-violet-600 hover:bg-violet-500 transition text-white font-semibold rounded-xl text-xs uppercase tracking-wider font-mono cursor-pointer"
        >
          Initialize Authorization Scribe
        </button>
      </div>
    );
  }

  const { prerequisites, signatures, expirations, ledger, watchdog, categoryAD } = data;

  // Selected candidate items extraction
  const activeLedger = ledger.find(l => l.candidateId === selectedCandidateId) || ledger[0];
  const activePrereq = prerequisites.find(p => p.candidateId === selectedCandidateId);
  const activeSignature = signatures.find(s => s.candidateId === selectedCandidateId);
  const activeExpiration = expirations.find(e => e.candidateId === selectedCandidateId);

  // Friendly human readable label mapper
  const getCandidateName = (id: string) => {
    switch (id) {
      case 'PC-RF-442': return 'Algorithmic Yield Controller';
      case 'PC-PF-443': return 'Portfolio Drift Regulator';
      case 'PC-EX-444': return 'Cohort Precision Calibrator';
      case 'PC-ME-445': return 'Memory Deduplication Sweeper';
      default: return 'Dynamic Optimization Asset';
    }
  };

  return (
    <div id="executive-approval-gate-portal" className="space-y-8 animate-fadeIn">
      
      {/* SECTOR HERO BANNER */}
      <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute right-0 bottom-0 h-48 w-48 bg-violet-600/5 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/4 top-0 h-32 w-32 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-500/10 text-violet-400 border border-violet-500/20 rounded-full text-xs font-mono font-bold tracking-wider">
              <Lock className="h-3 w-3" /> PHASE M.12 — EXECUTIVE APPROVAL GATE
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
              AI CEO Governance Authorization Layer
            </h1>
            <p className="text-slate-450 text-sm max-w-3xl leading-relaxed">
              Provides the absolute threshold for candidate authorization. Fully lock, record, and sign strategic decisions into immutable ledger objects verified against cumulative Category V through Category AC quorums.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={fetchApprovalGateReport}
              className="p-3 bg-slate-800 hover:bg-slate-755 border border-slate-700/60 transition text-slate-300 rounded-xl text-sm cursor-pointer"
              title="Recalculate gate approvals"
            >
              <RefreshCw className="h-4.5 w-4.5" />
            </button>
            <div className="px-5 py-3 bg-slate-950/65 border border-slate-850 rounded-2xl text-center min-w-[140px]">
              <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Category AD Score</div>
              <div className="text-2xl font-bold font-mono text-violet-400 mt-1">{categoryAD.overallScore}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* DASHBOARD GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* PANEL 1: REGISTRY FILE SELECTOR */}
        <div className="space-y-6 lg:col-span-1">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-violet-400" />
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Authorization Ledger</h2>
            </div>
            <span className="text-[11px] font-mono text-slate-500 font-bold">{ledger.length} assets</span>
          </div>

          <div className="space-y-3">
            {ledger.map((item) => {
              const isSelected = item.candidateId === selectedCandidateId;
              let stateColorBadge = 'bg-slate-900 text-slate-400';
              if (item.authorizationState === 'APPROVED') {
                stateColorBadge = 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30';
              } else if (item.authorizationState === 'CONDITIONALLY_APPROVED') {
                stateColorBadge = 'bg-amber-950/30 text-amber-400 border border-amber-900/25';
              } else if (item.authorizationState === 'EXPIRED') {
                stateColorBadge = 'bg-rose-950/35 text-rose-400 border border-rose-900/30';
              }

              return (
                <button
                  key={item.candidateId}
                  onClick={() => setSelectedCandidateId(item.candidateId)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-350 cursor-pointer flex flex-col justify-between space-y-3 relative ${
                    isSelected
                      ? 'bg-gradient-to-br from-violet-950/20 to-slate-900 border-violet-500/40 shadow-sm shadow-violet-500/5'
                      : 'bg-slate-900/30 border-slate-850 hover:bg-slate-900/50 hover:border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono text-violet-400 font-bold">LEDGER STATUS</span>
                      <h4 className="text-xs font-semibold text-slate-100 line-clamp-1 leading-tight">
                        {getCandidateName(item.candidateId)}
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono bg-slate-950 px-2 py-0.5 rounded text-violet-400 font-bold">
                      {item.candidateId}
                    </span>
                  </div>

                  <div className="flex justify-between items-center border-t border-slate-950/60 pt-2 text-[10px] font-mono text-slate-500">
                    <span>CONFIDENCE: <b className="text-slate-350">{item.finalConfidenceScore}%</b></span>
                    <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold uppercase tracking-wider ${stateColorBadge}`}>
                      {item.authorizationState.replace(/_/g, ' ')}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* WATCHDOG COGNITIVE JOURNAL */}
          <div className="p-4 bg-slate-900/20 border border-slate-850/80 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-850">
              <Bell className="h-4.5 w-4.5 text-rose-400 animate-pulse" />
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">Watchdog Monitor</h3>
            </div>

            <div className="space-y-3">
              {watchdog.map((notice, i) => {
                const isCritical = notice.severity === 'CRITICAL';
                const isWarning = notice.severity === 'WARNING';
                return (
                  <div
                    key={i}
                    className={`p-3 rounded-xl border flex gap-2.5 ${
                      isCritical
                        ? 'bg-rose-950/15 border-rose-900/30 text-rose-300'
                        : isWarning
                        ? 'bg-amber-950/15 border-amber-900/20 text-amber-300'
                        : 'bg-emerald-950/10 border-emerald-900/20 text-emerald-350'
                    }`}
                  >
                    {isCritical ? (
                      <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                    ) : isWarning ? (
                      <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1 text-[11px] leading-relaxed">
                      <div className="font-mono font-bold text-[9px] uppercase tracking-wider">
                        {notice.violationType.replace(/_/g, ' ')}
                      </div>
                      <p className="text-slate-400">
                        {notice.incidentLog}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* PANELS 2 & 3: FORMAL REQUISITE AUDITING ROOM */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* THE DECISION AUTH PLATE */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono text-violet-400 font-extrabold tracking-widest uppercase block">
                  AUTHORIZED DIRECTIVE — {selectedCandidateId}
                </span>
                <h3 className="text-lg font-bold text-slate-100 font-display">
                  {getCandidateName(selectedCandidateId)}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  State parameters finalized within the M.12 authorization ledger.
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] text-slate-500 block font-mono">Ledger Node:</span>
                <span className="text-xs font-mono font-bold text-slate-350 bg-slate-950 border border-slate-850 px-2 py-1 rounded">
                  LOCKED
                </span>
              </div>
            </div>

            {/* AUTHORIZATION TIMELINE */}
            <div className="space-y-3">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">Approval Trace Timeline</span>
              <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono">
                <div className="p-2 bg-slate-950 border border-slate-905 rounded text-emerald-400 font-bold">
                  Observe<div className="text-[8px] text-slate-550 font-normal">M.1 - M.2 Passed</div>
                </div>
                <div className="p-2 bg-slate-950 border border-slate-905 rounded text-emerald-400 font-bold">
                  Simulate<div className="text-[8px] text-slate-550 font-normal">M.8 - M.10 Passed</div>
                </div>
                <div className="p-2 bg-slate-950 border border-slate-905 rounded text-emerald-400 font-bold">
                  Synthesize<div className="text-[8px] text-slate-550 font-normal">M.11 Completed</div>
                </div>
                <div className={`p-2 rounded font-bold border ${
                  activeLedger.authorizationState === 'APPROVED'
                    ? 'bg-violet-950/30 border-violet-900/40 text-violet-400'
                    : 'bg-slate-950 border-slate-850 text-slate-500'
                }`}>
                  Authorize<div className="text-[8px] text-slate-550 font-normal">M.12 Ledger Gate</div>
                </div>
              </div>
            </div>

            {/* EXPIRATION BLOCK */}
            <div className="p-4 bg-slate-950/50 border border-slate-850 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-slate-500 uppercase">Decision Rationale</span>
                <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold tracking-wide ${
                  activeLedger.authorizationState === 'APPROVED'
                    ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-900/30'
                    : activeLedger.authorizationState === 'CONDITIONALLY_APPROVED'
                    ? 'bg-amber-950/30 text-amber-400 border border-amber-900/25'
                    : 'bg-rose-950/30 text-rose-400 border border-rose-900/30'
                }`}>
                  {activeLedger.authorizationState.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {activeLedger.verdictRationale}
              </p>
            </div>

            {/* TEMPORAL WINDOW EXPIRE DETAILS */}
            {activeExpiration && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-850 pt-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono uppercase">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" /> Issued Timestamp
                  </div>
                  <div className="text-xs font-mono text-slate-300">
                    {new Date(activeExpiration.issuedAt).toUTCString()}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono uppercase">
                    <Clock className="h-3.5 w-3.5 text-slate-400" /> Expiration Threshold
                  </div>
                  <div className="text-xs font-mono text-slate-350 flex justify-between items-center">
                    <span>{new Date(activeExpiration.expiresAt).toUTCString()}</span>
                    <span className="font-bold text-violet-400 font-mono">({activeExpiration.daysRemaining}d left)</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* IMMUTABLE GOVERNANCE SIGNATURE SHIELD EXPLORER */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <Fingerprint className="h-5 w-5 text-violet-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Cryptographic Signature Keys</h3>
            </div>

            {activeSignature && (
              <div className="space-y-4">
                <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 uppercase">
                    <span>Cryptographic Signature Hash</span>
                    <span className="text-violet-400 font-bold">{activeSignature.signerAuthority}</span>
                  </div>
                  <div className="font-mono text-xs text-slate-200 truncate bg-slate-950 p-2.5 rounded border border-slate-900 leading-none">
                    {activeSignature.signatureHash}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-mono text-slate-500 uppercase block">Governance Validation Trace Tags</span>
                  <div className="flex flex-wrap gap-2">
                    {activeSignature.traceKeys.map((key, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 bg-slate-950/60 border border-slate-850 text-slate-400 font-mono text-[10px] rounded"
                      >
                        {key}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* PANEL 4: CATEGORY AD SUB-INDEX CERTIFICATIONS */}
        <div className="space-y-8 lg:col-span-1">
          
          {/* CATEGORY AD PANEL */}
          <div className="bg-gradient-to-br from-violet-950/20 to-slate-900 border border-violet-900/30 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-violet-900/20">
              <div className="flex items-center gap-1.5">
                <Award className="h-5 w-5 text-violet-400" />
                <h4 className="text-sm font-bold text-slate-100 font-display">Category AD Status</h4>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                categoryAD.overallVerdict === 'CERTIFIED'
                  ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/30'
                  : 'bg-rose-950/30 text-rose-400 border border-rose-900/30'
              }`}>
                {categoryAD.overallVerdict}
              </span>
            </div>

            <div className="text-center py-4 bg-slate-950/50 border border-slate-850 rounded-xl space-y-1">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Coherence Rating</span>
              <div className="text-3xl font-mono font-extrabold text-white">{categoryAD.overallScore}%</div>
              <span className="text-[9px] text-violet-400 tracking-wider uppercase font-mono font-bold">Category AD Threshold: &gt;= 90%</span>
            </div>

            {/* FIVE AD CERTIFICATION INDICES */}
            <div className="space-y-3 pt-2 text-xs">
              
              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                  <span>Approval Integrity</span>
                  <span className="text-slate-300">{categoryAD.approvalIntegrity}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1 mt-1 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${categoryAD.approvalIntegrity}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                  <span>Signature Traceability</span>
                  <span className="text-slate-300">{categoryAD.authorizationTraceability}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1 mt-1 rounded-full overflow-hidden">
                  <div className="h-full bg-violet-400 rounded-full" style={{ width: `${categoryAD.authorizationTraceability}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                  <span>Governance Continuity</span>
                  <span className="text-slate-300">{categoryAD.governanceContinuity}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1 mt-1 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-400 rounded-full" style={{ width: `${categoryAD.governanceContinuity}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                  <span>Certification Validity</span>
                  <span className="text-slate-300">{categoryAD.certificationValidity}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1 mt-1 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: `${categoryAD.certificationValidity}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                  <span>Expiration Compliance</span>
                  <span className="text-slate-300">{categoryAD.expirationCompliance}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1 mt-1 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${categoryAD.expirationCompliance}%` }} />
                </div>
              </div>

            </div>
          </div>

          {/* ACTIVE PREREQUISITE COMPLIANCE AUDIT MATRIX */}
          {activePrereq && (
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-1.5 pb-2 border-b border-slate-805">
                <Sliders className="h-4.5 w-4.5 text-violet-400" />
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">Consolidated Quorums</h4>
              </div>

              <div className="space-y-3 text-xs leading-none">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-mono text-[10px]">Cat V (Feedbacks)</span>
                  {activePrereq.categoryVPassed ? <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" /> : <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-mono text-[10px]">Cat W (Volatility)</span>
                  {activePrereq.categoryWPassed ? <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" /> : <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-mono text-[10px]">Cat X (State Drift)</span>
                  {activePrereq.categoryXPassed ? <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" /> : <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-mono text-[10px]">Cat Z (Locks)</span>
                  {activePrereq.categoryZPassed ? <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" /> : <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-mono text-[10px]">Cat AA (Orchestra)</span>
                  {activePrereq.categoryAAPassed ? <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" /> : <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-mono text-[10px]">Cat AB (Deleberation)</span>
                  {activePrereq.categoryABPassed ? <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" /> : <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-mono text-[10px]">Cat AC (Recommendation)</span>
                  {activePrereq.categoryACPassed ? <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" /> : <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                </div>

                <div className="border-t border-slate-900 pt-3.5 flex justify-between items-center font-bold">
                  <span className="text-slate-350 text-xs">Pre-requisites:</span>
                  <span className={`font-mono uppercase text-xs ${activePrereq.prerequisitesMet ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {activePrereq.prerequisitesMet ? 'QUALIFIED' : 'PENDING'}
                  </span>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
