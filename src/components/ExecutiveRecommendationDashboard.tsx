import React, { useState, useEffect } from 'react';
import {
  Compass,
  TrendingUp,
  Shield,
  Activity,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Cpu,
  Clock,
  RefreshCw,
  Search,
  BookOpen,
  Info,
  Lock,
  ArrowRight,
  ChevronRight,
  Flame,
  Award,
  ListOrdered
} from 'lucide-react';

export default function ExecutiveRecommendationDashboard() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>('PC-RF-442');

  const fetchRecommendationReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/self-optimization/recommendations/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data);
        // Automatically default selected candidate to first ranked item
        if (data?.rankings?.length > 0) {
          setSelectedCandidateId(data.rankings[0].candidateId);
        }
      } else {
        setError('Failed to fetch the synthesis recommendation report from the M.11 backend.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection with AI CEO decision synthesis layer timed out.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendationReport();
  }, []);

  if (loading) {
    return (
      <div id="m11-loading-screen" className="flex flex-col items-center justify-center p-16 text-slate-400 space-y-3">
        <RefreshCw className="h-9 w-9 animate-spin text-teal-400" />
        <p className="text-xs font-mono tracking-widest uppercase animate-pulse text-teal-300">
          Synthesizing Upstream Signals (M.3 - M.10) into Executive Recommendations...
        </p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div id="m11-error-screen" className="p-10 bg-rose-950/20 border border-rose-900/45 rounded-2xl text-center space-y-4 max-w-xl mx-auto my-8">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto" />
        <h3 className="text-xl font-bold text-rose-300 font-display">Executive Synthesis Disrupted</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{error || 'Unable to retrieve compiled recommendations.'}</p>
        <button
          onClick={fetchRecommendationReport}
          className="px-5 py-2.5 bg-teal-600 hover:bg-teal-500 transition text-white font-semibold rounded-xl text-xs uppercase tracking-wider font-mono cursor-pointer"
        >
          Initialize Executive Scribe
        </button>
      </div>
    );
  }

  const { confidence, risks, alignments, rankings, verdicts, auditNotices, categoryAC } = report;

  // Active candidate calculations
  const activeRanking = rankings.find((r: any) => r.candidateId === selectedCandidateId) || rankings[0];
  const activeConfidence = confidence.find((c: any) => c.candidateId === selectedCandidateId);
  const activeRisk = risks.find((r: any) => r.candidateId === selectedCandidateId);
  const activeAlignment = alignments.find((a: any) => a.candidateId === selectedCandidateId);
  const activeVerdict = verdicts.find((v: any) => v.candidateId === selectedCandidateId);

  return (
    <div id="executive-recommendation-workspace" className="space-y-8 animate-fadeIn">
      
      {/* HEADER HERO PLATE */}
      <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute right-0 top-0 h-48 w-48 bg-teal-500/5 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/3 bottom-0 h-36 w-36 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full text-xs font-mono font-bold tracking-wider">
              <Cpu className="h-3 w-3" /> PHASE M.11 — EXECUTIVE RECOMMENDATION ENGINE
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
              AI CEO Strategic Decision Synthesis
            </h1>
            <p className="text-slate-450 text-sm max-w-3xl leading-relaxed">
              Consolidate candidate proposals, sandbox telemetry, constitutional policy audits, and digital council debate outputs into actionable executive directives. Fully verified back compatibility across modules 30A through 30J.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={fetchRecommendationReport}
              className="p-3 bg-slate-800 hover:bg-slate-750 border border-slate-700/60 transition text-slate-300 rounded-xl text-sm cursor-pointer"
              title="Request fresh synthesis cycle"
            >
              <RefreshCw className="h-4.5 w-4.5" />
            </button>
            <div className="px-5 py-3 bg-slate-950/65 border border-slate-850 rounded-2xl text-center min-w-[140px]">
              <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Category AC Score</div>
              <div className="text-2xl font-bold font-mono text-teal-400 mt-1">{categoryAC.overallScore}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* THREE SECTION SPLIT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* COLUMN 1: CANDIDATE DIRECTORY INDEX */}
        <div className="space-y-6 lg:col-span-1">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <ListOrdered className="h-4 w-4 text-indigo-400" />
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Priority List</h2>
            </div>
            <span className="text-[11px] font-mono text-slate-500 font-bold">{rankings.length} candidates</span>
          </div>

          <div className="space-y-3">
            {rankings.map((r: any) => {
              const isSelected = r.candidateId === selectedCandidateId;
              const v = verdicts.find((vd: any) => vd.candidateId === r.candidateId);
              let verdictBadge = 'bg-slate-900 text-slate-400';
              if (v?.verdict === 'APPROVE') verdictBadge = 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30';
              else if (v?.verdict === 'APPROVE_WITH_SAFEGUARDS') verdictBadge = 'bg-amber-950/30 text-amber-400 border border-amber-900/25';
              else if (v?.verdict === 'NEEDS_REVIEW') verdictBadge = 'bg-indigo-950/45 text-indigo-400 border border-indigo-900/30';

              return (
                <button
                  key={r.candidateId}
                  onClick={() => setSelectedCandidateId(r.candidateId)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-3 relative ${
                    isSelected
                      ? 'bg-gradient-to-br from-indigo-950/20 to-slate-900 border-indigo-500/40 shadow-md shadow-indigo-500/5'
                      : 'bg-slate-900/30 border-slate-850 hover:bg-slate-900/55 hover:border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono text-indigo-400 font-bold">RANK #{r.rank}</span>
                      <h4 className="text-xs font-semibold text-slate-100 line-clamp-1 leading-tight">{r.name}</h4>
                    </div>
                    <span className="text-[10px] font-mono bg-slate-950 px-2 py-0.5 rounded text-teal-400 font-bold">
                      {r.candidateId}
                    </span>
                  </div>

                  <div className="flex justify-between items-center border-t border-slate-900/60 pt-2 text-[10px] font-mono text-slate-500">
                    <span>ROI: <b className="text-slate-350">+{r.estimatedRoiPct}%</b></span>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${verdictBadge}`}>
                      {v?.verdict.replace(/_/g, ' ')}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* REAL-TIME WATCHDOG SENTRY RADAR */}
          <div className="p-4 bg-slate-900/20 border border-slate-850/80 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-850">
              <Shield className="h-4.5 w-4.5 text-rose-400" />
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">Watchdog Radar</h3>
            </div>

            <div className="space-y-3">
              {auditNotices.map((notice: any, index: number) => {
                const isViolation = notice.policyViolation;
                return (
                  <div key={index} className={`p-3 rounded-xl border flex gap-2.5 ${
                    isViolation 
                      ? 'bg-rose-950/15 border-rose-900/30 text-rose-350' 
                      : 'bg-emerald-950/15 border-emerald-900/20 text-emerald-355'
                  }`}>
                    {isViolation ? (
                      <AlertTriangle className="h-4.5 w-4.5 text-rose-500 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1 text-[11px] leading-relaxed">
                      <div className="font-bold uppercase tracking-wider font-mono text-[9px]">
                        {notice.type.replace(/_/g, ' ')}
                      </div>
                      <p className="text-slate-400">
                        {notice.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* COLUMN 2 & 3: DECISION ROOM WORKSPACE (SELECTED ELEMENT EXPLAINER) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* THE EXECUTIVE RECOMMENDATION CARD */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono text-teal-400 font-extrabold tracking-wider uppercase">
                  RECOMMENDED POSITION — {selectedCandidateId}
                </span>
                <h3 className="text-lg font-bold text-slate-100 font-display">{activeRanking.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-mono text-slate-500">Decision synthesis yield priority is calculated as:</span>
                  <span className="text-xs font-mono font-bold text-teal-400 bg-teal-950/35 px-1.5 py-0.5 rounded border border-teal-900/25">
                    {activeRanking.weightedScore} / 100
                  </span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-xs text-slate-500 block font-mono">Recommended Priority:</span>
                <span className="text-3xl font-bold text-slate-500 font-mono">
                  #<b className="text-indigo-400 font-extrabold">{activeRanking.rank}</b>
                </span>
              </div>
            </div>

            {/* SYNTHESIS VERDICT SECTION */}
            <div className="p-4 bg-slate-950/50 border border-slate-850 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-slate-500 uppercase">Executive Scribe Verdict</span>
                <span className={`px-2.5 py-1 rounded text-xs font-mono font-bold tracking-wide ${
                  activeVerdict.verdict === 'APPROVE'
                    ? 'bg-emerald-950/55 text-emerald-400 border border-emerald-900/35'
                    : activeVerdict.verdict === 'APPROVE_WITH_SAFEGUARDS'
                    ? 'bg-amber-950/40 text-amber-400 border border-amber-900/30'
                    : 'bg-indigo-950/55 text-indigo-300 border border-indigo-900/30'
                }`}>
                  {activeVerdict.verdict.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed font-sans">
                {activeVerdict.rationale}
              </p>
            </div>

            {/* QUANTITATIVE BENEFIT RATINGS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-950/30 border border-slate-900 rounded-xl space-y-1">
                <span className="text-[11px] font-mono text-slate-500 uppercase">Estimated Compounding Uplift</span>
                <div className="text-xl font-bold font-mono text-emerald-400">+{activeRanking.estimatedRoiPct}%</div>
                <p className="text-[10px] text-slate-500">Projected yield rate over 30-day sandbox simulation.</p>
              </div>

              <div className="p-4 bg-slate-950/30 border border-slate-900 rounded-xl space-y-1">
                <span className="text-[11px] font-mono text-slate-500 uppercase">Dynamic Drift Mitigation</span>
                <div className="text-xl font-bold font-mono text-indigo-400">-{activeRanking.driftReductionPct}%</div>
                <p className="text-[10px] text-slate-500">Relative system variance reduction after parameter locks.</p>
              </div>
            </div>
          </div>

          {/* TRANSCRIPT BENEFITS vs HAZARDS BRIEF */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
              <BookOpen className="h-5 w-5 text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Executive Risk &amp; Benefit Brief</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* BENEFITS LIST */}
              <div className="space-y-3">
                <div className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest">
                  Key Strategic Benefits
                </div>
                <ul className="space-y-2 text-slate-400 text-xs">
                  {activeRisk.benefits.map((b: string, i: number) => (
                    <li key={i} className="flex gap-2 items-start leading-relaxed">
                      <ChevronRight className="h-3.5 w-3.5 mt-0.5 text-emerald-500 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* HAZARDS / RISKS LIST */}
              <div className="space-y-3">
                <div className="text-xs font-mono font-bold text-rose-400 uppercase tracking-widest">
                  Systemic Downside Risks
                </div>
                <ul className="space-y-2 text-slate-400 text-xs">
                  {activeRisk.risks.map((r: string, i: number) => (
                    <li key={i} className="flex gap-2 items-start leading-relaxed">
                      <ChevronRight className="h-3.5 w-3.5 mt-0.5 text-rose-500 shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

            {/* SAFEGUARD ENHANCEMENTS BOX */}
            <div className="border-t border-slate-800 pt-5 space-y-3">
              <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block">
                Required Executive Safeguards
              </span>
              <div className="space-y-2">
                {activeRisk.safeguardRequirements.map((s: string, i: number) => (
                  <div key={i} className="p-3 bg-slate-950/25 border border-slate-900 rounded-xl flex items-center gap-3 text-xs text-slate-450 font-mono">
                    <Lock className="h-4 w-4 text-amber-500 shrink-0" />
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* COLUMN 4: CONFIDENCE, GOVERNANCE COMPLIANCES & CERTIFICATION STATUS */}
        <div className="space-y-8 lg:col-span-1">
          
          {/* CATEGORY AC CERTIFICATION PANEL */}
          <div className="bg-gradient-to-br from-indigo-950/20 to-slate-900 border border-indigo-900/30 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-indigo-900/20">
              <div className="flex items-center gap-1.5">
                <Award className="h-5 w-5 text-indigo-400" />
                <h4 className="text-sm font-bold text-slate-100 font-display">Category AC Status</h4>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                categoryAC.overallVerdict === 'CERTIFIED'
                  ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/30'
                  : 'bg-rose-950/30 text-rose-400 border border-rose-900/30'
              }`}>
                {categoryAC.overallVerdict}
              </span>
            </div>

            <div className="text-center py-4 bg-slate-950/50 border border-slate-850 rounded-xl space-y-1">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Coherence Rating</span>
              <div className="text-3xl font-mono font-extrabold text-white">{categoryAC.overallScore}%</div>
              <span className="text-[9px] text-indigo-400 tracking-wider uppercase font-mono font-bold">Category AC Target: &gt;= 90%</span>
            </div>

            {/* SIX CATEGORY AC SUB-INDEX CHECKS */}
            <div className="space-y-2.5 text-xs pt-1.5">
              
              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                  <span>Confidence fidelity</span>
                  <span className="text-slate-350">{categoryAC.strategicConfidence}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1 rounded-full mt-0.5 overflow-hidden">
                  <div className="h-full bg-teal-400 rounded-full" style={{ width: `${categoryAC.strategicConfidence}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                  <span>Risk awareness</span>
                  <span className="text-slate-350">{categoryAC.riskAwareness}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1 rounded-full mt-0.5 overflow-hidden">
                  <div className="h-full bg-indigo-400 rounded-full" style={{ width: `${categoryAC.riskAwareness}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                  <span>Gov Alignment</span>
                  <span className="text-slate-350">{categoryAC.governanceAlignment}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1 rounded-full mt-0.5 overflow-hidden">
                  <div className="h-full bg-violet-400 rounded-full" style={{ width: `${categoryAC.governanceAlignment}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                  <span>Council alignment</span>
                  <span className="text-slate-350">{categoryAC.councilAlignment}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1 rounded-full mt-0.5 overflow-hidden">
                  <div className="h-full bg-blue-400 rounded-full" style={{ width: `${categoryAC.councilAlignment}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                  <span>Sandbox Reliability</span>
                  <span className="text-slate-350">{categoryAC.sandboxReliability}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1 rounded-full mt-0.5 overflow-hidden">
                  <div className="h-full bg-pink-400 rounded-full" style={{ width: `${categoryAC.sandboxReliability}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                  <span>Historical Fidelity</span>
                  <span className="text-slate-350">{categoryAC.historicalFidelity}%</span>
                </div>
                <div className="w-full bg-slate-950 h-1 rounded-full mt-0.5 overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${categoryAC.historicalFidelity}%` }} />
                </div>
              </div>

            </div>
          </div>

          {/* STRATEGIC CONFIDENCE COGNITIVE PROFILE */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-1.5 pb-2 border-b border-slate-805">
              <Activity className="h-4.5 w-4.5 text-teal-400" />
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">Cognitive Profile</h4>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center bg-slate-950/20 p-2.5 rounded-lg border border-slate-900">
                <span className="text-slate-500">Historical Fidelity:</span>
                <span className="font-mono text-slate-300 font-bold">{activeConfidence.historicalFidelityFactor}%</span>
              </div>
              <div className="flex justify-between items-center bg-slate-950/20 p-2.5 rounded-lg border border-slate-900">
                <span className="text-slate-500">Sandbox Accuracy:</span>
                <span className="font-mono text-slate-300 font-bold">{activeConfidence.sandboxAccuracyFactor}%</span>
              </div>
              <div className="flex justify-between items-center bg-slate-950/20 p-2.5 rounded-lg border border-slate-900">
                <span className="text-slate-500">Convergence Speed:</span>
                <span className="font-mono text-slate-300 font-bold">{activeConfidence.learningConvergenceFactor}%</span>
              </div>
              <div className="flex justify-between items-center bg-slate-950/30 p-2.5 rounded-lg border border-slate-850/60 font-bold">
                <span className="text-indigo-400">Synthetic Confidence:</span>
                <span className="font-mono text-indigo-300 font-bold">{activeConfidence.overallStrategicConfidence}%</span>
              </div>
            </div>
          </div>

          {/* GOVERNANCE ALIGNMENT STATUS CHECKLIST */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-1.5 pb-2 border-b border-slate-805">
              <Shield className="h-4.5 w-4.5 text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">Governance Index</h4>
            </div>

            <div className="space-y-2.5 text-xs leading-relaxed">
              <div className="flex justify-between items-center">
                <span className="text-slate-550 font-mono text-[11px]">Category V (Feedback Integrity)</span>
                {activeAlignment.categoryVCompliance ? (
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                )}
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-550 font-mono text-[11px]">Category W (Alloc. Volatility)</span>
                {activeAlignment.categoryWCompliance ? (
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                )}
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-550 font-mono text-[11px]">Category X (State Drift Control)</span>
                {activeAlignment.categoryXCompliance ? (
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                )}
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-550 font-mono text-[11px]">Category Z (Model Alignment)</span>
                {activeAlignment.categoryZCompliance ? (
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                )}
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-550 font-mono text-[11px]">Category AA (Strategy Quorums)</span>
                {activeAlignment.categoryAACompliance ? (
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                )}
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-550 font-mono text-[11px]">Category AB (Council Consensus)</span>
                {activeAlignment.categoryABCompliance ? (
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                )}
              </div>

              <div className="border-t border-slate-900 pt-3 flex justify-between items-center font-bold">
                <span className="text-slate-350">Aggregate Compliance:</span>
                <span className="font-mono text-emerald-400">{activeAlignment.alignmentScore}%</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
