import React, { useState, useEffect } from 'react';
import {
  Brain,
  Award,
  Activity,
  RefreshCw,
  Scale,
  ThumbsUp,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Flame,
  LineChart,
  Grid,
  BookOpen,
  XCircle,
  AlertCircle,
  Cpu,
  Fingerprint,
  FileCheck2,
  GitCommit,
  Check,
  Zap,
  TrendingUp,
  Clock,
  Eye,
  DollarSign,
  Sparkles,
  Layers,
  ArrowUpRight,
  Split,
  RotateCcw,
  ListOrdered
} from 'lucide-react';

export default function DecisionIntelligenceDashboard() {
  const [activeTab, setActiveTab] = useState<'cockpit' | 'traces' | 'evidence'>('cockpit');

  // Decision Engine API state
  const [decisionHealth, setDecisionHealth] = useState<any>(null);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [topRanked, setTopRanked] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [selectedCandidateResult, setSelectedCandidateResult] = useState<any>(null);
  const [loadingDecisionData, setLoadingDecisionData] = useState<boolean>(true);
  const [evaluatingNew, setEvaluatingNew] = useState<boolean>(false);

  // Form input for quick candidate evaluation
  const [evalTopic, setEvalTopic] = useState<string>('Autonomous AI Agent Frameworks in 2026');
  const [evalKeywords, setEvalKeywords] = useState<string>('AI, Autonomous, Multi-Agent, LLM');

  // Legacy report state for traces
  const [report, setReport] = useState<any>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [selectedTraceId, setSelectedTraceId] = useState<string>('TRC-DEC-301');
  const [actionMsg, setActionMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchDecisionData = async () => {
    setLoadingDecisionData(true);
    try {
      const [hRes, cRes, rRes, histRes] = await Promise.all([
        fetch('/api/decision/health').then(r => r.ok ? r.json() : null),
        fetch('/api/decision/candidates').then(r => r.ok ? r.json() : null),
        fetch('/api/decision/results').then(r => r.ok ? r.json() : null),
        fetch('/api/decision/history').then(r => r.ok ? r.json() : null)
      ]);

      if (hRes) setDecisionHealth(hRes);
      if (cRes) {
        setCandidates(cRes.candidates || []);
        setTopRanked(cRes.rankedTopCandidates || []);
      }
      if (rRes) {
        setResults(rRes.results || []);
        if (rRes.results && rRes.results.length > 0) {
          setSelectedCandidateResult(rRes.results[0]);
        }
      }
      if (histRes) setHistory(histRes.history || []);
    } catch (err) {
      console.error('Error fetching Decision Engine API data:', err);
    } finally {
      setLoadingDecisionData(false);
    }
  };

  const fetchLegacyTraceReport = async () => {
    try {
      const res = await fetch('/api/self-optimization/decision-intelligence/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data);
      }
    } catch (err) {
      console.error('Error fetching legacy trace report:', err);
    }
  };

  useEffect(() => {
    fetchDecisionData();
    fetchLegacyTraceReport();
  }, []);

  const handleEvaluateNewCandidate = async () => {
    setEvaluatingNew(true);
    try {
      const payload = {
        topic: evalTopic,
        targetKeywords: evalKeywords.split(',').map(s => s.trim()),
        trendScore: 88
      };
      const res = await fetch('/api/decision/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.result) {
          setSelectedCandidateResult(data.result);
          setActionMsg({ text: `Successfully evaluated candidate for "${evalTopic}"! Score: ${data.result.overallScore}/100`, type: 'success' });
          fetchDecisionData();
        }
      } else {
        // 503 INSUFFICIENT_DATA: data riwayat belum cukup — tampilkan pesan jujur, bukan angka.
        const errData = await res.json().catch(() => null);
        setActionMsg({ text: errData?.message || 'Belum ada data riwayat video yang cukup untuk membuat prediksi.', type: 'error' });
      }
    } catch (err: any) {
      setActionMsg({ text: `Evaluation failed: ${err.message}`, type: 'error' });
    } finally {
      setEvaluatingNew(false);
    }
  };

  const handleTriggerRegeneration = async (candidateId: string) => {
    try {
      const res = await fetch('/api/decision/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateId, targetComponent: 'script' })
      });
      if (res.ok) {
        setActionMsg({ text: `Regeneration initiated for candidate ${candidateId}`, type: 'success' });
        fetchDecisionData();
      }
    } catch (err: any) {
      setActionMsg({ text: `Regeneration failed: ${err.message}`, type: 'error' });
    }
  };

  const activeResult = selectedCandidateResult || (results.length > 0 ? results[0] : null);

  return (
    <div className="space-y-6 text-slate-100" id="decision-intelligence-module">
      {/* HEADER HERO BANNER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800/80 p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-bold border border-emerald-500/20 uppercase tracking-widest">
              Sprint C5.1
            </span>
            <span className="text-slate-400 text-xs">Autonomous CEO Brain</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 mt-1 flex items-center gap-2">
            <Brain className="h-6 w-6 text-emerald-400" /> AI Decision Intelligence Cockpit
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl">
            Evaluates content candidates generated by the Content Factory, runs predictive modeling across 11 key metrics, calculates confidence scores, synthesizes optimal publishing strategies, and halts weak candidates before render.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('cockpit')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'cockpit' ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Decision Cockpit
            </button>
            <button
              onClick={() => setActiveTab('traces')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'traces' ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Trace Audit
            </button>
          </div>

          <button
            onClick={() => fetchDecisionData()}
            disabled={loadingDecisionData}
            className="px-4 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingDecisionData ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {actionMsg && (
        <div
          className={`flex items-start gap-2.5 p-4 rounded-xl border ${
            actionMsg.type === 'success' ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300' : 'bg-red-950/20 border-red-500/30 text-red-300'
          }`}
        >
          {actionMsg.type === 'success' ? <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" /> : <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />}
          <span className="text-xs font-medium">{actionMsg.text}</span>
        </div>
      )}

      {/* HEALTH STATUS STRIP */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Engine Status</span>
          <span className="text-sm font-extrabold text-emerald-400 mt-1 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {decisionHealth?.status || 'Running'}
          </span>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Active Queue</span>
          <span className="text-sm font-extrabold text-slate-200 mt-1">{decisionHealth?.queueSize || 0} Candidates</span>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Avg Decision Latency</span>
          <span className="text-sm font-extrabold text-emerald-400 mt-1 font-mono">{decisionHealth?.averageDecisionTimeMs != null ? `${decisionHealth.averageDecisionTimeMs} ms` : "—"}</span>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Avg Confidence</span>
          <span className="text-sm font-extrabold text-emerald-400 mt-1 font-mono">{decisionHealth?.averageConfidence != null ? `${decisionHealth.averageConfidence}%` : "—"}</span>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">ML Prediction Precision</span>
          <span className="text-sm font-extrabold text-slate-200 mt-1 font-mono">{decisionHealth?.averagePredictionAccuracy != null ? `${decisionHealth.averagePredictionAccuracy}%` : "—"}</span>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Engine Uptime</span>
          <span className="text-sm font-extrabold text-slate-300 mt-1 font-mono">{decisionHealth?.engineUptimeSec != null ? `${decisionHealth.engineUptimeSec}s` : "—"}</span>
        </div>
      </div>

      {activeTab === 'cockpit' && (
        <div className="space-y-6">
          {/* QUICK EVALUATOR INPUT & CANDIDATE SELECTOR */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 shadow-lg">
            <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-400" /> Evaluate Content Candidate in Real-Time
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-5">
                <input
                  type="text"
                  value={evalTopic}
                  onChange={e => setEvalTopic(e.target.value)}
                  placeholder="Candidate Topic..."
                  className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="md:col-span-5">
                <input
                  type="text"
                  value={evalKeywords}
                  onChange={e => setEvalKeywords(e.target.value)}
                  placeholder="Comma separated keywords..."
                  className="w-full bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  onClick={handleEvaluateNewCandidate}
                  disabled={evaluatingNew}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {evaluatingNew ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Brain className="h-3.5 w-3.5" />}
                  Evaluate
                </button>
              </div>
            </div>
          </div>

          {activeResult && (
            <>
              {/* PRIMARY SPOTLIGHT KPI ROW */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* DECISION SCORE */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Decision Score</span>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${
                      activeResult.overallScore >= 80 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      activeResult.overallScore >= 60 ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                      'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>
                      {activeResult.tier || 'EXCELLENT'}
                    </span>
                  </div>
                  <div className="text-4xl font-black text-emerald-400 mt-2 font-mono">{activeResult.overallScore}/100</div>
                  <p className="text-[11px] text-slate-400 mt-2">
                    Multi-objective weighted score across 10 evaluation dimensions.
                  </p>
                </div>

                {/* CONFIDENCE SCORE */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Confidence Rating</span>
                  <div className="text-4xl font-black text-blue-400 mt-2 font-mono">
                    {activeResult.confidence?.confidenceScore != null ? `${activeResult.confidence.confidenceScore}%` : "—"}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2 truncate">
                    {activeResult.confidence?.rationale || "—"}
                  </p>
                </div>

                {/* RECOMMENDED ACTION */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Recommended Action</span>
                  <div className="text-xl font-bold text-emerald-400 mt-2">
                    {activeResult.strategy?.action || 'Should Publish'}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] px-2 py-0.5 bg-slate-800 text-slate-300 rounded font-semibold">
                      Priority: {activeResult.strategy?.priority || 'High'}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 bg-emerald-950 text-emerald-300 rounded font-semibold border border-emerald-500/20">
                      Status: {activeResult.status}
                    </span>
                  </div>
                </div>

                {/* OPTIMAL PUBLISH WINDOW */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Optimal Publish Window</span>
                  <div className="text-sm font-bold text-slate-200 mt-2 flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-emerald-400" />
                    {activeResult.strategy?.optimalPublishTime ? new Date(activeResult.strategy.optimalPublishTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "—"}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2">
                    {activeResult.strategy?.bestAudienceWindow || "—"}
                  </p>
                </div>
              </div>

              {/* PREDICTION CARDS GRID (11 METRICS) */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
                <h3 className="text-md font-bold text-slate-200 mb-4 flex items-center gap-2">
                  <LineChart className="h-5 w-5 text-emerald-400" /> Predictive Performance Models (Median Riwayat & IQR)
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {/* Views */}
                  <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Expected Views</span>
                    <span className="text-lg font-black text-emerald-400 font-mono block mt-1">
                      {activeResult.prediction?.expectedViews?.expected != null ? activeResult.prediction.expectedViews.expected.toLocaleString() : "—"}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">
                      Range: {activeResult.prediction?.expectedViews?.minimum != null ? activeResult.prediction.expectedViews.minimum.toLocaleString() : "—"} - {activeResult.prediction?.expectedViews?.maximum != null ? activeResult.prediction.expectedViews.maximum.toLocaleString() : "—"}
                    </span>
                  </div>

                  {/* CTR */}
                  <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Expected CTR</span>
                    <span className="text-lg font-black text-blue-400 font-mono block mt-1">
                      {activeResult.prediction?.expectedCTR?.expected != null ? `${activeResult.prediction.expectedCTR.expected}%` : "—"}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">
                      Range: {activeResult.prediction?.expectedCTR?.minimum != null ? `${activeResult.prediction.expectedCTR.minimum}%` : "—"} - {activeResult.prediction?.expectedCTR?.maximum != null ? `${activeResult.prediction.expectedCTR.maximum}%` : "—"}
                    </span>
                  </div>

                  {/* Retention */}
                  <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Expected Retention</span>
                    <span className="text-lg font-black text-purple-400 font-mono block mt-1">
                      {activeResult.prediction?.expectedRetention?.expected != null ? `${activeResult.prediction.expectedRetention.expected}%` : "—"}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">
                      Range: {activeResult.prediction?.expectedRetention?.minimum != null ? `${activeResult.prediction.expectedRetention.minimum}%` : "—"} - {activeResult.prediction?.expectedRetention?.maximum != null ? `${activeResult.prediction.expectedRetention.maximum}%` : "—"}
                    </span>
                  </div>

                  {/* Revenue */}
                  <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Expected Revenue</span>
                    <span className="text-lg font-black text-emerald-400 font-mono block mt-1">
                      {activeResult.prediction?.expectedRevenue?.expected != null ? `$${activeResult.prediction.expectedRevenue.expected}` : "—"}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">
                      Range: {activeResult.prediction?.expectedRevenue?.minimum != null ? `$${activeResult.prediction.expectedRevenue.minimum}` : "—"} - {activeResult.prediction?.expectedRevenue?.maximum != null ? `$${activeResult.prediction.expectedRevenue.maximum}` : "—"}
                    </span>
                  </div>

                  {/* RPM */}
                  <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Expected RPM</span>
                    <span className="text-lg font-black text-amber-400 font-mono block mt-1">
                      {activeResult.prediction?.expectedRPM?.expected != null ? `$${activeResult.prediction.expectedRPM.expected}` : "—"}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">Belum ada data</span>
                  </div>

                  {/* Watch Time */}
                  <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Watch Time (Mins)</span>
                    <span className="text-lg font-black text-slate-200 font-mono block mt-1">
                      {activeResult.prediction?.expectedWatchTime?.expected != null ? `${activeResult.prediction.expectedWatchTime.expected}m` : "—"}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">Optimal Pace</span>
                  </div>

                  {/* Subscribers */}
                  <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Subscribers Gained</span>
                    <span className="text-lg font-black text-emerald-400 font-mono block mt-1">
                      {activeResult.prediction?.expectedSubscriberGrowth?.expected != null ? `+${activeResult.prediction.expectedSubscriberGrowth.expected}` : "—"}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">Belum ada data</span>
                  </div>

                  {/* Engagement */}
                  <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Engagement Rate</span>
                    <span className="text-lg font-black text-blue-400 font-mono block mt-1">
                      {activeResult.prediction?.expectedEngagement?.expected != null ? `${activeResult.prediction.expectedEngagement.expected}%` : "—"}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">Likes & Shares</span>
                  </div>

                  {/* Comments */}
                  <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Est. Comments</span>
                    <span className="text-lg font-black text-slate-200 font-mono block mt-1">
                      {activeResult.prediction?.expectedComments?.expected != null ? activeResult.prediction.expectedComments.expected : "—"}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">Belum ada data</span>
                  </div>

                  {/* Shares */}
                  <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Est. Shares</span>
                    <span className="text-lg font-black text-slate-200 font-mono block mt-1">
                      {activeResult.prediction?.expectedShares?.expected != null ? activeResult.prediction.expectedShares.expected : "—"}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">Belum ada data</span>
                  </div>

                  {/* Impression Growth */}
                  <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Impression Velocity</span>
                    <span className="text-lg font-black text-emerald-400 font-mono block mt-1">
                      {activeResult.prediction?.expectedImpressionGrowth?.expected != null ? `+${activeResult.prediction.expectedImpressionGrowth.expected}%` : "—"}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">Belum ada data</span>
                  </div>

                  {/* Risk Profile */}
                  <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">Risk Assessment</span>
                    <span className="text-lg font-black text-emerald-400 block mt-1">—</span>
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">Belum ada data</span>
                  </div>
                </div>
              </div>

              {/* ASSETS SELECTION DECISIONS (TITLE, THUMBNAIL, SCRIPT, VOICE) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* TITLE DECISION */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Selected Title</span>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                      {activeResult.strategy?.titleDecision?.confidence != null ? `${activeResult.strategy.titleDecision.confidence}% Conf` : "—"}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-100 mt-1">
                    "{activeResult.strategy?.titleDecision?.winner || activeResult.strategy?.selectedTitle?.winner || 'The Future of AI Architecture'}"
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    <span className="font-semibold text-slate-300">Runner-Up:</span> "{activeResult.strategy?.titleDecision?.runnerUp || 'Why AI Agents Are Winning'}"
                  </p>
                </div>

                {/* THUMBNAIL DECISION */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Selected Thumbnail</span>
                    <span className="text-[10px] text-blue-400 font-bold bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded">
                      {activeResult.strategy?.thumbnailDecision?.expectedLift != null ? `+${activeResult.strategy.thumbnailDecision.expectedLift}% Lift` : "—"}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-300 mt-1 line-clamp-2">
                    {activeResult.strategy?.thumbnailDecision?.winnerConcept || activeResult.strategy?.selectedThumbnail?.winnerConcept || 'High contrast 3D rendered graphic overlay.'}
                  </p>
                </div>

                {/* SCRIPT DECISION */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Script Evaluation</span>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                      Hook: {activeResult.strategy?.scriptDecision?.hookRating != null ? `${activeResult.strategy.scriptDecision.hookRating}/100` : "—"}
                    </span>
                  </div>
                  <div className="text-xs text-slate-300 mt-1">
                    Retention Risk: <span className="font-bold text-emerald-400">{activeResult.strategy?.scriptDecision?.retentionRisk || "—"}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Action: {activeResult.strategy?.scriptDecision?.action || 'ACCEPT'}
                  </p>
                </div>

                {/* VOICE DECISION */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Voice Audio</span>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                      Quality: {activeResult.strategy?.voiceDecision?.voiceQuality != null ? `${activeResult.strategy.voiceDecision.voiceQuality}/100` : "—"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Speech Cadence: {activeResult.strategy?.voiceDecision?.speechSpeed || "—"}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Action: {activeResult.strategy?.voiceDecision?.action || 'ACCEPT'}
                  </p>
                </div>
              </div>

              {/* A/B TEST & REGENERATION RECOMMENDATIONS ROW */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* A/B TEST RECOMMENDATIONS */}
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-3">
                  <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                    <Split className="h-5 w-5 text-blue-400" /> Automated A/B Test Recommendations
                  </h3>
                  <div className="space-y-2.5 text-xs text-slate-300">
                    <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl space-y-1">
                      <span className="text-[10px] font-bold text-blue-400 uppercase">Title Experiment</span>
                      <p className="text-[11px]">Var A: {activeResult.abTest?.titleAB?.variantA?.value || 'Title A'}</p>
                      <p className="text-[11px]">Var B: {activeResult.abTest?.titleAB?.variantB?.value || 'Title B'}</p>
                      <span className="text-[10px] text-emerald-400 font-bold block">Predicted Winner: {activeResult.abTest?.titleAB?.winnerPrediction != null ? `Variant ${activeResult.abTest.titleAB.winnerPrediction}` : "Belum ada data"}</span>
                    </div>

                    <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl space-y-1">
                      <span className="text-[10px] font-bold text-purple-400 uppercase">Thumbnail Experiment</span>
                      <p className="text-[11px]">Var A: High Contrast Typography</p>
                      <p className="text-[11px]">Var B: Neural Network Graphic</p>
                      <span className="text-[10px] text-emerald-400 font-bold block">Predicted Lift: Belum ada data</span>
                    </div>
                  </div>
                </div>

                {/* REGENERATION RECOMMENDATIONS */}
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                      <RotateCcw className="h-5 w-5 text-amber-400" /> Targeted Regeneration Engine
                    </h3>
                    <span className="text-[10px] font-mono text-slate-400">
                      Attempt {activeResult.regeneration?.attemptNumber || 1}/3
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    {activeResult.regeneration?.summary || 'Candidate meets all quality and confidence criteria.'}
                  </p>

                  {activeResult.regeneration?.targets && activeResult.regeneration.targets.length > 0 ? (
                    <div className="space-y-2">
                      {activeResult.regeneration.targets.map((t: any, idx: number) => (
                        <div key={idx} className="p-2.5 bg-amber-950/20 border border-amber-500/20 rounded-xl text-xs space-y-1">
                          <span className="font-bold text-amber-300 uppercase text-[10px]">Component: {t.component}</span>
                          <p className="text-slate-300 text-[11px]">{t.reason}</p>
                          <p className="text-emerald-400 text-[10px] italic">{t.instruction}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" /> No component regeneration required. Candidate approved for publishing.
                    </div>
                  )}

                  <button
                    onClick={() => handleTriggerRegeneration(activeResult.candidateId)}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition cursor-pointer"
                  >
                    Trigger Manual Regeneration Check
                  </button>
                </div>
              </div>

              {/* REASONING PANEL */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-3">
                <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                  <Brain className="h-5 w-5 text-emerald-400" /> Step-by-Step AI Decision Rationale
                </h3>
                <div className="space-y-2 text-xs text-slate-300 font-mono bg-slate-950 p-4 rounded-xl border border-slate-850">
                  {activeResult.reasoning && activeResult.reasoning.length > 0 ? (
                    activeResult.reasoning.map((r: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-400 shrink-0">[{idx + 1}]</span>
                        <span>{r}</span>
                      </div>
                    ))
                  ) : (
                    <p>Evaluating candidate rationale...</p>
                  )}
                </div>
              </div>

              {/* TOP 10 CANDIDATES RANKING TABLE */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                    <ListOrdered className="h-5 w-5 text-emerald-400" /> Top 10 Ranked Candidates (Sorted by Decision Score)
                  </h3>
                  <span className="text-xs font-mono text-slate-400">{topRanked.length} Candidates Evaluated</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-semibold text-[10px] uppercase tracking-wider bg-slate-950/40">
                        <th className="py-3 px-4">Rank</th>
                        <th className="py-3 px-4">Candidate ID</th>
                        <th className="py-3 px-4">Topic</th>
                        <th className="py-3 px-4 text-center">Score</th>
                        <th className="py-3 px-4">Tier</th>
                        <th className="py-3 px-4">Action</th>
                        <th className="py-3 px-4 text-right">Exp Views</th>
                        <th className="py-3 px-4 text-right">Exp CTR</th>
                        <th className="py-3 px-4 text-right">Exp Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850">
                      {topRanked.length > 0 ? (
                        topRanked.map((c, idx) => (
                          <tr
                            key={c.candidateId || idx}
                            onClick={() => {
                              const match = results.find(r => r.candidateId === c.candidateId);
                              if (match) setSelectedCandidateResult(match);
                            }}
                            className="hover:bg-slate-850/40 transition cursor-pointer"
                          >
                            <td className="py-3 px-4 font-bold text-emerald-400 font-mono">#{c.rank || idx + 1}</td>
                            <td className="py-3 px-4 font-mono text-slate-300">{c.candidateId}</td>
                            <td className="py-3 px-4 font-semibold text-slate-200">{c.topic}</td>
                            <td className="py-3 px-4 text-center font-bold font-mono text-emerald-400">{c.overallScore}/100</td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-slate-800 text-slate-300">
                                {c.tier}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-semibold text-slate-300">{c.action}</td>
                            <td className="py-3 px-4 text-right font-mono text-slate-200">{c.expectedViews != null ? c.expectedViews.toLocaleString() : "—"}</td>
                            <td className="py-3 px-4 text-right font-mono text-blue-400">{c.expectedCTR != null ? `${c.expectedCTR}%` : "—"}</td>
                            <td className="py-3 px-4 text-right font-mono text-emerald-400">{c.expectedRevenue != null ? `$${c.expectedRevenue}` : "—"}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={9} className="py-6 text-center text-slate-500 italic">
                            No ranked candidates registered yet. Run an evaluation above to populate candidates.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* DECISION AUDIT TIMELINE LOG */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg space-y-3">
                <h3 className="text-md font-bold text-slate-200 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-emerald-400" /> Decision Engine Audit History Timeline
                </h3>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                  {history.map((h, idx) => (
                    <div key={idx} className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl text-xs flex items-center justify-between">
                      <div>
                        <span className="font-mono text-emerald-400 text-[10px] font-bold mr-2">[{h.event}]</span>
                        <span className="text-slate-200">{h.details}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">
                        {new Date(h.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* LEGACY TRACE AUDIT TAB */}
      {activeTab === 'traces' && (
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-lg">
          <h3 className="text-md font-bold text-slate-200 mb-2">Multi-Turn Cognitive Trace Audit Log</h3>
          <p className="text-xs text-slate-400 mb-4">
            Detailed breakdown of safety checks, council votes, and multi-turn executive trace verification.
          </p>
          <div className="p-4 bg-slate-950 rounded-xl font-mono text-xs text-slate-300">
            {report ? JSON.stringify(report.certification, null, 2) : 'Loading cognitive trace log report...'}
          </div>
        </div>
      )}
    </div>
  );
}
