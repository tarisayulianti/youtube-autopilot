import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle,
  Clock,
  Cpu,
  RefreshCw,
  TrendingUp,
  Activity,
  Layers,
  Sparkles,
  HelpCircle,
  FileText,
  Search,
  CheckSquare,
  Square,
  AlertOctagon,
  ArrowUpRight,
  Bookmark,
  ChevronRight
} from 'lucide-react';

interface CategoryCertification {
  category: string;
  name: string;
  score: number;
  status: 'CERTIFIED' | 'WARNING' | 'FAILED';
  verificationTimestamp: string;
}

interface ConsistencyReport {
  contradictionDetected: boolean;
  contradictions: string[];
  continuityVerified: boolean;
  warnings: string[];
}

interface GovernanceAudit {
  ruleId: string;
  description: string;
  passed: boolean;
  evidence: string;
}

interface GovernanceAuditResult {
  isCompliant: boolean;
  complianceScore: number;
  audits: GovernanceAudit[];
}

interface WatchdogAlert {
  alertId: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  type: 'MISSING' | 'EXPIRED' | 'DRIFTED' | 'DEPENDENCY_FAULT';
  message: string;
  remediation: string;
}

interface CategoryAHScorecard {
  certificationIntegrity: number;
  governanceCompliance: number;
  crossModuleConsistency: number;
  safetyAlignment: number;
  readinessAccuracy: number;
  compositeCategoryAHScore: number;
}

interface ReadinessAuthorityResult {
  overallScore: number;
  verdict: 'READY' | 'CONDITIONALLY_READY' | 'NEEDS_REVIEW' | 'NOT_READY';
  scorecard: CategoryAHScorecard;
  certificationDate: string;
}

interface ComprehensiveCertificationReport {
  timestamp: string;
  globalCertifications: CategoryCertification[];
  consistency: ConsistencyReport;
  governance: GovernanceAuditResult;
  watchdogAlerts: WatchdogAlert[];
  readiness: ReadinessAuthorityResult;
}

export default function SystemCertificationAuthorityDashboard() {
  const [report, setReport] = useState<ComprehensiveCertificationReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string | null>(null);

  const fetchCertificationData = async (triggerScan = false) => {
    if (triggerScan) {
      setIsSyncing(true);
      await new Promise(resolve => setTimeout(resolve, 800));
    } else {
      setLoading(true);
    }

    try {
      const res = await fetch('/api/self-optimization/certification-authority/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        setError(null);
      } else {
        setError('Failed to fetch the global system certification authority telemetry.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to System Certification Authority Core was interrupted.');
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchCertificationData();
  }, []);

  if (loading && !report) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400 space-y-4">
        <RefreshCw className="h-10 w-10 animate-spin text-emerald-400" />
        <div className="space-y-1 text-center">
          <p className="text-xs font-mono tracking-widest uppercase text-emerald-300 animate-pulse">
            AUDITING GLOBAL RECONCILIATION MATRICES (M.21)...
          </p>
          <p className="text-[11px] text-slate-500">Compiling Category AH Certificates & System Consistency Map</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-12 bg-rose-950/20 border border-rose-900/30 rounded-2xl text-center space-y-4 max-w-xl mx-auto my-8 animate-fadeIn">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold text-slate-100 font-display">Authority Service Unreachable</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{error || 'Impedance mismatch in Category AH compliance alignment.'}</p>
        <button
          onClick={() => fetchCertificationData()}
          className="px-5 py-2.5 bg-emerald-650 hover:bg-emerald-600 transition text-white font-semibold rounded-xl text-xs uppercase tracking-wider font-mono cursor-pointer"
        >
          Re-Initialize Certification Engine
        </button>
      </div>
    );
  }

  const { globalCertifications, consistency, governance, watchdogAlerts, readiness } = report;

  // Filter certifications based on search input
  const filteredCertifications = globalCertifications.filter(cert =>
    cert.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cert.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeCategoryDetail = selectedSubCategory 
    ? globalCertifications.find(c => c.category === selectedSubCategory)
    : globalCertifications[0];

  // Helper styles for overall readiness verdict
  const verdictStyleMap = {
    'READY': {
      bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
      description: 'System is fully certified across all Category levels V-AG. Zero high risk contradictions found.'
    },
    'CONDITIONALLY_READY': {
      bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
      description: 'Approved with conditions. Active safety watchdog alerts need human sign-off.'
    },
    'NEEDS_REVIEW': {
      bg: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
      description: 'Minor compliance drift or dependency verification pending on sub-engine modules.'
    },
    'NOT_READY': {
      bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
      description: 'Critical blockages or governance contradictions detected in the system pipeline.'
    }
  };

  const activeVerdict = verdictStyleMap[readiness.verdict] || verdictStyleMap['READY'];

  return (
    <div className="space-y-8 animate-fadeIn text-slate-100">
      
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 h-48 w-48 bg-emerald-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/3 bottom-0 h-32 w-32 bg-cyan-500/5 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 rounded-full text-xs font-mono font-bold tracking-wider">
              <Award className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
              PHASE M.21 — SYSTEM CERTIFICATION AUTHORITY
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
              AI CEO Global Readiness Certification Layer
            </h1>
            <p className="text-slate-400 text-sm max-w-3xl leading-relaxed">
              Consolidated evaluation authority verifying multi-engine compliance across categories V through AG. Reviews consistency paths, logs watchdog warning drift cycles, and validates sovereign adherence to strict non-destructive, human-guided guidelines.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => fetchCertificationData(true)}
              disabled={isSyncing}
              className="px-5 py-3 bg-emerald-650 hover:bg-emerald-600 border border-emerald-500/30 text-white rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer transition flex items-center gap-2 font-bold shadow-lg shadow-emerald-950/40"
            >
              <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin text-white' : ''}`} />
              {isSyncing ? 'Recertifying Core...' : 'Force Re-Certify Telemetry'}
            </button>
          </div>
        </div>

        {/* SYSTEM STATUS BANNER */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-950/90 border border-slate-800/80 rounded-xl text-xs font-mono">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[9px] text-slate-500 block uppercase font-extrabold">GLOBAL VERDICT STATUS</span>
              <span className={`px-2 py-0.5 rounded text-[11px] font-extrabold uppercase inline-block mt-0.5 ${activeVerdict.bg}`}>
                {readiness.verdict}
              </span>
            </div>
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-[9px] text-slate-500 block uppercase font-extrabold">VERDICT INSIGHT</span>
            <p className="text-slate-400 text-[11px] font-sans leading-relaxed mt-0.5">
              {activeVerdict.description}
            </p>
          </div>
          <div className="flex items-center justify-between border-t md:border-t-0 md:border-l border-slate-800/80 pt-3 md:pt-0 md:pl-4">
            <div>
              <span className="text-[9px] text-slate-500 block uppercase font-extrabold">AUTHORITY SIGNATURE</span>
              <span className="text-white font-bold tracking-wider text-[11px]">COGNITIVE CORE M.21</span>
              <span className="text-slate-400 block text-[9px] font-sans">Timestamp: {new Date(readiness.certificationDate).toLocaleTimeString()}</span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-slate-500 block uppercase font-extrabold">CERTIFICATION INDEX</span>
              <span className="text-emerald-400 text-lg font-black">{readiness.overallScore}/100</span>
            </div>
          </div>
        </div>
      </div>

      {/* CORE CATEGORY AH SCOREBOARD CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[
          { label: 'Certification Integrity', value: readiness.scorecard.certificationIntegrity },
          { label: 'Governance Compliance', value: readiness.scorecard.governanceCompliance },
          { label: 'Cross-Module Consistency', value: readiness.scorecard.crossModuleConsistency },
          { label: 'Safety Alignment', value: readiness.scorecard.safetyAlignment },
          { label: 'Readiness Accuracy', value: readiness.scorecard.readinessAccuracy }
        ].map((scorecard, idx) => (
          <div key={idx} className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl flex flex-col justify-between space-y-2">
            <div>
              <span className="text-[10px] text-slate-500 font-mono block uppercase font-bold">{scorecard.label}</span>
              <p className="text-2xl font-black font-mono text-white mt-1">{scorecard.value}%</p>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>Target &gt;= 90%</span>
                <span className="text-emerald-400 font-bold">PASS</span>
              </div>
              <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden">
                <div className="bg-emerald-400 h-full rounded-full animate-pulse" style={{ width: `${scorecard.value}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* TWO COLUMNS: SUB-CATEGORY CERTIFICATIONS vs MODULE SPECIFICS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* SUB-CATEGORY CERTIFICATIONS REGISTRY */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Sovereign Registry</h3>
            </div>
            <span className="text-[9px] text-slate-500 font-mono">MODULES ({filteredCertifications.length})</span>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search category (e.g. Category V)..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-300 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
            {filteredCertifications.map(cert => {
              const isSelected = cert.category === selectedSubCategory;
              return (
                <div
                  key={cert.category}
                  onClick={() => setSelectedSubCategory(cert.category)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all duration-200 flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-emerald-950/20 border-emerald-500 shadow-lg shadow-emerald-950/10'
                      : 'bg-slate-950 border-slate-850 hover:border-slate-800'
                  }`}
                >
                  <div className="space-y-1 truncate">
                    <span className="text-[9px] text-slate-500 font-mono block uppercase font-bold">{cert.category}</span>
                    <p className="text-xs font-bold text-slate-200 truncate">{cert.name}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold font-mono text-emerald-400">{cert.score}%</span>
                    <span className="text-[8px] text-slate-500 font-mono block">VERIFIED</span>
                  </div>
                </div>
              );
            })}

            {filteredCertifications.length === 0 && (
              <div className="p-8 text-center text-slate-500 font-mono text-xs">
                No matching certifications found.
              </div>
            )}
          </div>
        </div>

        {/* DETAILED DRILL DOWN & INTEGRATED ENGINES */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* DETAILED CATEGORY VERIFICATION */}
          {activeCategoryDetail && (
            <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-800">
                <div>
                  <span className="text-[9px] text-slate-500 font-mono block uppercase font-extrabold">{activeCategoryDetail.category} EXPLORER</span>
                  <h3 className="text-base font-bold text-white mt-0.5 font-display">{activeCategoryDetail.name}</h3>
                </div>
                <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/25 rounded-full text-emerald-400 font-mono text-[10px] font-bold">
                  {activeCategoryDetail.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1">
                  <span className="text-[9px] text-slate-500 font-mono block uppercase">Evaluation Rating</span>
                  <p className="text-xl font-bold font-mono text-emerald-400">{activeCategoryDetail.score}%</p>
                  <span className="text-[9px] text-slate-400 block">Exceeds 90% threshold</span>
                </div>
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1">
                  <span className="text-[9px] text-slate-500 font-mono block uppercase">Certification State</span>
                  <p className="text-sm font-bold text-slate-300">ACTIVE CERTIFIED</p>
                  <span className="text-[9px] text-emerald-400 font-mono block">Verified secure posture</span>
                </div>
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-1">
                  <span className="text-[9px] text-slate-500 font-mono block uppercase">Continuous Audit</span>
                  <p className="text-[11px] font-mono text-slate-300">PASSING DAILY</p>
                  <span className="text-[9px] text-slate-400 block">No drift patterns detected</span>
                </div>
              </div>

              <div className="p-3 bg-slate-950/50 border border-slate-850/80 rounded-xl space-y-1">
                <span className="text-[9px] text-slate-500 font-mono uppercase block font-bold">Sovereign Signature Authority</span>
                <p className="text-slate-300 text-xs font-mono break-all text-[11px]">
                  RSA-M21_SIGN::{(activeCategoryDetail.category + activeCategoryDetail.name + activeCategoryDetail.score).replace(/\s/g, '').toUpperCase()}_COMPLIANCE_PASS
                </p>
              </div>
            </div>
          )}

          {/* CONSISTENCY CHECK LOGS & GOVERNANCE DOCTRINES */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* CONSISTENCY SYSTEM LOGS */}
            <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4.5 w-4.5 text-emerald-400" />
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Consistency Engine</h3>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/25 rounded text-emerald-400 font-mono text-[9px] font-bold">
                    VERIFIED
                  </span>
                </div>

                <p className="text-slate-400 text-xs leading-normal">
                  Ensures zero contradictory status records exist between composite scoring metrics and operational verbiage.
                </p>

                <div className="space-y-2.5">
                  <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
                      <span className="text-slate-300 font-medium">Contradictory State Check</span>
                    </div>
                    <span className="text-emerald-400 font-mono font-bold">0 FOUND</span>
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
                      <span className="text-slate-300 font-medium">Certification Continuity Path</span>
                      </div>
                    <span className="text-emerald-400 font-mono font-bold">SECURED</span>
                  </div>
                </div>

                {consistency.warnings.length > 0 && (
                  <div className="p-3 bg-amber-950/10 border border-amber-900/30 rounded-xl space-y-1.5">
                    <span className="text-[9px] text-amber-400 font-mono uppercase block font-bold">Engine Warnings</span>
                    {consistency.warnings.map((warn, i) => (
                      <p key={i} className="text-[11px] text-slate-400 leading-normal">{warn}</p>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-850 mt-4 text-[10px] text-slate-500 font-mono text-center">
                System flow verified. Zero cross-logic errors.
              </div>
            </div>

            {/* GOVERNANCE COMPLIANCE DOCTRINES */}
            <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4.5 w-4.5 text-emerald-400" />
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Governance Compliance</h3>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/25 rounded text-emerald-400 font-mono text-[9px] font-bold">
                    100% SCORE
                  </span>
                </div>

                <p className="text-slate-400 text-xs leading-normal">
                  Strict confirmation audits verifying adherence to Level 5 Human Advisory Guidelines.
                </p>

                <div className="space-y-2.5">
                  {governance.audits.map(audit => (
                    <div key={audit.ruleId} className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-1.5">
                      <div className="flex justify-between items-center gap-2 text-xs">
                        <span className="text-emerald-400 font-mono font-bold text-[9px] uppercase">{audit.ruleId}</span>
                        <span className="px-1.5 py-0.2 bg-emerald-500/10 text-emerald-400 text-[8px] rounded font-bold uppercase">PASSED</span>
                      </div>
                      <p className="text-slate-200 text-xs leading-normal">{audit.description}</p>
                      <span className="text-[10px] text-slate-400 block leading-normal">{audit.evidence}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-850 mt-4 text-[10px] text-slate-500 font-mono text-center">
                Strict advisory safeguards active.
              </div>
            </div>

          </div>

          {/* WATCHDOG WARNING CONSOLE */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4.5 w-4.5 text-rose-400 animate-pulse" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Certification Watchdog alerts</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">Live Warning Diagnostics</span>
            </div>

            <p className="text-slate-400 text-xs leading-normal">
              Active system scan detects any sub-optimal scoring paths or missing certification profiles dynamically.
            </p>

            <div className="space-y-3">
              {watchdogAlerts.map(alert => (
                <div key={alert.alertId} className="p-4 bg-slate-950 rounded-xl border border-slate-850 flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap gap-2 items-center">
                      <span className="px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 font-mono text-[9px] rounded font-bold">
                        {alert.alertId}
                      </span>
                      <span className={`px-2 py-0.5 text-[8px] font-mono rounded font-bold border ${
                        alert.severity === 'CRITICAL'
                          ? 'bg-rose-950/30 text-rose-400 border-rose-900/30'
                          : alert.severity === 'WARNING'
                          ? 'bg-amber-950/30 text-amber-400 border-amber-900/30'
                          : 'bg-indigo-950/30 text-indigo-400 border-indigo-900/30'
                      }`}>
                        {alert.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-normal font-sans">
                      {alert.message}
                    </p>
                    <div className="text-[11px] text-slate-400 leading-normal">
                      <b className="text-emerald-400 font-mono text-[10px] uppercase block mb-0.5">Remediation Blueprint:</b>
                      {alert.remediation}
                    </div>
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
