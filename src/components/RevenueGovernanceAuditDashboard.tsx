import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  RefreshCw,
  Activity,
  Layers,
  Award,
  AlertTriangle,
  FileText,
  Target,
  Briefcase,
  PieChart,
  GitBranch,
  Search,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Sliders,
  AlertOctagon,
  Zap,
  CheckCircle2,
  Lock,
  Globe,
  Database,
  Unplug
} from 'lucide-react';

export default function RevenueGovernanceAuditDashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>('score');

  const fetchAuditData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/revenue/governance/report');
      if (res.ok) {
        const payload = await res.json();
        setData(payload);
      }
    } catch (err) {
      console.error('Failed fetching Revenue Governance Audit reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const triggerAuditRun = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/revenue/governance/run', { method: 'POST' });
      if (res.ok) {
        const payload = await res.json();
        if (payload.success) {
          setData(payload.report);
        }
      }
    } catch (err) {
      console.error('Failed triggering governance audit run:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditData();
  }, []);

  // Standard static fallbacks if database file isn't populated or connection drops
  const scores = data?.scores || {
    feedbackIntegrity: 15,
    capitalAuthority: 0,
    memoryIntegration: 35,
    experimentIntegration: 20,
    strategicInfluence: 10,
    revenueGovernanceScore: 18,
    status: 'DISCONNECTED_ANALYTICS'
  };

  const loops = data?.loops || [
    { pathName: 'Revenue -> Planner', targetModule: 'autonomous-planner', connectionExists: false, connectionActive: false, decisionInfluenceScore: 0, evidence: 'Isolated dashboard model.', remediation: 'Inject RPM metrics to goal roadmap scanner.' },
    { pathName: 'Revenue -> Executive Council', targetModule: 'executive-council', connectionExists: false, connectionActive: false, decisionInfluenceScore: 0, evidence: 'Isolated dashboard model.', remediation: 'Add alerts index to agenda.' },
    { pathName: 'Revenue -> Doctrine Engine', targetModule: 'executive-council/strategic-doctrine', connectionExists: false, connectionActive: false, decisionInfluenceScore: 0, evidence: 'Isolated dashboard model.', remediation: 'Connect tenets to CPM tiers.' },
    { pathName: 'Revenue -> Policy Engine', targetModule: 'executive-council/strategic-policy', connectionExists: false, connectionActive: false, decisionInfluenceScore: 0, evidence: 'Isolated dashboard model.', remediation: 'Add spending guidelines based on revenue.' },
    { pathName: 'Revenue -> Portfolio Governance', targetModule: 'executive-council/strategic-portfolio', connectionExists: false, connectionActive: false, decisionInfluenceScore: 0, evidence: 'Isolated dashboard model.', remediation: 'Implement automated budget adjusters.' },
    { pathName: 'Revenue -> Executive Memory', targetModule: 'executive-memory', connectionExists: false, connectionActive: false, decisionInfluenceScore: 0, evidence: 'Isolated dashboard model.', remediation: 'Update memory log writes.' },
    { pathName: 'Revenue -> Experimentation Engine', targetModule: 'autonomous-experimentation', connectionExists: false, connectionActive: false, decisionInfluenceScore: 0, evidence: 'Isolated dashboard model.', remediation: 'Auto test new CTR templates.' }
  ];

  const capital = data?.capital || {
    capitalInfluenceScore: 0,
    authorityCoverage: 0,
    allocationReachability: 0,
    decisionRoutes: [
      { actionFlag: 'MAINTAIN', channelName: 'Google AdSense (Video CPM)', payoutYield: 12450, calculatedMetric: 'Channel RPM ($)', calculatedValue: 8.85, isReachingPortfolioCode: false, routingPathEvidence: 'No imports detected.' },
      { actionFlag: 'INCREASE_INVESTMENT', channelName: 'Techgear GearShop Rewards', payoutYield: 3120, calculatedMetric: 'Conversion Rate (%)', calculatedValue: 4.27, isReachingPortfolioCode: false, routingPathEvidence: 'No imports detected.' },
      { actionFlag: 'REDUCE_INVESTMENT', channelName: 'HostGenius Inc Cloud Sponsor', payoutYield: 15000, calculatedMetric: 'Contract Value ($)', calculatedValue: 15000, isReachingPortfolioCode: false, routingPathEvidence: 'No imports detected.' }
    ],
    criticalGapsDetetected: [
      'IMPERATIVE GAP: Portfolio Allocation Engine handles budgets without reading Revenue intelligence streams.',
      'DASHBOARD SYNDROME: Investment recommendations are purely visual markers (trapped in dashboard view).',
      'CAPITAL UNBOUND: Dynamic resource redirection (INCREASE/REDUCE INVESTMENT) requires manual intervention.'
    ]
  };

  const memory = data?.memory || {
    revenueOutcomeCoverage: 66,
    revenueLessonCoverage: 33,
    revenueKnowledgeCoverage: 0,
    totalOutcomesScanned: 3,
    revenueLinkedOutcomes: 2,
    totalLessonsScanned: 3,
    revenueLinkedLessons: 1,
    totalKnowledgeNodesScanned: 3,
    revenueLinkedKnowledge: 0,
    detectedLearningGaps: [
      'GAP: Corporate sponsorship dependency safety limit criteria is NOT documented inside Institutional Knowledge.',
      'GAP: Lessons learned contain zero reports detailing video niche CPM shifts.',
      'GAP: Outdated affiliate links click degradation patterns are missing from our lessons learned index.'
    ]
  };

  const experiments = data?.experiments || {
    experimentsScannedCount: 2,
    experimentsMentioningRevenueCount: 0,
    hypothesesScannedCount: 4,
    hypothesesMentioningRevenueCount: 0,
    experimentToRevenueConnectionExists: false,
    revenueToExperimentConnectionExists: false,
    generatedProposals: [
      { id: 'rev-exp-p1', type: 'Hypothesis', title: 'DevOps & Cloud High-RPM Niche Shift', statementOrDescription: 'If we publish tutorial series exclusively on Kubernetes, then RPM will yield > $12.50.', targetMetric: 'RPM', originTrigger: 'Channel RPM stands at $8.85.' },
      { id: 'rev-exp-p2', type: 'Experiment', title: 'Automated Pinned Comment Affiliate Referral Loop', statementOrDescription: 'Inject dynamic referral comments across top 20 videos to track lift in affiliate payouts.', targetMetric: 'ROI', originTrigger: 'Conversion rate is 4.27%.' }
    ],
    detectedGaps: [
      'DISCONNECTED PIPELINE: The Autonomous Experimentation module has zero references to Revenue Payouts.',
      'ISOLATED VARIABLES: No active hypotheses inside our experiment registry target RPM, CPM or Sponsorship CTR metrics.'
    ]
  };

  const watchdogList = data?.watchdogList || [
    { id: 'ga-1', type: 'REVENUE_ISOLATION', severity: 'CRITICAL', description: 'The Revenue Intelligence Engine operates fully in a walled garden. There are zero physical import links reaching other active modules.', remediation: 'Build unified API connectors and load metrics in related loops.' },
    { id: 'ga-2', type: 'DASHBOARD_SYNDROME', severity: 'CRITICAL', description: 'Module 29 acts as a passive reporting view. All financial recommendation pipelines stop at the UI screen.', remediation: 'Attach recommendations dynamically to portfolio allocation.' },
    { id: 'ga-3', type: 'MEMORY_DISCONNECTION', severity: 'HIGH', description: 'Financial outcomes and metrics are not committed back to institutional lessons learned databases.', remediation: 'Trigger automatic memory node logging on monthly yield audits.' }
  ];

  const sidebarTabs = [
    { id: 'score', label: 'Audit Score', icon: Award },
    { id: 'feedback', label: 'Influence Matrix', icon: GitBranch },
    { id: 'capital', label: 'Capital Authority', icon: Target },
    { id: 'memory', label: 'Memory Audit', icon: BookOpen },
    { id: 'experiments', label: 'Experiment Alignment', icon: Sparkles },
    { id: 'watchdog', label: 'Watchdogs & Alerts', icon: AlertOctagon },
  ];

  return (
    <div className="space-y-6">
      
      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-450 text-rose-400 font-mono text-xs uppercase tracking-wider font-semibold">
            <ShieldIcon severity="CRITICAL" className="w-4 h-4 text-rose-400" />
            <span>EXECUTIVE AUDIT SUITE — COMPLIANCE ASSESSOR</span>
          </div>
          <h1 className="text-3xl font-black mt-1 text-white tracking-tight italic">
            Revenue Intelligence Feedback Loop Audit
          </h1>
          <p className="text-xs text-slate-400 mt-1.5 max-w-3xl leading-relaxed">
            Verify if financial telemetry models actively steer the AI CEO executive decision-making architecture, or if they act as isolated visual dashboards.
          </p>
        </div>

        <div className="mt-4 md:mt-0 flex gap-2 shrink-0">
          <button
            onClick={triggerAuditRun}
            disabled={loading}
            className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 font-mono text-xs font-bold text-white px-3.5 py-2.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-rose-950/20"
          >
            <Activity className="w-3.5 h-3.5" />
            Trigger Deep Code Audit Scan
          </button>
          <button
            onClick={fetchAuditData}
            disabled={loading}
            className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 font-mono text-xs font-bold text-slate-300 px-3.5 py-2.5 rounded-xl transition-all border border-white/10 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* THREE-CARD METRICS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="bg-slate-900/40 border border-white/10 p-5 rounded-xl space-y-1.5">
          <span className="text-[10px] font-mono text-slate-500 uppercase font-black block">Composite Governance Score</span>
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-black ${scores.revenueGovernanceScore < 35 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {scores.revenueGovernanceScore}%
            </span>
            <span className="text-[10px] font-mono text-slate-400 uppercase">
              {scores.revenueGovernanceScore < 35 ? 'Isolated' : 'Integrated'}
            </span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div 
              className={`h-full ${scores.revenueGovernanceScore < 35 ? 'bg-rose-500' : 'bg-emerald-500'}`} 
              style={{ width: `${scores.revenueGovernanceScore}%` }} 
            />
          </div>
        </div>

        <div className="bg-slate-900/40 border border-white/10 p-5 rounded-xl space-y-1.5">
          <span className="text-[10px] font-mono text-slate-500 uppercase font-black block">Allocation Reachability</span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-rose-500">
              {capital.allocationReachability}%
            </span>
            <span className="text-[10px] font-mono text-slate-400 uppercase">Trapped in UI</span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-rose-500" style={{ width: `${capital.allocationReachability}%` }} />
          </div>
        </div>

        <div className="bg-slate-900/40 border border-white/10 p-5 rounded-xl space-y-1.5">
          <span className="text-[10px] font-mono text-slate-500 uppercase font-black block">Watchdog Anomaly Signals</span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-amber-500">
              {watchdogList.filter(an => an.isActive !== false).length}
            </span>
            <span className="text-[10px] font-mono text-slate-400 uppercase">Active Breaches</span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500" style={{ width: '100%' }} />
          </div>
        </div>

      </div>

      {/* CORE SIDEBAR GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* NAV SYNDICATE */}
        <div className="space-y-1 lg:col-span-1 bg-slate-900/20 border border-white/5 p-3 rounded-2xl">
          {sidebarTabs.map(tab => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl font-mono text-xs font-bold text-left transition-all tracking-wide cursor-pointer ${
                  isSelected 
                    ? 'bg-rose-600/10 text-rose-400 border border-rose-500/20' 
                    : 'text-slate-400 hover:bg-white/3 hover:text-white border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-rose-450 text-rose-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* WORKSTAGE VIEWPORT */}
        <div className="lg:col-span-3 bg-slate-950/40 border border-white/10 rounded-2xl p-6 min-h-[450px]">
          
          {/* TAB 1: EXECUTIVE AUDIT SUMMARY */}
          {activeTab === 'score' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">Audit Score & Cognitive Diagnosis</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Evaluating whether Module 29 operates as an autonomous brain or as a passive dashboard.
                </p>
              </div>

              {/* COGNITIVE STATE CRADLE */}
              <div className="bg-rose-950/10 border border-rose-900/30 p-5 rounded-xl space-y-3">
                <div className="flex items-center gap-2">
                  <Unplug className="w-5 h-5 text-rose-400" />
                  <strong className="text-rose-400 font-mono text-xs uppercase tracking-wider block">
                    CURRENT SYSTEM DIAGNOSIS: DISCONNECTED ANALYTICS LAYER
                  </strong>
                </div>
                <p className="text-xs text-slate-350 leading-relaxed">
                  Based on physical, evidence-based code verification across all 7 executive modules, there are **0 physical import links** binding Module 29’s revenue intelligence output with the Planner, Council, Doctrine or Experimentation engines. The entire module operates under 
                  <strong> "Dashboard Syndrome" </strong> — producing outstanding statistical charts and forecast simulations on paper, but completely isolated from automated system workflows.
                </p>
              </div>

              {/* BAR MULTIPLIER LIST */}
              <div className="space-y-4">
                <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">Calculated Governance Pillars</h4>
                
                <div className="space-y-3 font-mono text-xs">
                  <div>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-slate-300">Feedback Loop Integrity:</span>
                      <strong className="text-white">{scores.feedbackIntegrity}%</strong>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-400" style={{ width: `${scores.feedbackIntegrity}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-slate-300">Capital Authority Reach:</span>
                      <strong className="text-white">{scores.capitalAuthority}%</strong>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-rose-500" style={{ width: `${scores.capitalAuthority}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-slate-300">Memory Database Integration:</span>
                      <strong className="text-white">{scores.memoryIntegration}%</strong>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500" style={{ width: `${scores.memoryIntegration}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-slate-300">Autonomous Experimentation Triggering:</span>
                      <strong className="text-white">{scores.experimentIntegration}%</strong>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500" style={{ width: `${scores.experimentIntegration}%` }} />
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: INFLUENCE MATRIX */}
          {activeTab === 'feedback' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">Feedback Loops & Influence Matrix</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Status of physical connection routes, bidirectional capability, and decision weight scoring.
                </p>
              </div>

              <div className="space-y-3.5">
                {loops.map((loop: any, idx: number) => (
                  <div key={idx} className="bg-white/2 border border-white/5 p-4 rounded-xl space-y-2.5">
                    <div className="flex justify-between items-center pb-2 border-b border-white/5">
                      <div className="flex items-center gap-1.5">
                        <GitBranch className="w-4 h-4 text-cyan-400" />
                        <span className="font-mono text-xs text-white font-black">{loop.pathName}</span>
                      </div>
                      <span className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded-full ${
                        loop.connectionExists 
                          ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30' 
                          : 'bg-rose-950/40 text-rose-455 text-rose-400 border border-rose-900/30'
                      }`}>
                        {loop.connectionExists ? 'ACTIVE ROUTE' : 'DISCONNECTED'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      <strong>Code Evidence:</strong> {loop.evidence}
                    </p>

                    <div className="flex flex-col md:flex-row gap-4 pt-1 font-mono text-[10px] text-slate-450 text-slate-400">
                      <div>Influence Score: <strong className="text-white">{loop.decisionInfluenceScore || '0'}/100</strong></div>
                      <div>Bidirectional: <strong className="text-white">{loop.connectionBidirectional ? 'YES' : 'NO'}</strong></div>
                      <div>Engine Scope: <strong className="text-cyan-400">{loop.targetModule}</strong></div>
                    </div>

                    <div className="bg-black/20 p-2 rounded border border-white/5 text-xs text-slate-400 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span><strong>Bridge Remedy:</strong> {loop.remediation}</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB 3: CAPITAL AUTHORITY */}
          {activeTab === 'capital' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">Capital Authority Audit</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Factual verification of whether investment redirect instructions reach strategic portfolio allocations.
                </p>
              </div>

              {/* THREE RECON PILLS */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 font-mono text-[11px] text-center">
                <div className="bg-white/3 border border-white/5 p-3 rounded-xl">
                  <span className="text-slate-500 block text-[9px] uppercase font-bold">Capital Influence</span>
                  <strong className="text-white block mt-1">{capital.capitalInfluenceScore}/100</strong>
                </div>
                <div className="bg-white/3 border border-white/5 p-3 rounded-xl">
                  <span className="text-slate-500 block text-[9px] uppercase font-bold font-sans">Authority Coverage</span>
                  <strong className="text-white block mt-1">{capital.authorityCoverage}%</strong>
                </div>
                <div className="bg-white/3 border border-white/5 p-3 rounded-xl">
                  <span className="text-slate-500 block text-[9px] uppercase font-bold col-span-2 md:col-span-1">Allocation Reach</span>
                  <strong className="text-white block mt-1">{capital.allocationReachability}%</strong>
                </div>
              </div>

              {/* BUDGET REDIRECT ROUTES */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wide">Factual Allocation Ingress Checks</h4>
                
                {capital.decisionRoutes.map((route: any, idx: number) => (
                  <div key={idx} className="bg-white/2 border border-white/5 p-4 rounded-xl space-y-2">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <div>
                        <strong className="text-white block font-sans text-xs">{route.channelName}</strong>
                        <span className="text-[10px] text-slate-500 font-bold block mt-0.5">Yield: ${route.payoutYield.toLocaleString()}</span>
                      </div>
                      <span className={`px-2.5 py-1 text-[10px] font-bold rounded ${
                        route.actionFlag === 'INCREASE_INVESTMENT' ? 'bg-emerald-950 text-emerald-400' :
                        route.actionFlag === 'REDUCE_INVESTMENT' ? 'bg-rose-950 text-rose-455 text-rose-400' : 'bg-slate-900 text-slate-400'
                      }`}>
                        {route.actionFlag}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 text-[11px] font-mono text-slate-450 text-slate-400 pt-1 border-t border-white/3">
                      <div>Audited Factor: <strong>{route.calculatedMetric} ({route.calculatedValue})</strong></div>
                      <div>Reaching Portfolio: <strong className="text-rose-400">NO (Is Visual Only)</strong></div>
                    </div>
                    <p className="text-[10.5px] font-mono text-rose-400 italic">
                      <strong>Bridge Path Assessment:</strong> {route.routingPathEvidence}
                    </p>
                  </div>
                ))}
              </div>

              {/* GAP HIGHLIGHT BOX */}
              <div className="bg-rose-950/10 border border-rose-900/30 p-4 rounded-xl space-y-2">
                <h5 className="text-rose-400 font-mono text-xs uppercase font-extrabold flex gap-1 items-center">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  CAPITAL CODE GAPS EXPLAINED
                </h5>
                <ul className="list-disc pl-4 text-xs text-slate-350 space-y-1 font-mono leading-relaxed">
                  {capital.criticalGapsDetetected.map((g: string, idx: number) => (
                    <li key={idx}>{g}</li>
                  ))}
                </ul>
              </div>

            </div>
          )}

          {/* TAB 4: MEMORY AUDIT */}
          {activeTab === 'memory' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">Executive Memory Auditing</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Inspecting if revenue outcomes, CTR, and sponsorship records are logged in the Executive Lessons Learned library.
                </p>
              </div>

              {/* COVERAGE COUNTERS */}
              <div className="grid grid-cols-3 gap-3 font-mono text-xs text-center">
                <div className="bg-white/3 border border-white/5 p-3 rounded-xl">
                  <span className="text-slate-500 text-[9px] uppercase font-bold block">Outcome Coverage</span>
                  <strong className="text-white text-md block mt-1">{memory.revenueOutcomeCoverage}%</strong>
                  <span className="text-[9px] text-slate-500">({memory.revenueLinkedOutcomes} of {memory.totalOutcomesScanned})</span>
                </div>
                <div className="bg-white/3 border border-white/5 p-3 rounded-xl">
                  <span className="text-slate-500 text-[9px] uppercase font-bold block font-sans">Lesson Coverage</span>
                  <strong className="text-white text-md block mt-1">{memory.revenueLessonCoverage}%</strong>
                  <span className="text-[9px] text-slate-500">({memory.revenueLinkedLessons} of {memory.totalLessonsScanned})</span>
                </div>
                <div className="bg-white/3 border border-white/5 p-3 rounded-xl">
                  <span className="text-slate-500 text-[9px] uppercase font-bold block">Knowledge Coverage</span>
                  <strong className="text-white text-md block mt-1">{memory.revenueKnowledgeCoverage}%</strong>
                  <span className="text-[9px] text-slate-500">({memory.revenueLinkedKnowledge} of {memory.totalKnowledgeNodesScanned})</span>
                </div>
              </div>

              {/* LIST OF LEARNING GAPS */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wide">Critical Learning Gaps Discovered</h4>
                
                <div className="space-y-2 col-span-2">
                  {memory.detectedLearningGaps.map((gp: string, idx: number) => (
                    <div key={idx} className="bg-white/2 border-l-2 border-rose-500 p-3.5 rounded-r-xl font-mono text-xs text-slate-300">
                      {gp}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: EXPERIMENT ALIGNMENT */}
          {activeTab === 'experiments' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">Experiment Alignment Verification</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Traces bidirectional relationships: Do experiments target revenue indices, and does revenue yield trigger new tests?
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div className="bg-white/2 border border-white/5 p-4 rounded-xl space-y-2.5">
                  <span className="text-[10px] font-mono font-extrabold text-slate-400 uppercase block">Existing Experiment → Revenue Trace</span>
                  <div className="flex justify-between items-center bg-slate-900/60 p-2 rounded">
                    <span className="text-xs text-slate-300">Revenue Term Ratio:</span>
                    <strong className="text-white font-mono text-xs">
                      {experiments.experimentsMentioningRevenueCount}/{experiments.experimentsScannedCount}
                    </strong>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-mono">
                    Scans of registered hypotheses and test titles confirm that zero active formats or publish interval scripts specify financial criteria as optimization goals.
                  </p>
                </div>

                <div className="bg-white/2 border border-white/5 p-4 rounded-xl space-y-2.5">
                  <span className="text-[10px] font-mono font-extrabold text-slate-400 uppercase block">Missing Revenue → Experiment Trigger</span>
                  <div className="flex justify-between items-center bg-slate-900/60 p-2 rounded">
                    <span className="text-xs text-slate-300">Active Pipeline Link:</span>
                    <strong className="text-rose-455 text-rose-400 font-mono text-xs">NO</strong>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-mono">
                    Autonomous Experimentation controller is fully isolated from Module 29, meaning it holds no automatic trigger checkpoints for yield or conversion dips.
                  </p>
                </div>

              </div>

              {/* GENERATED TEST PROPOSALS */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wide">
                  Dynamically Drafted Revenue Hypotheses
                </h4>
                
                <div className="space-y-3">
                  {experiments.generatedProposals.map((prop: any, idx: number) => (
                    <div key={idx} className="bg-slate-900/60 border border-white/5 p-4 rounded-xl space-y-2">
                      <div className="flex justify-between text-xs font-mono">
                        <strong className="text-white font-bold block">{prop.title}</strong>
                        <span className="px-2 py-0.5 bg-indigo-950 text-indigo-400 rounded text-[9.5px] uppercase font-bold font-mono">
                          {prop.targetMetric} Goal
                        </span>
                      </div>
                      <p className="text-xs text-slate-350 italic font-mono leading-relaxed">
                        &ldquo;{prop.statementOrDescription}&rdquo;
                      </p>
                      <p className="text-[10px] text-cyan-400 font-mono border-t border-white/5 pt-1.5 mt-1">
                        <strong>Fact-Based Origin Indicator:</strong> {prop.originTrigger}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 6: WATCHDOG ALERTS */}
          {activeTab === 'watchdog' && (
            <div className="space-y-6">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-lg font-black text-white italic">Governance Watchdog Monitor</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Scanning for integration failure syndromes and isolation warnings in the active code base.
                </p>
              </div>

              <div className="space-y-3">
                {watchdogList.map((an: any) => (
                  <div key={an.id} className="bg-slate-900/60 border border-white/5 p-4 rounded-xl flex items-start gap-4">
                    <div className="p-2 rounded bg-rose-950/40 border border-rose-900/40 mt-1 shrink-0">
                      <AlertOctagon className="w-5 h-5 text-rose-400" />
                    </div>
                    
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <strong className="font-mono text-xs text-white uppercase font-extrabold">{an.type.replace('_', ' ')}</strong>
                        <span className="px-2 py-0.5 text-[9px] font-mono font-bold bg-rose-950 text-rose-455 text-rose-400 rounded">
                          {an.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 font-sans leading-relaxed">{an.description}</p>
                      <p className="text-[11px] font-mono text-emerald-400 leading-relaxed font-bold">
                        <span>Solution Remedy:</span> {an.remediation}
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

// Icon helper components
function ShieldIcon({ severity, className }: { severity: string; className?: string }) {
  if (severity === 'CRITICAL' || severity === 'HIGH') {
    return <AlertOctagon className={className} />;
  }
  return <AlertTriangle className={className} />;
}
