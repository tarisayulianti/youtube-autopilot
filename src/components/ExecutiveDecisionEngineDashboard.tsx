import React, { useState, useEffect } from "react";
import DecisionIntelligenceDashboard from "./DecisionIntelligenceDashboard";
import { 
  Brain, 
  History, 
  Lightbulb, 
  Target, 
  GitBranch, 
  BookOpen, 
  TrendingUp, 
  ShieldCheck, 
  RefreshCw,
  LineChart as LineChartIcon
} from "lucide-react";

export default function ExecutiveDecisionEngineDashboard() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/executive-memory/report");
      const data = await res.json();
      setReport(data);
    } catch (err) {
      console.error("Failed to load executive memory data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading && !report) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        <RefreshCw className="w-6 h-6 animate-spin mr-3" />
        <span className="font-mono text-sm uppercase tracking-wider">Loading Executive Memory...</span>
      </div>
    );
  }

  const {
    recommendations = [],
    patterns = [],
    learningProgress = {},
    statistics = {},
    alerts = []
  } = report || {};

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-[-50%] left-[-20%] w-[40%] h-[150%] bg-purple-500/10 rounded-full blur-[80px] pointer-events-none"></div>
        <div>
          <span className="py-1 px-3 rounded-full text-[10px] font-bold tracking-widest uppercase bg-purple-500/15 text-purple-400 border border-purple-500/25">
            Strategic Intelligence Core
          </span>
          <h1 className="text-xl md:text-2xl font-bold font-sans tracking-tight text-white mt-2 flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-400" />
            Executive Memory & Decision Engine
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Leveraging historical outcomes and pattern recognition to drive deterministic, high-confidence strategic recommendations.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={fetchData}
            className="flex items-center gap-2 py-2 px-4 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Memory</span>
          </button>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1.5"><History className="w-3.5 h-3.5"/> Historical Cases</span>
          <span className="text-4xl font-extrabold tracking-tighter text-white mt-2">
            {statistics.totalCases || 0}
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5"/> Strategy Library</span>
          <span className="text-4xl font-extrabold tracking-tighter text-indigo-400 mt-2">
            {statistics.totalStrategies || 0}
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5"/> Avg. Effectiveness</span>
          <span className="text-4xl font-extrabold tracking-tighter text-emerald-400 mt-2">
            {((learningProgress.averageEffectiveness || 0) * 100).toFixed(1)}%
          </span>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1.5"><Target className="w-3.5 h-3.5"/> Action Ledger</span>
          <span className="text-4xl font-extrabold tracking-tighter text-white mt-2">
            {statistics.totalLedgerEntries || 0}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recommended Actions (Left Column) */}
        <div className="xl:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-4 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-400"/> Deterministic Recommendations
            </h3>
            
            <div className="space-y-4">
              {recommendations.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <ShieldCheck className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                  <p className="text-xs font-mono">No critical recommendations at this time.</p>
                </div>
              ) : (
                recommendations.map((rec: any) => (
                  <div key={rec.id} className="p-4 rounded-xl border border-white/10 bg-black/20 flex gap-4">
                    <div className="flex flex-col items-center justify-center shrink-0 w-16 h-16 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                      <span className="text-lg font-bold text-emerald-400">{(rec.confidence * 100).toFixed(0)}%</span>
                      <span className="text-[8px] uppercase tracking-widest text-emerald-500/80 font-mono">Conf</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-bold text-slate-200">{rec.strategyName}</h4>
                      </div>
                      <p className="text-xs text-slate-400 mb-2 leading-relaxed">{rec.reasoning}</p>
                      <div className="flex items-center gap-3 text-[10px] font-mono">
                        <span className="px-2 py-1 rounded bg-white/5 text-slate-300 border border-white/5">
                          Strategy ID: {rec.strategyId}
                        </span>
                        {rec.similarCaseId && (
                          <span className="px-2 py-1 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20 flex items-center gap-1">
                            <History className="w-3 h-3" /> Historical Match: {rec.similarCaseId}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Historical Patterns */}
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-4 flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-indigo-400"/> Identified Business Patterns
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {patterns.map((pattern: any) => (
                <div key={pattern.id} className="p-4 rounded-xl border border-white/5 bg-white/5">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-xs font-bold text-slate-200">{pattern.name}</h4>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {pattern.frequency} occurrences
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span>Signature:</span>
                      <span className="text-slate-300">{pattern.signature}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Related Cases:</span>
                      <span className="text-slate-300">{pattern.relatedCases.length}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Learning & Ledger */}
        <div className="space-y-6">
          {/* Learning Progress */}
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
             <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-4 flex items-center gap-2">
              <LineChartIcon className="w-4 h-4 text-emerald-400"/> Engine Learning Curve
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[10px] font-mono mb-1 text-slate-400 uppercase tracking-widest">
                  <span>Effectiveness Improvement</span>
                  <span className="text-emerald-400">+{((learningProgress.learningRate || 0) * 100).toFixed(1)}% / mo</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: '65%' }}></div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono border-t border-white/5 pt-4">
                <div>
                  <span className="text-slate-500 block mb-1">Decisions Learned</span>
                  <span className="text-slate-200">{learningProgress.totalDecisionsLearned || 0}</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1">Last Updated</span>
                  <span className="text-slate-200">
                    {learningProgress.lastLearnedAt ? new Date(learningProgress.lastLearnedAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Strategy Library Mini */}
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex-1">
             <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-sky-400"/> Active Strategies
            </h3>
            <div className="space-y-3">
              {[
                { name: "Aggressive Ad Scaling", success: 0.78, uses: 15 },
                { name: "Proactive Infrastructure", success: 0.94, uses: 42 },
                { name: "Targeted Flash Sale", success: 0.65, uses: 8 }
              ].map((strat, i) => (
                <div key={i} className="flex flex-col gap-1 p-3 rounded-lg bg-black/20 border border-white/5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-200">{strat.name}</span>
                    <span className="text-[10px] font-mono text-sky-400">{(strat.success * 100).toFixed(0)}% Win</span>
                  </div>
                  <span className="text-[9px] text-slate-500 font-mono uppercase">{strat.uses} Applications</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* AI DECISION INTELLIGENCE ENGINE COCKPIT (Sprint C5.1) */}
      <div className="pt-6 border-t border-white/10">
        <DecisionIntelligenceDashboard />
      </div>
    </div>
  );
}
