import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  GitBranch,
  Target,
  Award,
  BookOpen,
  Sparkles,
  Search,
  Zap,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  ArrowRight,
  Database,
  Briefcase,
  TrendingUp,
  Sliders,
  Play
} from 'lucide-react';

export default function RevenueDecisionIntegrationDashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>('brain');

  const fetchIntegrationData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/revenue/integration/report');
      if (res.ok) {
        const payload = await res.json();
        setData(payload);
      }
    } catch (err) {
      console.error('Failed fetching Revenue Decision Integration report:', err);
    } finally {
      setLoading(false);
    }
  };

  const executeAuditScan = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/revenue/integration/run', { method: 'POST' });
      if (res.ok) {
        const payload = await res.json();
        if (payload.success) {
          setData(payload.report);
        }
      }
    } catch (err) {
      console.error('Failed triggering dynamic alignment audit run:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntegrationData();
  }, []);

  // Safe structured fallbacks for mock/loading states
  const scores = data?.scores || {
    strategicInfluence: 75,
    plannerInfluence: 75,
    councilInfluence: 78,
    portfolioInfluence: 0,
    memoryInfluence: 33,
    experimentInfluence: 66,
    loopCompleteness: 60,
    revenueGovernanceBrainScore: 48,
    classification: 'REVENUE_ANALYTICS_LAYER'
  };

  const loop = data?.loop || {
    loopCompletenessScore: 60,
    loopIntegrityScore: 61,
    loopReliabilityScore: 55,
    steps: [
      { stepName: 'Revenue Intelligence -> Strategic Planner', sourceModule: 'Module 29', targetModule: 'Module 25', isConnectionVerified: true, reliabilityMetric: 95, evidence: 'Transmitted proposals matching revenue status.' },
      { stepName: 'Planner Decisions -> Executive Council Review', sourceModule: 'Module 25', targetModule: 'Module 23', isConnectionVerified: true, reliabilityMetric: 100, evidence: 'Revenue Intelligence Delegate is active.' },
      { stepName: 'Executive Council -> Strategic Portfolio Allocations', sourceModule: 'Module 23', targetModule: 'Module 26D', isConnectionVerified: false, reliabilityMetric: 0, evidence: 'Isolated from active portfolio allocations.' },
      { stepName: 'Execution Outcomes -> Memory Storage', sourceModule: 'Strategic-Portfolio', targetModule: 'Module 22', isConnectionVerified: true, reliabilityMetric: 33, evidence: 'Logged outcomes inside memory stores.' },
      { stepName: 'Memory Nodes -> Revenue Evaluation Tuning', sourceModule: 'Module 22', targetModule: 'Module 29', isConnectionVerified: true, reliabilityMetric: 90, evidence: 'Scans outcome logs.' }
    ],
    auditLog: []
  };

  const signals = data?.signals || [
    { id: 'sig-1', type: 'THREAT', title: 'CPM Yield Compression Alert', description: 'Current RPM is below optimal values.', severity: 'HIGH', metricSource: 'AdSense RPM Engine', metricCurrentValue: 8.85, strategicImpact: 'Will degrade monthly profit margins.' }
  ];

  const planner = data?.planner || [
    { id: 'p1', category: 'OPTIMIZATION', title: 'CPM Yield Compression - Proposal Link', description: 'Optimization proposal for CPM values.', targetMetricName: 'RPM', expectedMetricValue: '+$1.50', justification: 'Derived from telemetry', estimatedEffortDays: 3, priorityScore: 75, isRuntimeTransmitted: true }
  ];

  const council = data?.council || {
    participationRatePercent: 100,
    influenceScore: 60,
    adoptionRatePercent: 90,
    delegateVote: { voterName: 'Revenue Intelligence Delegate', stance: 'APPROVE', narrativeJustification: 'Strong general growth patterns.', criteriaScores: { roiRating: 80, rpmRating: 75, stabilityRating: 60, sponsorSafetyRating: 80, affiliateRating: 85 } },
    councilImpactSummary: 'Active voter on council agendas.',
    isRegisteredOnAgenda: true
  };

  const portfolio = data?.portfolio || {
    allocationInfluenceScore: 0,
    portfolioAdoptionScore: 0,
    recommendedPackages: [
      { assetClassOrSource: 'Google AdSense (Video CPM)', recommendedAction: 'MAINTAIN', scoreImpactMultiplier: 1.2, justification: 'Calibrated to optimize yield', isNativelyAdmittedByStrategicEngine: false }
    ],
    physicalAuditEvidence: 'No imports discovered inside strategic-portfolio folder.'
  };

  const memory = data?.memory || {
    revenueKnowledgeCoveragePercent: 33,
    revenueLearningQualityPercent: 66,
    revenueMemoryIntegrationScore: 50,
    recentDecisions: [],
    recentLessons: []
  };

  const experiments = data?.experiments || {
    experimentsScannedCount: 6,
    revenueLinkedExperimentsCount: 2,
    alignmentScore: 66,
    proposals: []
  };

  const watchdogList = data?.watchdogList || [
    { id: 'w-port', category: 'PORTFOLIO_DISCONNECTION', severity: 'CRITICAL', title: 'Capital Feedback Disconnect (Dashboard Syndrome)', description: 'Financial allocations are purely mock visuals. No physical code consumes commercial metrics inside strategic-portfolio.', remediationAction: 'Natively bind portfolio-engine.ts to import and consume getRevenueDB() streams.', isBreached: true }
  ];

  const tabsList = [
    { id: 'brain', label: 'Governance Brain', icon: Award },
    { id: 'loop', label: 'Closed-Loop Auditor', icon: GitBranch },
    { id: 'planner', label: 'Planner Adapter', icon: Target },
    { id: 'council', label: 'Delegate & Council', icon: ShieldCheck },
    { id: 'portfolio', label: 'Capital Control', icon: Briefcase },
    { id: 'memory', label: 'Memory Bridge', icon: BookOpen },
    { id: 'experiment', label: 'A/B Experimentation', icon: Sparkles },
    { id: 'watchdog', label: 'Feedback Alerts', icon: AlertOctagon },
  ];

  return (
    <div className="space-y-6">
      
      {/* SECTION B HEADER */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between border-b border-white/10 pb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 text-rose-450 text-rose-400 font-mono text-xs uppercase tracking-wider font-semibold">
            <Zap className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span>ACTIVATION SUITE — MODULE 29 PATCH B</span>
          </div>
          <h2 className="text-3xl font-black text-white italic tracking-tight">
            Revenue Decision Integration Engine
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-4xl leading-relaxed">
            Transitioning Revenue Intelligence from a static and disconnected **KPI Reporting Layer** into an active **Revenue Governance Brain** that directly guides autonomous AI CEO decision workflows.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={executeAuditScan}
            disabled={loading}
            className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 font-mono text-xs font-bold text-white px-4 py-2.5 rounded-xl transition-all shadow-md cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Execute Live Decision Audit Scan
          </button>
          <button
            onClick={fetchIntegrationData}
            disabled={loading}
            className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 font-mono text-xs font-bold text-slate-300 px-4 py-2.5 rounded-xl transition-all border border-white/10 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sync Telemetry
          </button>
        </div>
      </div>

      {/* CORE STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* COMPOSITE SCORE CARD */}
        <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-5 space-y-2">
          <span className="text-[10px] font-mono font-black text-slate-500 uppercase tracking-widest block">Governance Brain Score</span>
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-extrabold ${scores.revenueGovernanceBrainScore >= 80 ? 'text-emerald-400' : 'text-amber-500'}`}>
              {scores.revenueGovernanceBrainScore}/100
            </span>
            <span className="text-[10px] font-mono uppercase text-slate-400">
              {scores.classification === 'REVENUE_GOVERNANCE_BRAIN' ? 'Activated Brain' : 'Passive Dashboard'}
            </span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div 
              className={`h-full ${scores.revenueGovernanceBrainScore >= 80 ? 'bg-emerald-500' : 'bg-amber-500'}`}
              style={{ width: `${scores.revenueGovernanceBrainScore}%` }}
            />
          </div>
        </div>

        {/* LOOP COMPLETENESS */}
        <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-5 space-y-2">
          <span className="text-[10px] font-mono font-black text-slate-500 uppercase tracking-widest block">Loop Completeness</span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-cyan-400">
              {loop.loopCompletenessScore}%
            </span>
            <span className="text-[10px] font-mono uppercase text-slate-400">
              {loop.loopCompletenessScore === 100 ? 'Fully Integrated' : 'Interrupted'}
            </span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-cyan-400" style={{ width: `${loop.loopCompletenessScore}%` }} />
          </div>
        </div>

        {/* REACHABILITY COVERAGE */}
        <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-5 space-y-2">
          <span className="text-[10px] font-mono font-black text-slate-500 uppercase tracking-widest block">Capital Control Ingress</span>
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-extrabold ${portfolio.portfolioAdoptionScore > 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
              {portfolio.portfolioAdoptionScore}%
            </span>
            <span className="text-[10px] font-mono uppercase text-slate-400">
              {portfolio.portfolioAdoptionScore > 0 ? 'Linked (Live)' : 'Trapped (UI)'}
            </span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div 
              className={`h-full ${portfolio.portfolioAdoptionScore > 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} 
              style={{ width: `${portfolio.portfolioAdoptionScore || 15}%` }} 
            />
          </div>
        </div>

        {/* BLOCKED WARNINGS */}
        <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-5 space-y-2">
          <span className="text-[10px] font-mono font-black text-slate-500 uppercase tracking-widest block">Active Anomalies Detected</span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-amber-500">
              {watchdogList.filter((a: any) => a.isBreached).length}
            </span>
            <span className="text-[10px] font-mono uppercase text-slate-400">Breach Indicators</span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500" style={{ width: '100%' }} />
          </div>
        </div>

      </div>

      {/* DETAILED TABS SPLIT */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* TAB LIST */}
        <div className="space-y-1 bg-slate-900/10 border border-white/5 p-2 rounded-2xl lg:col-span-1">
          {tabsList.map(tab => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl font-mono text-xs font-bold text-left transition-all cursor-pointer ${
                  isSelected 
                    ? 'bg-rose-600/10 text-rose-450 border border-rose-500/20 text-rose-400' 
                    : 'text-slate-400 hover:bg-white/3 hover:text-white border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-rose-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* WORKSTAGE VIEWPORT */}
        <div className="lg:col-span-3 bg-slate-950/40 border border-white/10 rounded-2xl p-6 min-h-[440px]">
          
          {/* TAB: GOVERNANCE BRAIN */}
          {activeTab === 'brain' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">Governance Brain Influence Breakdown</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Evaluating individual influence coefficients contributing directly to the CEO Decision Brain.
                </p>
              </div>

              {/* CLASSIFICATION ALERT */}
              <div className="bg-white/3 border border-white/5 p-4 rounded-xl flex items-start gap-4">
                <div className="p-2.5 rounded bg-amber-950/30 border border-amber-900/30 shrink-0">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                </div>
                <div className="space-y-1">
                  <strong className="text-xs uppercase font-mono tracking-wider text-amber-500 block">
                    STATUS PATH: {scores.classification.replace(/_/g, ' ')}
                  </strong>
                  <p className="text-xs text-slate-350 leading-relaxed font-sans">
                    Physical folder audit scans confirm Module 29 generates magnificent strategy models and candidate proposals. However, since **allocation-engine.ts** operates with static portfolios, it represents a core structural gap. This remains documented and verified.
                  </p>
                </div>
              </div>

              {/* STAT GRID BARS */}
              <div className="space-y-4">
                <h4 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">Active System Integration Coefficients</h4>
                
                <div className="space-y-4 font-mono text-xs">
                  <div>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-slate-300">Strategic Signal Influence:</span>
                      <strong className="text-white">{scores.strategicInfluence}%</strong>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500" style={{ width: `${scores.strategicInfluence}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-slate-300">Planner Adapter Connection:</span>
                      <strong className="text-white">{scores.plannerInfluence}%</strong>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-400" style={{ width: `${scores.plannerInfluence}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-slate-300">Executive Council Participation Score:</span>
                      <strong className="text-white">{scores.councilInfluence}%</strong>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500" style={{ width: `${scores.councilInfluence}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-slate-300">Portfolio Capital Impact Influence:</span>
                      <strong className={`font-bold ${scores.portfolioInfluence > 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
                        {scores.portfolioInfluence}%
                      </strong>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className={`h-full ${scores.portfolioInfluence > 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${scores.portfolioInfluence || 15}%` }} />
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB: CLOSED-LOOP */}
          {activeTab === 'loop' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">Closed-Loop Validation Chain</h3>
                <p className="text-xs text-slate-400 mt-1">
                  A complete feedback loop validation auditing the trace sequence from Revenue outputs down to Memory storage records.
                </p>
              </div>

              {/* THREE RECON PILLS */}
              <div className="grid grid-cols-3 gap-3 font-mono text-center text-xs">
                <div className="bg-slate-900/40 border border-white/5 p-3 rounded-xl space-y-1">
                  <span className="text-slate-500 text-[9px] uppercase font-bold">Loop Completeness</span>
                  <strong className="text-cyan-400 block text-md">{loop.loopCompletenessScore}%</strong>
                </div>
                <div className="bg-slate-900/40 border border-white/5 p-3 rounded-xl space-y-1">
                  <span className="text-slate-500 text-[9px] uppercase font-bold text-sans">Loop Integrity</span>
                  <strong className="text-indigo-400 block text-md">{loop.loopIntegrityScore}%</strong>
                </div>
                <div className="bg-slate-900/40 border border-white/5 p-3 rounded-xl space-y-1">
                  <span className="text-slate-500 text-[9px] uppercase font-bold">Loop Reliability</span>
                  <strong className="text-amber-500 block text-md">{loop.loopReliabilityScore}%</strong>
                </div>
              </div>

              {/* LOOP NODE TRACES */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wide">Validation Chain Link Traces</h4>
                
                {loop.steps.map((step: any, idx: number) => (
                  <div key={idx} className="bg-white/2 border border-white/5 p-3.5 rounded-xl space-y-1.5 font-mono text-xs">
                    <div className="flex justify-between items-center pb-1.5 border-b border-white/3">
                      <span className="text-white font-black">{step.stepName}</span>
                      <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                        step.isConnectionVerified 
                          ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30' 
                          : 'bg-rose-950/40 text-rose-400 border border-rose-900/30'
                      }`}>
                        {step.isConnectionVerified ? 'VERIFIED LINK' : 'ISOLATED'}
                      </span>
                    </div>

                    <p className="text-slate-400 text-sans text-xs pt-1">
                      <strong>Physical Audit Proof:</strong> {step.evidence}
                    </p>

                    <div className="flex justify-between text-[10px] text-slate-500 pt-1">
                      <span>Source: <strong className="text-slate-300">{step.sourceModule}</strong></span>
                      <span>Target: <strong className="text-slate-300">{step.targetModule}</strong></span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB: PLANNER */}
          {activeTab === 'planner' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">Strategic Signals & Goals Adapter</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Active compilation of generated goal Proposals and risk metrics admitted directly into GoalEngine.
                </p>
              </div>

              {/* SIGNALS LIST */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">Strategic Telemetry Signals</h4>
                
                {signals.map((sig: any, idx: number) => (
                  <div key={idx} className="bg-white/2 border border-white/5 p-4 rounded-xl space-y-2 font-mono text-xs text-slate-300">
                    <div className="flex justify-between items-center text-xs">
                      <strong className="text-white">{sig.title}</strong>
                      <span className="text-[10px] font-bold bg-amber-950 text-amber-400 px-2 py-0.5 rounded uppercase">
                        {sig.type}
                      </span>
                    </div>
                    <p className="text-slate-400 text-sans leading-relaxed">{sig.description}</p>
                    <div className="border-t border-white/5 pt-1.5 mt-2 text-[10px] text-slate-500">
                      <span>Metric Origin: <strong className="text-cyan-400">{sig.metricSource} ({sig.metricCurrentValue})</strong></span>
                    </div>
                  </div>
                ))}
              </div>

              {/* PROPOSALS */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">Generated Strategic Planner Goals</h4>
                
                {planner.map((prop: any, idx: number) => (
                  <div key={idx} className="bg-slate-900/50 border border-white/5 p-4 rounded-xl space-y-2 text-xs font-mono">
                    <div className="flex justify-between text-xs pb-1.5 border-b border-white/3">
                      <strong className="text-white">{prop.title}</strong>
                      <span className="px-2 py-0.5 bg-indigo-950 text-indigo-400 rounded text-[9px] uppercase font-bold">
                        {prop.category}
                      </span>
                    </div>

                    <p className="text-slate-400 italic text-sans">&ldquo;{prop.description}&rdquo;</p>
                    <p className="text-[10.5px] text-sans text-slate-300">
                      <strong>Justification:</strong> {prop.justification}
                    </p>

                    <div className="grid grid-cols-2 text-[10px] text-slate-500 pt-1.5">
                      <div>Target: <strong>{prop.targetMetricName} ({prop.expectedMetricValue})</strong></div>
                      <div>Priority Allocation: <strong>{prop.priorityScore}/100</strong></div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB: COUNCIL */}
          {activeTab === 'council' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">Executive Council Seat Representation</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Track the active voting delegate representing financial performance and compliance objectives.
                </p>
              </div>

              {/* STAT GRID COUNCILS */}
              <div className="grid grid-cols-3 gap-3 text-center text-xs font-mono">
                <div className="bg-white/3 border border-white/5 p-3 rounded-xl">
                  <span className="text-slate-500 text-[9px] uppercase font-bold">Participation Rate</span>
                  <strong className="text-white block mt-1">{council.participationRatePercent}%</strong>
                </div>
                <div className="bg-white/3 border border-white/5 p-3 rounded-xl">
                  <span className="text-slate-500 text-[9px] uppercase font-bold text-sans">Cabinet Influence</span>
                  <strong className="text-white block mt-1">{council.influenceScore}/100</strong>
                </div>
                <div className="bg-white/3 border border-white/5 p-3 rounded-xl col-span-1">
                  <span className="text-slate-500 text-[9px] uppercase font-bold">Adoption Ratio</span>
                  <strong className="text-white block mt-1">{council.adoptionRatePercent}%</strong>
                </div>
              </div>

              {/* STANCE CARD */}
              <div className="bg-slate-900/60 border border-white/10 p-4 rounded-xl space-y-3 font-mono text-xs">
                <div className="pb-2 border-b border-white/5 flex justify-between items-center">
                  <div className="flex items-center gap-1.5 text-white font-bold">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>{council.delegateVote.voterName}</span>
                  </div>
                  <span className={`px-2 py-0.5 text-[9.5px] font-bold rounded ${
                    council.delegateVote.stance === 'APPROVE' ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-455 text-rose-400'
                  }`}>
                    {council.delegateVote.stance} Vote
                  </span>
                </div>

                <p className="text-slate-400 italic text-sans font-medium">
                  &ldquo;{council.delegateVote.narrativeJustification}&rdquo;
                </p>

                {/* SLIDER RATINGS */}
                <div className="space-y-2 pt-1.5 border-t border-white/5 text-[10.5px]">
                  <div className="flex justify-between">
                    <span className="text-slate-400">ROI Return Rating:</span>
                    <strong className="text-white">{council.delegateVote.criteriaScores.roiRating}/100</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">AdSense CPM Yield:</span>
                    <strong className="text-white">{council.delegateVote.criteriaScores.rpmRating}/100</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Advertiser Diversification:</span>
                    <strong className="text-white">{council.delegateVote.criteriaScores.stabilityRating}/100</strong>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB: PORTFOLIO */}
          {activeTab === 'portfolio' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">Strategic Portfolio Capital Control</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Verifying whether capital re-allocation recommendations natively reach the active Portfolio Governance modules.
                </p>
              </div>

              {/* COGNITIVE ERROR */}
              <div className="bg-rose-950/15 border border-rose-900/40 p-4 rounded-xl space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-rose-400 font-extrabold flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0" />
                  GAP VERIFIED: SYSTEM-LEVEL CAPITAL AUTHORITY DISCONNECT
                </span>
                <p className="text-xs text-slate-350 leading-relaxed font-sans">
                  The Revenue Intelligence Engine successfully evaluates capital yield ratios and flags recommended commands. However, the static **allocation-engine.ts** operates with isolated limits, bypassing Module 29. The indicators are visually complete but remain disconnected.
                </p>
              </div>

              {/* ROUTE LISTS */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">Active Capital Recommendation Packages</h4>
                
                {portfolio.recommendedPackages.map((pkg: any, idx: number) => (
                  <div key={idx} className="bg-white/2 border border-white/5 p-4 rounded-xl space-y-2.5 font-mono text-xs">
                    <div className="flex justify-between items-center text-xs pb-1.5 border-b border-white/3">
                      <div>
                        <strong className="text-white font-sans text-xs">{pkg.assetClassOrSource}</strong>
                        <span className="text-[9.5px] text-slate-500 font-bold block mt-0.5">Impact Factor: {pkg.scoreImpactMultiplier}x</span>
                      </div>
                      <span className={`px-2.5 py-1 text-[10px] font-bold rounded ${
                        pkg.recommendedAction === 'INCREASE' ? 'bg-emerald-950 text-emerald-400' :
                        pkg.recommendedAction === 'REDUCE' ? 'bg-rose-950 text-rose-400' : 'bg-slate-900 text-slate-400'
                      }`}>
                        {pkg.recommendedAction} CAPITAL
                      </span>
                    </div>

                    <p className="text-slate-400 leading-relaxed text-sans">{pkg.justification}</p>
                    <div className="bg-black/20 p-2 border border-white/5 rounded text-[10px] text-rose-400">
                      <strong>Code Integration Path:</strong> Isolated. Recipient portfolio module handles allocations independently.
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB: MEMORY */}
          {activeTab === 'memory' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">Executive Memory Sync Status</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Audit logs tracking if financial outcomes are logged directly into Executive Lessons Learned.
                </p>
              </div>

              {/* STAT COV */}
              <div className="grid grid-cols-2 gap-3 text-center text-xs font-mono">
                <div className="bg-white/3 border border-white/5 p-3 rounded-xl">
                  <span className="text-slate-500 text-[9px] uppercase font-bold font-sans">Institutional Knowledge Coverage</span>
                  <strong className="text-white block mt-1">{memory.revenueKnowledgeCoveragePercent}%</strong>
                </div>
                <div className="bg-white/3 border border-white/5 p-3 rounded-xl">
                  <span className="text-slate-500 text-[9px] uppercase font-bold font-sans">Telemetry Lesson Quality</span>
                  <strong className="text-white block mt-1">{memory.revenueLearningQualityPercent}%</strong>
                </div>
              </div>

              {/* LIST OF DECISIONS */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">Recent Corporate Decision Records Logged</h4>
                
                {memory.recentDecisions && memory.recentDecisions.length > 0 ? (
                  memory.recentDecisions.map((dec: any, idx: number) => (
                    <div key={idx} className="bg-black/30 border border-white/5 p-3 rounded-xl flex justify-between items-center font-mono text-xs">
                      <div>
                        <strong className="text-white block">{dec.topic}</strong>
                        <span className="text-[10px] text-slate-500 font-bold block mt-0.5">Recorded: {new Date(dec.recordedAt).toLocaleDateString()}</span>
                      </div>
                      <span className="text-emerald-400 font-extrabold">+${dec.financialImpactUsd.toLocaleString()} USD</span>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-slate-500 italic">No decisions logged in this sync interval.</div>
                )}
              </div>

            </div>
          )}

          {/* TAB: EXPERIMENTATION */}
          {activeTab === 'experiment' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">A/B Testing & Thesis Generation</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Traces whether low commercial metrics trigger automated testing templates within Module 28.
                </p>
              </div>

              <div className="bg-slate-900/40 border border-white/5 p-4 rounded-xl flex justify-between items-center text-xs font-mono">
                <span className="text-slate-300">Automatic Test Alignment Score:</span>
                <strong className="text-indigo-400">{experiments.alignmentScore}%</strong>
              </div>

              {/* LIST OF CANDIDATES */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">Triggers & Automorphic Hypotheses</h4>
                
                {experiments.proposals && experiments.proposals.length > 0 ? (
                  experiments.proposals.map((prop: any, idx: number) => (
                    <div key={idx} className="bg-white/2 border border-white/5 p-4 rounded-xl space-y-2 text-xs font-mono">
                      <div className="flex justify-between items-center text-xs border-b border-white/3 pb-1.5">
                        <strong className="text-white">{prop.title}</strong>
                        <span className="bg-indigo-950 text-indigo-400 px-2 py-0.5 rounded text-[9px] uppercase font-bold">
                          {prop.targetMetricName} Lift: +{prop.expectedLiftPercent}%
                        </span>
                      </div>
                      <p className="text-slate-400 italic text-sans font-medium">&ldquo;{prop.statementOfIntent}&rdquo;</p>
                      <p className="text-[10px] text-cyan-400 font-bold mt-1">
                        Trigger Indicator: {prop.triggerAnomaly}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-slate-500 italic">No anomalies triggered proposals in this sync.</div>
                )}
              </div>

            </div>
          )}

          {/* TAB: WATCHDOG ALERTS */}
          {activeTab === 'watchdog' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">Governance Integration Watchdogs</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Active alert monitors verifying compliance safety thresholds and reporting disconnections.
                </p>
              </div>

              <div className="space-y-3.5">
                {watchdogList.map((an: any) => (
                  <div key={an.id} className="bg-slate-900/60 border border-white/10 p-4 rounded-xl flex items-start gap-4">
                    <div className="p-2 rounded bg-rose-950 border border-rose-900/50 shrink-0 mt-0.5">
                      <AlertOctagon className="w-5 h-5 text-rose-400" />
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <strong className="font-mono text-xs uppercase font-extrabold text-white">{an.category.replace(/_/g, ' ')}</strong>
                        <span className="px-2 py-0.5 text-[9px] font-mono font-black rounded bg-rose-950 text-rose-400">
                          {an.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed text-sans pt-1">
                        {an.description}
                      </p>
                      <p className="text-[11px] font-mono font-bold text-emerald-400 leading-relaxed mt-2 block">
                        <span>Physical Remediation Pathway:</span> {an.remediationAction}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
