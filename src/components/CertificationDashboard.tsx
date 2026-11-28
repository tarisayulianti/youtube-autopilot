import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Award, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Layers, 
  LineChart, 
  Hourglass, 
  Check, 
  X, 
  Zap, 
  FileText, 
  HelpCircle, 
  Sliders, 
  Brain, 
  Dna, 
  TrendingUp, 
  Info,
  Clock,
  Skull
} from 'lucide-react';

interface AuditScoreMatrix {
  // SISA 2c: null = belum ada data — tampilkan "—" / "Belum ada data".
  dataIntegrity: number | null;
  memoryQuality: number | null;
  brainIntelligence: number | null;
  knowledgeReliability: number | null;
  twinAccuracy: number | null;
  simulationScore: number | null;
  executionReadiness: number | null;
  ceoReadiness: number | null;
  realityValidation: number | null;
  causalIntelligence?: number | null;
  autonomousPlanning?: number | null;
  executiveGovernance?: number | null;
  strategicDoctrine?: number | null;
  strategicPolicy?: number | null;
  strategicPortfolio?: number | null;
  executiveMemory?: number | null;
}

interface CeoFailureReason {
  id: string;
  category: string;
  title: string;
  reason: string;
  thresholdScore: number;
  actualScore: number | null;
  critical: boolean;
}

interface CeoCertificationReport {
  certId: string;
  timestamp: string;
  overallScore: number | null;
  certificationLevel: 'LEVEL 0' | 'LEVEL 1' | 'LEVEL 2' | 'LEVEL 3' | 'LEVEL 4' | 'LEVEL 5';
  status: 'passed' | 'failed';
  metrics: AuditScoreMatrix;
  confidence: number;
  freshness: number;
  drift: number | null;
  riskIndex: number | null;
  failures: CeoFailureReason[];
  gapsToNextLevel: string[];
  effortToCloseGaps: string;
}

interface CeoCertificationHistoryLog {
  date: string;
  score: number | null;
  level: string;
  status: 'passed' | 'failed';
}

export default function CertificationDashboard() {
  const [report, setReport] = useState<CeoCertificationReport | null>(null);
  const [historyLogs, setHistoryLogs] = useState<CeoCertificationHistoryLog[]>([]);
  const [regressionInfo, setRegressionInfo] = useState<{ hasRegression: boolean; scoreDifference: number; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const [activeTab, setActiveTab] = useState<'matrix' | 'failures' | 'gaps' | 'runs'>('matrix');

  const fetchCertificationData = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [repRes, histRes] = await Promise.all([
        fetch('/api/certification/report'),
        fetch('/api/certification/history')
      ]);

      if (!repRes.ok) {
        throw new Error("Unable to read latest system-wide CEO certification status report.");
      }

      const repData = await repRes.json();
      setReport(repData.report);
      setRegressionInfo(repData.regression);

      if (histRes.ok) {
        setHistoryLogs(await histRes.json());
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed retrieving certification logs.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTriggerAudit = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/certification/run', {
        method: 'POST'
      });

      if (!res.ok) {
        throw new Error("Manual certification verification run was aborted by security gateway.");
      }

      const resData = await res.json();
      setReport(resData.report);
      setRegressionInfo(resData.regression);

      // Refresh history
      const histRes = await fetch('/api/certification/history');
      if (histRes.ok) {
        setHistoryLogs(await histRes.json());
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Certification audit failed to run.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificationData();
  }, []);

  const getLevelBadgeStyle = (level: string) => {
    switch (level) {
      case 'LEVEL 5':
        return 'bg-gradient-to-r from-emerald-500 to-indigo-600 text-slate-950 font-black px-4 py-1.5 rounded-xl uppercase tracking-wider scale-105 shadow-xl shadow-indigo-500/10';
      case 'LEVEL 4':
        return 'bg-indigo-500 text-slate-950 px-4 py-1.5 rounded-xl font-bold uppercase tracking-wide shadow-lg shadow-indigo-500/15';
      case 'LEVEL 3':
        return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded-xl font-bold uppercase';
      case 'LEVEL 2':
        return 'bg-amber-500/15 text-amber-400 border border-amber-500/20 px-3 py-1 rounded-xl';
      case 'LEVEL 1':
        return 'bg-slate-800 text-slate-300 border border-white/5 px-3 py-1 rounded-xl';
      default:
        return 'bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1 rounded-xl';
    }
  };

  const getLevelDescription = (level: string) => {
    switch (level) {
      case 'LEVEL 5':
        return 'Self-Optimizing - Full autonomous closed-loop operation with active feedback adaptation.';
      case 'LEVEL 4':
        return 'Autonomous - Ready for direct autopilot enactments under minimal governance supervision.';
      case 'LEVEL 3':
        return 'Semi-Autonomous - Recommended actions generated dynamically; requires human verify loops.';
      case 'LEVEL 2':
        return 'Assited - Provides data insights with structured, manual recommendation triggers.';
      case 'LEVEL 1':
        return 'Experimental - System collects initial baseline metadata patterns without active action capabilities.';
      default:
        return 'Not Ready - Missing core telemetry data integrations or metrics parameters.';
    }
  };

  // SISA 2c: hanya kategori A–I yang dirender di sini (J–P opsional,
  // tidak masuk matriks dashboard ini).
  type MatrixKey = 'dataIntegrity' | 'memoryQuality' | 'brainIntelligence' | 'knowledgeReliability' | 'twinAccuracy' | 'simulationScore' | 'executionReadiness' | 'ceoReadiness' | 'realityValidation';
  const categoryLabels: Record<MatrixKey, { label: string; desc: string; thresh: number }> = {
    dataIntegrity: { label: 'Category A: YouTube Data Integrity', desc: 'OAuth tokens validation, recovery thresholds, duplicate avoidance.', thresh: 85 },
    memoryQuality: { label: 'Category B: Vector Memory Quality', desc: 'Deduplicated node density, multi-dimensional embedding recall indices.', thresh: 80 },
    brainIntelligence: { label: 'Category C: Learning Brain Validation', desc: 'Pattern accuracy margins, confidence score drift metrics.', thresh: 85 },
    knowledgeReliability: { label: 'Category D: Knowledge Graph Validation', desc: 'Semantic relation reliability, entity density calculations.', thresh: 80 },
    twinAccuracy: { label: 'Category E: Channel Twin Validation', desc: 'Digital creator preferences profile alignment and behavior forecasts.', thresh: 85 },
    simulationScore: { label: 'Category F: Counterfactual Simulation', desc: 'Scenario replication, low error bounds on opportunity projections.', thresh: 85 },
    executionReadiness: { label: 'Category G: Execution Engine Validation', desc: 'Lock mechanisms resilience, human-algorithm approval integrity.', thresh: 90 },
    ceoReadiness: { label: 'Category H: CEO Readiness Validation', desc: 'Unified readiness indicators and system stability metrics.', thresh: 90 },
    realityValidation: { label: 'Category I: Reality Validation', desc: 'Closed-loop validation against actual YouTube outcomes.', thresh: 90 },
  };

  return (
    <div className="space-y-6" id="ceo-certification-dashboard-root">
      
      {/* HEADER SECTION */}
      <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none animate-pulse" />
        
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded text-[9px] font-mono uppercase font-bold tracking-widest">
              L4 Autonomy Certification
            </span>
            <span className="text-xs text-slate-500 font-mono">• Patch F Validation Layer</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">CEO Certification Engine</h2>
          <p className="text-xs text-slate-400 max-w-2xl leading-normal font-mono">
            Validating complete intelligence frameworks across Modules 18-23 to certify deep channel automation capability as a Level 4 Autonomous Creator System.
          </p>
        </div>

        <div className="z-10 flex gap-2">
          <button
            onClick={handleTriggerAudit}
            disabled={isLoading}
            className="bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-900 text-slate-950 font-bold font-mono text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-500/10 flex items-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Enact Audit Validation</span>
          </button>
        </div>
      </div>

      {/* ERROR SUMMARY */}
      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl flex items-center gap-3 text-red-400 text-xs font-mono">
          <XCircle className="w-5 h-5 shrink-0" />
          <span>Certification Engine Fault: {errorMessage}</span>
        </div>
      )}

      {/* COMPACT REGRESSION ALERTS */}
      {regressionInfo?.hasRegression && (
        <div className="bg-amber-500/10 border border-amber-500/30 p-3.5 rounded-xl flex items-center justify-between gap-3 text-amber-400 text-xs font-mono">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4.5 h-4.5 shrink-0 text-amber-500 animate-bounce" />
            <span><strong>Performance Regression Alert:</strong> {regressionInfo.message}</span>
          </div>
          <span className="text-[10px] bg-amber-500/20 border border-amber-500/35 px-2 py-0.5 rounded font-black">-{regressionInfo.scoreDifference} PTS</span>
        </div>
      )}

      {report && (
        <>
          {/* TOP SUMMARY BAR STATS */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            
            {/* CURRENT CERTIFICATE CARD (7/12) */}
            <div className="md:col-span-7 bg-gradient-to-b from-slate-900 to-slate-950 border border-white/10 p-5 rounded-2xl flex flex-col justify-between relative overflow-hidden">
              <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono text-slate-500 uppercase font-bold">Certification Status</span>
                    <h3 className="text-lg font-black text-slate-100 flex items-center gap-2">
                      <Award className="w-5 h-5 text-indigo-400" />
                      AUTONOMY STATUS REPORT
                    </h3>
                  </div>
                  
                  {report.status === 'passed' ? (
                    <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                      <Check className="w-4 h-4 text-emerald-400" /> PASSED LEVEL 4+
                    </span>
                  ) : (
                    <span className="bg-red-500/15 text-red-400 border border-red-500/30 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                      <Skull className="w-4 h-4 text-red-400 animate-pulse" /> CERTIFICATION BLOCKED
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 border-y border-white/5 py-4">
                  <div>
                    <span className="text-[9px] font-mono text-slate-500 uppercase block">Certification Level</span>
                    <span className={`inline-block mt-1 ${getLevelBadgeStyle(report.certificationLevel)}`}>
                      {report.certificationLevel}
                    </span>
                  </div>

                  <div>
                    <span className="text-[9px] font-mono text-slate-500 uppercase block">Verification Score</span>
                    <strong className="text-3xl font-mono text-white font-black block tracking-tight mt-0.5">
                      {report.overallScore != null ? report.overallScore : "—"}<span className="text-sm font-normal text-slate-500">/100</span>
                    </strong>
                    {report.overallScore == null && (
                      <span className="text-[10px] font-mono text-slate-500 block mt-1">Belum ada data — tidak satu pun kategori terukur.</span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-400 font-mono leading-relaxed italic">
                  &ldquo;{getLevelDescription(report.certificationLevel)}&rdquo;
                </p>
              </div>

              <div className="flex justify-between text-[10px] font-mono text-slate-500 pt-4 border-t border-white/5 mt-4">
                <span>Confidence Index: <strong className="text-indigo-400 font-bold">{report.confidence}%</strong></span>
                <span>Drift: <strong className="text-slate-200">{report.drift != null ? `${report.drift}%` : "—"}</strong></span>
                <span>Freshness: <strong className="text-emerald-400 font-bold">{report.freshness}% (Fresh)</strong></span>
              </div>
            </div>

            {/* RISKS & FAILURES CARD STATS (5/12) */}
            <div className="md:col-span-5 bg-slate-900 border border-white/10 p-5 rounded-2xl flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <span className="text-[10px] font-mono text-slate-500 uppercase block font-bold">System Vulnerability Metrics</span>
                
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-xs font-mono text-slate-300">Composite Risk Index</span>
                  <div className="text-right">
                    <strong className={`font-mono text-sm ${report.riskIndex != null && report.riskIndex > 30 ? 'text-red-400' : 'text-slate-250'}`}>{report.riskIndex != null ? `${report.riskIndex}%` : "—"}</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-xs font-mono text-slate-300">Current Validation Errors</span>
                  <strong className={`font-mono text-sm ${report.failures.length > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {report.failures.length} active failures
                  </strong>
                </div>

                <div className="flex items-center justify-between border-b border-white/5 pb-2 z-10">
                  <span className="text-xs font-mono text-slate-300">Last Evaluated Run</span>
                  <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10">
                    {new Date(report.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-white/5 text-[11px] font-mono text-slate-400 leading-normal">
                {report.status === 'passed' ? (
                  <span className="text-emerald-400 font-bold block mb-1">✓ No Critical Gaps Met</span>
                ) : (
                  <span className="text-red-400 font-bold block mb-1">✗ Failed Autopilot Constraints</span>
                )}
                Execution autopilot requires all categories to align with L4 safety covenants. Automatic locks remain active on live production endpoints.
              </div>
            </div>

          </div>

          {/* GRANULAR AUDITING SHEETS & GAPS BREAKDOWN */}
          <div className="bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col space-y-5">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/5 pb-3 gap-2">
              <span className="text-xs font-bold font-mono text-white uppercase flex items-center gap-1.5">
                <Sliders className="w-4.5 h-4.5 text-indigo-400" />
                Certification Audit Explorer
              </span>

              {/* SECTION NAVIGATION PILLS */}
              <div className="flex bg-slate-950 p-1 border border-white/5 rounded-lg text-[10px] font-mono">
                <button
                  onClick={() => setActiveTab('matrix')}
                  className={`px-3 py-1.5 rounded transition ${activeTab === 'matrix' ? 'bg-indigo-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                >
                  Audit Scores Matrix
                </button>
                <button
                  onClick={() => setActiveTab('failures')}
                  className={`px-3 py-1.5 rounded transition relative ${activeTab === 'failures' ? 'bg-indigo-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                >
                  Failure Logs
                  {report.failures.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white font-bold h-4 w-4 rounded-full text-[8px] flex items-center justify-center border border-slate-900">
                      {report.failures.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('gaps')}
                  className={`px-3 py-1.5 rounded transition ${activeTab === 'gaps' ? 'bg-indigo-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                >
                  Gap Remediation Gaps
                </button>
                <button
                  onClick={() => setActiveTab('runs')}
                  className={`px-3 py-1.5 rounded transition ${activeTab === 'runs' ? 'bg-indigo-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                >
                  Runs Timeline Score history
                </button>
              </div>
            </div>

            {/* TAB CONTENT: MATRIX VIEW */}
            {activeTab === 'matrix' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(Object.keys(categoryLabels) as Array<MatrixKey>).map((key) => {
                    const item = categoryLabels[key];
                    const val = report.metrics[key];
                    // SISA 2c: null = belum ada data — tampilkan "—" dan
                    // JANGAN warnai merah seolah gagal terukur, dan
                    // JANGAN isi bar dari 0.
                    const unmeasured = val == null;
                    const failedThresh = !unmeasured && (val as number) < item.thresh;

                    return (
                      <div
                        key={key}
                        className={`p-3.5 rounded-xl border font-mono ${
                          unmeasured
                            ? 'bg-slate-950/40 border-white/5'
                            : failedThresh
                            ? 'bg-red-500/5 border-red-500/20'
                            : 'bg-slate-950/40 border-white/5'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2.5">
                          <div>
                            <span className="text-xs font-bold text-slate-100 block">{item.label}</span>
                            <span className="text-[10px] text-slate-500 block leading-normal mt-0.5">{item.desc}</span>
                          </div>

                          <div className="text-right">
                            <span className={`text-base font-black ${unmeasured ? 'text-slate-400' : failedThresh ? 'text-red-400' : 'text-emerald-400'}`}>
                              {unmeasured ? "—" : val}
                            </span>
                            <span className="text-[9px] text-slate-500 block">{unmeasured ? "Belum ada data" : `Thresh: ${item.thresh}`}</span>
                          </div>
                        </div>

                        <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${unmeasured ? 'bg-slate-600' : failedThresh ? 'bg-red-500' : 'bg-emerald-500'}`}
                            style={{ width: `${unmeasured ? 0 : (val as number)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB CONTENT: FAILURES VIEW */}
            {activeTab === 'failures' && (
              <div className="space-y-3">
                {report.failures.length > 0 ? (
                  report.failures.map((f, idx) => (
                    <div key={idx} className="bg-slate-950 p-4 border border-red-500/25 rounded-xl flex items-start gap-3.5">
                      <div className="bg-red-500/10 p-2 border border-red-500/20 rounded-md text-red-400 shrink-0">
                        <AlertTriangle className="w-5 h-5 shrink-0" />
                      </div>
                      <div className="space-y-1 font-mono text-xs">
                        <div className="flex gap-2.5 items-center">
                          <span className="text-[9px] bg-red-500/15 text-red-400 px-2 py-0.5 rounded border border-red-500/25 font-bold uppercase tracking-wider">{f.category}</span>
                          <span className="text-white font-bold">{f.title}</span>
                        </div>
                        <p className="text-slate-300 text-[11px] leading-relaxed pt-1">{f.reason}</p>
                        <div className="flex gap-4 pt-1 text-[10px] text-slate-500">
                          <span>Threshold expected: <strong className="text-red-400">{f.thresholdScore}</strong></span>
                          <span>Actual: <strong className="text-red-400">{f.actualScore != null ? f.actualScore : "— (belum terukur)"}</strong></span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 border border-dashed border-white/5 rounded-xl font-mono text-slate-500 text-xs italic">
                    No validation failures identified. All systems conform within Level 4 operating covenants.
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: GAPS & PLAN */}
            {activeTab === 'gaps' && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <span className="text-[10px] uppercase font-bold text-indigo-400 font-mono tracking-widest block">Level 4 and Level 5 Gaps Roadmaps</span>
                  <div className="space-y-2">
                    {report.gapsToNextLevel.map((gap, i) => (
                      <div key={i} className="bg-slate-950 p-3 rounded-lg border border-white/5 flex items-start gap-2.5 font-mono text-[11px] text-slate-300">
                        <div className="h-4.5 w-4.5 bg-indigo-500/10 rounded-full border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 font-bold">
                          {i+1}
                        </div>
                        <span className="leading-relaxed">{gap}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="text-[10px] uppercase font-bold text-emerald-400 font-mono tracking-widest block">Estimated Effort Matrix to Close Each Gap</span>
                  <pre className="p-4 bg-slate-950 border border-white/5 rounded-xl font-mono text-[10px] text-slate-400 leading-normal overflow-x-auto">
                    {report.effortToCloseGaps}
                  </pre>
                </div>
              </div>
            )}

            {/* TAB CONTENT: PAST LOGS VIEW */}
            {activeTab === 'runs' && (
              <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                {historyLogs.length > 0 ? (
                  historyLogs.map((log, idx) => (
                    <div key={idx} className="bg-slate-950 p-2.5 border border-white/5 rounded-lg flex justify-between items-center font-mono text-[10px]">
                      <div className="flex gap-4 text-slate-400">
                        <span>[{log.date}]</span>
                        <span className="text-slate-100 font-bold">Autonomy: {log.level}</span>
                        <span>Verification score: <strong className="text-slate-200">{log.score != null ? log.score : "—"}</strong></span>
                      </div>
                      
                      {log.status === 'passed' ? (
                        <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded text-[8px] font-black tracking-wider uppercase">Conform</span>
                      ) : (
                        <span className="text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded text-[8px] font-black tracking-wider uppercase">Fail</span>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 italic text-slate-500 font-mono text-xs">
                    No historic certification logs has been compiled. Enable manual audits to populate list structures.
                  </div>
                )}
              </div>
            )}

          </div>
        </>
      )}

    </div>
  );
}
