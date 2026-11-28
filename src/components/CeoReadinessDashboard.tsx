import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  TrendingUp, 
  AlertOctagon, 
  Server, 
  Key, 
  Sparkles, 
  FileSpreadsheet, 
  ClipboardCheck, 
  ArrowRight, 
  HelpCircle, 
  RefreshCw,
  Clock,
  Gauge,
  TrendingDown,
  Info
} from 'lucide-react';

interface AuditMetrics {
  predictionAccuracy: number;
  twinAccuracy: number;
  simulationAccuracy: number;
  patternStability: number;
  knowledgeConfidence: number;
  brainHealth: number;
  dataQuality: number;
  reliability: number;
}

interface FailureAnalytic {
  id: string;
  category: string;
  title: string;
  reason: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedRecoveryImpact: number;
}

interface CEORecommendation {
  id: string;
  title: string;
  action: string;
  targetMetric: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedImpactHours: number;
}

interface CEOReadinessReport {
  reportId: string;
  auditDate: string;
  overallScore: number;
  maturityLevel: 'LEVEL 0' | 'LEVEL 1' | 'LEVEL 2' | 'LEVEL 3' | 'LEVEL 4';
  metrics: AuditMetrics;
  failures: FailureAnalytic[];
  recommendations: CEORecommendation[];
}

interface CeoMaturityHistoryLog {
  date: string;
  overallScore: number;
  maturityLevel: string;
}

export default function CeoReadinessDashboard() {
  const [report, setReport] = useState<CEOReadinessReport | null>(null);
  const [history, setHistory] = useState<CeoMaturityHistoryLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeMetricTab, setActiveMetricTab] = useState<keyof AuditMetrics>('predictionAccuracy');

  const fetchAuditData = async (force: boolean = false) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const endpoint = force ? '/api/ceo-readiness/run-audit' : '/api/ceo-readiness/report';
      const method = force ? 'POST' : 'GET';
      
      const [repRes, histRes] = await Promise.all([
        fetch(endpoint, { method }),
        fetch('/api/ceo-readiness/history')
      ]);

      if (!repRes.ok) throw new Error('Failed to run CEO state audit.');
      const repData = await repRes.json();
      setReport(repData);

      if (histRes.ok) {
        setHistory(await histRes.json());
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Audit validation engine timed out compile.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditData(false);
  }, []);

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4 font-mono bg-slate-950 border border-white/5 rounded-2xl">
        <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
        <span className="text-xs text-slate-400">Loading governance metrics...</span>
      </div>
    );
  }

  const { overallScore, maturityLevel, metrics, failures, recommendations } = report;

  // Maturity Meta mapping
  const levelNames = {
    'LEVEL 0': { label: 'Experimental', desc: 'Autopilot completely locked. Safe defaults active.', color: 'text-red-400 border-red-500/20 bg-red-500/5' },
    'LEVEL 1': { label: 'Advisory Mode', desc: 'Read-only recommendations compiled. No mutations permitted.', color: 'text-amber-400 border-amber-500/20 bg-amber-500/5' },
    'LEVEL 2': { label: 'Decision Support', desc: 'Can weigh optimal creative styles. Safe human review compulsory.', color: 'text-yellow-400 border-yellow-500/20 bg-yellow-500/5' },
    'LEVEL 3': { label: 'Semi-Autonomous', desc: 'Autogenerate layouts, scripts, tags and metadata sets. Approvals required.', color: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5' },
    'LEVEL 4': { label: 'Autonomous CEO', desc: 'Full autonomous creative loop unlocked. Eligible for Module 23 agents.', color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' },
  };

  const currentLevelInfo = levelNames[maturityLevel] || levelNames['LEVEL 0'];

  const scoreLabels: Record<keyof AuditMetrics, string> = {
    predictionAccuracy: 'Prediction Accuracy',
    twinAccuracy: 'Channel Twin Match',
    simulationAccuracy: 'Simulation Recall',
    patternStability: 'Pattern Stability',
    knowledgeConfidence: 'Graph Confidence',
    brainHealth: 'Brain Health Status',
    dataQuality: 'Data Integrity',
    reliability: 'Platform Reliability'
  };

  const getMetricProgressColor = (score: number) => {
    if (score >= 95) return 'bg-emerald-500';
    if (score >= 85) return 'bg-indigo-500';
    if (score >= 75) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6" id="ceo-readiness-dashboard-root">
      
      {/* Upper Governance Status Banner */}
      <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-60 h-60 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 text-[9px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-md font-bold uppercase tracking-wider">
              Autonomous Governance
            </span>
            <span className="text-[10px] font-mono text-slate-500">• Managed SLA</span>
          </div>
          <h2 className="text-xl font-bold font-sans tracking-tight text-white">CEO Readiness Validation Audit</h2>
          <p className="text-xs text-slate-400 leading-normal max-w-2xl">
            This module evaluates the system's operational statistics inside a formal multi-layer governance framework. A rating of **Level 4 (95+)** is strictly required to unlock any autonomous publication functions.
          </p>
        </div>

        <button
          onClick={() => fetchAuditData(true)}
          disabled={isLoading}
          className="shrink-0 bg-indigo-500 hover:bg-indigo-400 disabled:bg-indigo-800 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/10"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Simulating Audit...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>Re-Run Audit</span>
            </>
          )}
        </button>
      </div>

      {/* Main Score Board and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* BIG COMPOSITE SCORE GAUGE (5/12) */}
        <div className="lg:col-span-5 bg-slate-900/60 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex flex-col justify-between space-y-6 relative">
          
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <span className="text-xs font-bold font-mono tracking-wide text-white uppercase flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-emerald-400" />
              Maturity Integration Matrix
            </span>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">READY</span>
          </div>

          <div className="flex flex-col items-center py-6">
            {/* Visual Gauge */}
            <div className="relative w-44 h-44 flex items-center justify-center rounded-full border-4 border-dashed border-white/5 bg-slate-950/40">
              
              {/* Colored progress sweep concept */}
              <div className="absolute inset-2 rounded-full border border-indigo-500/20 flex flex-col items-center justify-center">
                <span className="text-5xl font-mono font-black text-white tracking-tight">{overallScore}</span>
                <span className="text-[10px] font-mono text-slate-400 uppercase mt-1 tracking-widest">Composite Index</span>
              </div>
            </div>

            <div className="mt-6 text-center space-y-1.5">
              <div className={`inline-flex px-3 py-1 rounded-full border text-xs font-mono font-bold tracking-wider uppercase ${currentLevelInfo.color}`}>
                Maturity Gate: {maturityLevel}
              </div>
              <h3 className="text-base font-bold text-white mt-1">{currentLevelInfo.label}</h3>
              <p className="text-[11px] text-slate-400 font-mono tracking-tight leading-normal px-4">
                {currentLevelInfo.desc}
              </p>
            </div>
          </div>

          <div className="p-3 bg-slate-950/50 rounded-xl border border-white/5 flex items-center justify-between gap-4 font-mono text-xs">
            <span className="text-slate-400">Pass Gate Unlock Status</span>
            {overallScore >= 95 ? (
              <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">ELIGHIBLE FOR MODULE 23</span>
            ) : (
              <span className="text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">AUTOPILOT LOCKOUT (95+ REQD)</span>
            )}
          </div>

        </div>

        {/* 8 SUBCATEGORY RATING BARS (7/12) */}
        <div className="lg:col-span-7 bg-slate-900/60 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex flex-col justify-between space-y-4">
          
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <span className="text-xs font-bold font-mono tracking-wide text-white uppercase flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-indigo-400" />
              Comprehensive Weighted Score Matrix
            </span>
            <span className="text-[10px] font-mono text-slate-400">Audit execution parameters</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {(Object.keys(metrics) as Array<keyof AuditMetrics>).map((key) => {
              const score = metrics[key];
              const isSelected = activeMetricTab === key;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveMetricTab(key)}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    isSelected 
                      ? 'bg-slate-950 border-indigo-500/30 shadow-lg' 
                      : 'bg-slate-950/40 border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-mono font-bold text-slate-300">{scoreLabels[key]}</span>
                    <span className="text-xs font-mono font-black text-white">{score}%</span>
                  </div>

                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${getMetricProgressColor(score)}`}
                      style={{ width: `${score}%` }}
                    />
                  </div>
                  
                  {/* Visual Category thresholds marker */}
                  <div className="flex justify-between text-[8px] text-slate-500 font-mono mt-1">
                    <span>Target: {key === 'dataQuality' || key === 'reliability' ? '95%' : key === 'predictionAccuracy' || key === 'twinAccuracy' || key === 'brainHealth' ? '90%' : '85%'}</span>
                    <span>Status: {score >= 90 ? 'Healthy' : 'Decay Risk'}</span>
                  </div>
                </button>
              );
            })}

          </div>

          <p className="text-[10px] text-slate-500 font-mono italic leading-none pt-2">
            * Click any grid element above to track dynamic parameters inside metadata models.
          </p>

        </div>

      </div>

      {/* RISKS ANALYSIS, CORRECTIVE STRATEGIES, HISTORY DIAGNOSTICS */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-fade-in">
        
        {/* FAILURE DIAGNOSTICS (6/12) */}
        <div className="xl:col-span-6 bg-slate-900 border border-white/10 p-5 rounded-2xl">
          <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
            <span className="text-xs font-bold font-mono tracking-wide text-white uppercase flex items-center gap-1.5">
              <AlertOctagon className="w-4.5 h-4.5 text-amber-500" />
              Active Failures & Drift Monitors ({failures.length})
            </span>
            <span className="text-[10px] font-mono text-slate-500">Live checks list</span>
          </div>

          <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
            {failures.length > 0 ? (
              failures.map((f) => (
                <div key={f.id} className="bg-slate-950 p-3.5 border border-white/5 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9px] font-mono uppercase bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-bold font-mono">
                      {f.category}
                    </span>
                    <span className={`px-2 py-0.2 rounded font-bold font-mono text-[8px] border ${
                      f.severity === 'CRITICAL' ? 'bg-red-500/15 text-red-400 border-red-500/30' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>
                      {f.severity}
                    </span>
                  </div>
                  
                  <h4 className="text-xs font-bold text-slate-100 font-mono">{f.title}</h4>
                  <p className="text-[10px] text-slate-400 font-mono leading-relaxed">{f.reason}</p>

                  <div className="flex items-center justify-between font-mono text-[9px] text-slate-500 pt-1">
                    <span>Priority: {f.priority}</span>
                    <span className="text-emerald-400 font-bold text-right">Est. Improvement Impact: +{f.estimatedRecoveryImpact} pts</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16 text-slate-500 font-mono text-xs italic">
                No critical discrepancies detected. All systems operating inside regulatory thresholds.
              </div>
            )}
          </div>
        </div>

        {/* ROADMAP / CORRECTIVE STRATEGY (6/12) */}
        <div className="xl:col-span-6 bg-slate-900 border border-white/10 p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
              <span className="text-xs font-bold font-mono tracking-wide text-white uppercase flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4 text-emerald-400" />
                Corrective Strategy & Improvement Roadmap
              </span>
              <span className="text-[10px] font-mono text-emerald-400">Governance-driven SLA</span>
            </div>

            <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
              {recommendations.map((rec, idx) => (
                <div key={rec.id} className="p-3.5 bg-slate-950/60 rounded-xl border border-white/5 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0 font-mono text-xs font-bold">
                    {idx + 1}
                  </div>
                  <div className="space-y-1 leading-normal">
                    <h4 className="text-xs font-bold text-white font-sans">{rec.title}</h4>
                    <p className="text-[10px] text-slate-400 font-mono leading-relaxed">{rec.action}</p>
                    <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 pt-1.5">
                      <span>Target: <strong className="text-slate-300">{rec.targetMetric}</strong></span>
                      <span>Estimated Action Time: {rec.estimatedImpactHours} hr</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3.5 bg-indigo-500/5 border border-indigo-500/10 rounded-xl flex items-center gap-3 font-mono mt-4">
            <Info className="w-4 h-4 text-indigo-400 shrink-0" />
            <p className="text-[9px] leading-relaxed text-indigo-300/80">
              Applying mapped recommendation improvements directly aligns predictive models, stabilizing the Composite Readiness rating upwards for Module 23 eligibility.
            </p>
          </div>
        </div>

      </div>

      {/* METRIC REPORT SUMMARY BOXES */}
      <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl">
        <h3 className="text-xs font-bold font-mono text-white uppercase mb-4 flex items-center gap-1 bg-slate-950 px-3 py-1.5 rounded-lg w-max border border-white/5">
          <Server className="w-3.5 h-3.5 text-indigo-400" />
          Technical Governance Snapshot
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-950 rounded-xl border border-white/5 space-y-1">
            <span className="text-[9px] font-mono uppercase text-slate-500">Executive Summary</span>
            <p className="text-[10px] font-mono text-slate-300 leading-normal line-clamp-4">
              {compileExecutiveSummary(overallScore, maturityLevel)}
            </p>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-white/5 space-y-1">
            <span className="text-[9px] font-mono uppercase text-slate-500">Scalability Verification</span>
            <p className="text-[10px] font-mono text-slate-300 leading-normal">
              Architecture supports: **1,000 channels**, **100,000 predictions**, and **100,000 simulation records** asynchronously, utilizing low-compute memory caches.
            </p>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-white/5 space-y-1">
            <span className="text-[9px] font-mono uppercase text-slate-500">Underpinning Platform Rules</span>
            <p className="text-[10px] font-mono text-slate-300 leading-normal">
              Strict Non-Destructive active locks prevent publication actions. No production modules are refactored, ensuring complete database backwards compatibility.
            </p>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-white/5 space-y-1">
            <span className="text-[9px] font-mono uppercase text-slate-500">Audit History Timeline</span>
            <div className="max-h-[70px] overflow-y-auto space-y-1 pr-1 font-mono text-[9px] text-slate-400">
              {history.slice(0, 3).map((h, i) => (
                <div key={i} className="flex justify-between items-center border-b border-white/5 pb-0.5">
                  <span>{h.date}</span>
                  <span className="font-bold text-white">{h.overallScore} pt</span>
                </div>
              ))}
              {history.length === 0 && <span className="italic text-slate-600">No logs saved yet.</span>}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

function compileExecutiveSummary(score: number, level: string): string {
  switch (level) {
    case 'LEVEL 4':
      return `Autonomous CEO Ready validation active. The platform has achieved maximum architectural maturity with a composite rating of ${score}/100. Ready for complete autonomous strategist integration.`;
    case 'LEVEL 3':
      return `Semi-Autonomous clearance active. Score is ${score}/100. Platform possesses strong predictive power to construct drafts, optimize thumbnail styles, and compute publication timers, but retains human verification gates as standard protocol.`;
    case 'LEVEL 2':
      return `Advisory & Strategy Recommendation clearance active. Score is ${score}/100. Qualified to support complex human creators but pending stability confirmations for autopilot activation.`;
    case 'LEVEL 1':
      return `Advisory trial parameters verified. Score is ${score}/100. Safe for passive analytics tracking logs only.`;
    default:
      return `Platform is in an experimental state with an audit of ${score}/100. Low data saturation detected. Autopilot controls are strictly locks/blacklisted.`;
  }
}
