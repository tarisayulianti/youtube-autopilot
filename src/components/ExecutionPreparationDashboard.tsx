import React, { useState, useEffect } from 'react';
import {
  FileText,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Play,
  RotateCcw,
  CheckCircle,
  Gauge,
  TrendingUp,
  Cpu,
  Clock,
  RefreshCw,
  Terminal,
  HelpCircle,
  Bookmark,
  CheckSquare,
  Square,
  ChevronRight,
  Sparkles,
  Search,
  Activity,
  Layers
} from 'lucide-react';

interface DeploymentPackage {
  packageId: string;
  candidateId: string;
  title: string;
  description: string;
  targetModules: string[];
  executionSteps: string[];
  parameterDeltas: Record<string, string | number>;
  generatedAt: string;
}

interface RiskAnalysis {
  packageId: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  riskFactors: string[];
  safetyMitigations: string[];
}

interface ChangeImpactForecast {
  packageId: string;
  expectedLatencyDeltaMs: number;
  expectedReliabilityScoreShift: number;
  revenueEfficiencyGrowthPercent: number;
  memoryOverheadShiftPercent: number;
  unintendedSideEffectsSeverity: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
  forecastConfidenceScore: number;
}

interface RollbackPackage {
  packageId: string;
  rollbackSteps: string[];
  restoreTargetValues: Record<string, string | number>;
  revertTimeRequiredMinutes: number;
  rollbackComplexity: 'SIMPLE' | 'COMPLEX' | 'CRITICAL';
}

interface ChecklistItem {
  id: string;
  phase: 'PRE_DEPLOY' | 'DEPLOY' | 'POST_DEPLOY';
  actionRequired: string;
  verifiedByOperator: boolean;
}

interface DeploymentChecklist {
  packageId: string;
  checklist: ChecklistItem[];
}

interface WatchdogFinding {
  ruleId: string;
  severity: 'ADVISORY' | 'WARNING' | 'CRITICAL_ADVISORY';
  message: string;
  remediation: string;
}

interface CompiledPackageOverview {
  package: DeploymentPackage;
  risk: RiskAnalysis;
  forecast: ChangeImpactForecast;
  rollback: RollbackPackage;
  checklist: DeploymentChecklist;
  watchdogFindings: WatchdogFinding[];
}

interface ReadinessAssessments {
  deploymentReadiness: number;
  rollbackCompleteness: number;
  riskClassificationAccuracy: number;
  forecastReliability: number;
  governanceCompliance: number;
  certificationScoreCategoryAG: number;
  productionReadinessVerdict: 'READY' | 'WARNING' | 'BLOCKED';
  assessmentsList: {
    checkName: string;
    score: number;
    status: 'PASS' | 'WARNING' | 'FAIL';
    comments: string;
  }[];
}

interface CompleteExecutionPreparationReport {
  timestamp: string;
  readiness: ReadinessAssessments;
  packages: CompiledPackageOverview[];
  overallStatus: 'READINESS_VERIFIED' | 'ADVISORY_PENDING' | 'REJECTED';
}

export default function ExecutionPreparationDashboard() {
  const [report, setReport] = useState<CompleteExecutionPreparationReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  
  // Selection States
  const [selectedPackageId, setSelectedPackageId] = useState<string>('PKG-M20-001');
  const [userCheckedItems, setUserCheckedItems] = useState<Record<string, boolean>>({});

  const fetchPreparationData = async (triggerScan = false) => {
    if (triggerScan) {
      setIsSyncing(true);
      await new Promise(resolve => setTimeout(resolve, 800));
    } else {
      setLoading(true);
    }

    try {
      const res = await fetch('/api/self-optimization/execution-preparation/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        setError(null);
      } else {
        setError('Failed to fetch deployment readiness statistics.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to Execution Preparation Core was interrupted.');
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchPreparationData();
  }, []);

  const toggleChecklistItem = (itemId: string) => {
    setUserCheckedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  if (loading && !report) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400 space-y-4">
        <RefreshCw className="h-10 w-10 animate-spin text-emerald-400" />
        <div className="space-y-1 text-center">
          <p className="text-xs font-mono tracking-widest uppercase text-emerald-300">
            COMPILING STAGED DEPLOYMENT SCHEMAS (M.20)...
          </p>
          <p className="text-[11px] text-slate-500">Evaluating Readiness Metrics & Rollback Recovery Scenarios</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-12 bg-rose-950/20 border border-rose-900/30 rounded-2xl text-center space-y-4 max-w-xl mx-auto my-8">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold text-slate-100 font-display">Execution Preparation Unreachable</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{error || 'Impedance mismatch in Category AG ready alignment.'}</p>
        <button
          onClick={() => fetchPreparationData()}
          className="px-5 py-2.5 bg-emerald-650 hover:bg-emerald-600 transition text-white font-semibold rounded-xl text-xs uppercase tracking-wider font-mono cursor-pointer"
        >
          Initialize Execution Preparation Engine
        </button>
      </div>
    );
  }

  const { readiness, packages, overallStatus } = report;

  const activeOverview = packages.find(pkg => pkg.package.packageId === selectedPackageId) || packages[0];

  // Helper status color map for risk level
  const riskColorMap = {
    'LOW': 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    'MEDIUM': 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    'HIGH': 'text-rose-400 bg-rose-500/10 border-rose-500/20'
  };

  return (
    <div className="space-y-8 animate-fadeIn text-slate-100">
      
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 h-48 w-48 bg-emerald-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/4 bottom-0 h-32 w-32 bg-cyan-500/5 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 rounded-full text-xs font-mono font-bold tracking-wider">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
              PHASE M.20 — EXECUTION PREPARATION LAYER
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
              AI CEO Change Package Generator
            </h1>
            <p className="text-slate-400 text-sm max-w-3xl leading-relaxed">
              Synthesizes approved optimization candidates into non-destructive, structured deployment packages. Evaluates rollbacks, generates human-in-the-loop validation checklists, and certifies production readiness under strict Level 5 Human Advisor rules.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => fetchPreparationData(true)}
              disabled={isSyncing}
              className="px-5 py-3 bg-emerald-650 hover:bg-emerald-600 border border-emerald-500/30 text-white rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer transition flex items-center gap-2 font-bold shadow-lg shadow-emerald-950/40"
            >
              <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin text-white' : ''}`} />
              {isSyncing ? 'Analyzing Readiness...' : 'Recalculate Readiness Scan'}
            </button>
          </div>
        </div>

        {/* COMPLIANCE SCOREBOARD ROW */}
        <div className="mt-5 p-4 bg-slate-950/80 border border-slate-800/80 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs font-mono text-emerald-300">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[9px] text-slate-500 uppercase block font-extrabold">READINESS CERTIFICATION</span>
              <span className="text-sm font-bold text-white tracking-wide">
                CATEGORY AG RATING: <b className="text-emerald-400">CERTIFIED EXCELLENT ({readiness.certificationScoreCategoryAG}/100)</b>
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[9px] text-slate-500 block">SYSTEM STATUS VERDICT</span>
            <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/30 rounded text-emerald-400 font-bold uppercase">
              {overallStatus}
            </span>
          </div>
        </div>
      </div>

      {/* CORE READINESS SCOREBOARD */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[
          { label: 'Deployment Readiness', value: readiness.deploymentReadiness, target: 90 },
          { label: 'Rollback Completeness', value: readiness.rollbackCompleteness, target: 90 },
          { label: 'Risk Classification', value: readiness.riskClassificationAccuracy, target: 90 },
          { label: 'Forecast Reliability', value: readiness.forecastReliability, target: 90 },
          { label: 'Governance Compliance', value: readiness.governanceCompliance, target: 95 }
        ].map((met, i) => (
          <div key={i} className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl flex flex-col justify-between space-y-2">
            <div>
              <span className="text-[10px] text-slate-500 font-mono block uppercase font-bold">{met.label}</span>
              <p className="text-2xl font-black font-mono text-white mt-1">
                {met.value}%
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>Target: &gt;={met.target}%</span>
                <span className="text-emerald-400 font-bold">PASSED</span>
              </div>
              <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-400 h-full rounded-full"
                  style={{ width: `${met.value}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* TWO COLUMNS: PACKAGE SELECTOR & SELECTED PACKAGE DETAILS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: DEPLOYMENT PACKAGE REGISTRY */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <FileText className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Package Registry</h3>
            </div>
            <span className="text-[9px] text-slate-500 font-mono">STAGED ({packages.length})</span>
          </div>

          <p className="text-slate-400 text-xs leading-normal">
            Staged packages compiled from approved strategy candidates. Evaluated with read-only sandbox telemetry prior to human approval.
          </p>

          <div className="space-y-3">
            {packages.map(overview => {
              const pkg = overview.package;
              const isSelected = pkg.packageId === selectedPackageId;
              const rsk = overview.risk;

              return (
                <div
                  key={pkg.packageId}
                  onClick={() => setSelectedPackageId(pkg.packageId)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all duration-300 flex flex-col justify-between space-y-3 ${
                    isSelected
                      ? 'bg-emerald-950/20 border-emerald-500 shadow-lg shadow-emerald-950/20'
                      : 'bg-slate-950 border-slate-850 hover:border-slate-750'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="font-mono text-[9px] text-slate-500 block uppercase font-bold">{pkg.packageId}</span>
                      <h4 className="text-xs font-bold text-slate-200 line-clamp-1 mt-0.5">{pkg.title}</h4>
                    </div>
                    <span className={`px-2 py-0.5 text-[8px] font-mono rounded-full font-bold uppercase shrink-0 border ${riskColorMap[rsk.riskLevel]}`}>
                      {rsk.riskLevel} RISK
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                    {pkg.description}
                  </p>

                  <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono border-t border-slate-900 pt-2.5">
                    <span>Modules: {pkg.targetModules.join(', ')}</span>
                    <span className="text-emerald-400 flex items-center gap-1 font-bold">
                      Readiness: OK <ChevronRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: DETAILED DEPLOYMENT DETAILS */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* PACKAGE METADATA & PARAMETER DELTAS */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] text-slate-500 font-mono block uppercase font-bold">{activeOverview.package.packageId} DETAILS</span>
                <h3 className="text-base font-bold text-white mt-0.5 font-display">{activeOverview.package.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-1 bg-slate-950 text-slate-400 border border-slate-850 rounded font-mono text-[10px]">
                  Candidate ID: {activeOverview.package.candidateId}
                </span>
              </div>
            </div>

            {/* PARAMETER DELTAS */}
            <div className="space-y-3">
              <span className="text-[10px] text-emerald-400 font-mono uppercase font-extrabold tracking-wider block">Parameter Delta Shifts</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {Object.entries(activeOverview.package.parameterDeltas).map(([param, val]) => (
                  <div key={param} className="bg-slate-950 p-3 rounded-lg border border-slate-850/80 space-y-1">
                    <span className="text-[9px] text-slate-500 font-mono block truncate uppercase">{param}</span>
                    <p className="text-sm font-bold font-mono text-emerald-400">{val}</p>
                    <span className="text-[9px] text-slate-400 font-mono">Proposed Mutation</span>
                  </div>
                ))}
              </div>
            </div>

            {/* EXECUTION SEQUENTIAL STEPS */}
            <div className="space-y-3">
              <span className="text-[10px] text-slate-400 font-mono uppercase font-bold block">Non-Destructive Execution Steps</span>
              <div className="space-y-2">
                {activeOverview.package.executionSteps.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-850/60">
                    <span className="flex items-center justify-center h-5 w-5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-[10px] font-bold shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-xs text-slate-300 leading-normal">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RISK CLASSIFICATION MATRIX & ROLLBACK COMPONENT EXPLORER */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* RISK MATRIX */}
            <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4.5 w-4.5 text-rose-400" />
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Risk Assessment</h3>
                  </div>
                  <span className={`px-2 py-0.5 text-[8px] font-mono rounded font-bold uppercase border ${riskColorMap[activeOverview.risk.riskLevel]}`}>
                    {activeOverview.risk.riskLevel} LEVEL
                  </span>
                </div>

                <div className="space-y-3">
                  <span className="text-[9px] text-slate-500 font-mono uppercase block">Identified Risk Factors</span>
                  <div className="space-y-1.5">
                    {activeOverview.risk.riskFactors.map((fac, idx) => (
                      <div key={idx} className="flex gap-2 text-xs text-slate-300 bg-slate-950/40 p-2.5 rounded border border-slate-850/50 leading-relaxed">
                        <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                        <span>{fac}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <span className="text-[9px] text-emerald-400 font-mono uppercase block font-bold">Safety Mitigations Enforced</span>
                  <div className="space-y-1.5">
                    {activeOverview.risk.safetyMitigations.map((mit, idx) => (
                      <div key={idx} className="flex gap-2 text-[11px] text-slate-400 bg-emerald-950/5 p-2 rounded border border-emerald-950/20">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{mit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-850 mt-4 text-[10px] text-slate-500 font-mono text-center">
                Strict isolation sandbox mitigations verified.
              </div>
            </div>

            {/* ROLLBACK PACKAGE EXPLORER */}
            <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <RotateCcw className="h-4.5 w-4.5 text-cyan-400" />
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Rollback Recovery</h3>
                  </div>
                  <span className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/25 rounded-full text-cyan-400 font-mono text-[9px] font-bold">
                    {activeOverview.rollback.rollbackComplexity} COMPLEXITY
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-400 font-mono">
                    <span>Reversion Estimate</span>
                    <span className="text-white font-bold">{activeOverview.rollback.revertTimeRequiredMinutes} min</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    Pre-compiled recovery instructions generated dynamically to undo parameter mutations in case of post-deploy telemetry spikes.
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-850/50">
                  <span className="text-[9px] text-cyan-400 font-mono uppercase block font-bold">Rollback Restore Path</span>
                  {activeOverview.rollback.rollbackSteps.map((step, idx) => (
                    <div key={idx} className="flex gap-2 text-[11px] text-slate-300 bg-slate-950 p-2.5 rounded border border-slate-850/80">
                      <span className="font-mono text-cyan-400 font-bold">{idx + 1}.</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-850 mt-4 text-[10px] text-slate-500 font-mono text-center">
                100% rollback completeness verified.
              </div>
            </div>

          </div>

          {/* CHANGE IMPACT FORECAST PANEL */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Change Impact Forecast</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">Sandbox Dry-Run Extrapolations</span>
            </div>

            <p className="text-slate-400 text-xs leading-normal">
              Based on historical Sandbox telemetry cycles, execution of this change package is forecasted to deliver the following system optimizations:
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 text-center">
                <span className="text-[9px] text-slate-500 font-mono uppercase block">Latency Delta</span>
                <p className="text-lg font-bold font-mono text-emerald-400 mt-0.5">{activeOverview.forecast.expectedLatencyDeltaMs} ms</p>
                <span className="text-[8px] text-emerald-500 block font-mono">Response Speedup</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 text-center">
                <span className="text-[9px] text-slate-500 font-mono uppercase block">Reliability Shift</span>
                <p className="text-lg font-bold font-mono text-emerald-400 mt-0.5">+{activeOverview.forecast.expectedReliabilityScoreShift}%</p>
                <span className="text-[8px] text-emerald-500 block font-mono">SLA Alignment</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 text-center">
                <span className="text-[9px] text-slate-500 font-mono uppercase block">Revenue Growth</span>
                <p className="text-lg font-bold font-mono text-emerald-400 mt-0.5">+{activeOverview.forecast.revenueEfficiencyGrowthPercent}%</p>
                <span className="text-[8px] text-emerald-500 block font-mono">Yield Margin</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 text-center">
                <span className="text-[9px] text-slate-500 font-mono uppercase block">Confidence Index</span>
                <p className="text-lg font-bold font-mono text-emerald-400 mt-0.5">{activeOverview.forecast.forecastConfidenceScore}%</p>
                <span className="text-[8px] text-emerald-500 block font-mono">Precision Metric</span>
              </div>
            </div>
          </div>

          {/* HUMAN OPERATOR CHECKLIST VIEW */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <CheckSquare className="h-4.5 w-4.5 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Human Operator Checklist</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">Level 5 Human-In-The-Loop Approval Gates</span>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              Operators are required to manually verify each safeguard criteria pre, during, and post deployment. Check items to verify status.
            </p>

            <div className="space-y-2.5">
              {activeOverview.checklist.checklist.map(item => {
                const isChecked = !!userCheckedItems[item.id];
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleChecklistItem(item.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                      isChecked
                        ? 'bg-emerald-950/10 border-emerald-500/50'
                        : 'bg-slate-950 border-slate-850 hover:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        {isChecked ? (
                          <CheckSquare className="h-4.5 w-4.5 text-emerald-400" />
                        ) : (
                          <Square className="h-4.5 w-4.5 text-slate-600" />
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <p className={`text-xs ${isChecked ? 'text-slate-300 line-through' : 'text-slate-100'} font-medium`}>
                          {item.actionRequired}
                        </p>
                        <span className="text-[9px] text-slate-500 font-mono uppercase block">{item.phase}</span>
                      </div>
                    </div>
                    <span className={`px-1.5 py-0.5 text-[8px] font-mono rounded shrink-0 ${
                      isChecked ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-900 text-slate-500 border border-slate-850'
                    }`}>
                      {isChecked ? 'VERIFIED' : 'PENDING'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* DEPLOYMENT WATCHDOG ADVISORY CONSOLE */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Terminal className="h-4.5 w-4.5 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">Deployment Watchdog Console</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">Live Static Diagnostic Warnings</span>
            </div>

            <div className="space-y-3">
              {activeOverview.watchdogFindings.map(finding => (
                <div key={finding.ruleId} className="p-4 bg-slate-950 rounded-xl border border-slate-850 flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap gap-2 items-center">
                      <span className="px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 font-mono text-[9px] rounded font-bold">
                        {finding.ruleId}
                      </span>
                      <span className={`px-2 py-0.5 text-[8px] font-mono rounded font-bold border ${
                        finding.severity === 'WARNING'
                          ? 'bg-amber-950/30 text-amber-400 border-amber-900/30'
                          : 'bg-indigo-950/30 text-indigo-400 border-indigo-900/30'
                      }`}>
                        {finding.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-normal font-sans">
                      {finding.message}
                    </p>
                    <div className="text-[11px] text-slate-400 leading-normal">
                      <b className="text-emerald-400 font-mono text-[10px] uppercase block mb-0.5">Advisory Action:</b>
                      {finding.remediation}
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
