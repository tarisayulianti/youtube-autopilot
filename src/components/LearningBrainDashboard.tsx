import React, { useState, useEffect } from 'react';
import { dedupedFetch } from "../utils/api-stream";
import { 
  Brain, 
  Activity, 
  Award, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  PieChart, 
  TrendingUp, 
  Zap, 
  BookOpen, 
  Sliders, 
  ArrowRight
} from 'lucide-react';

interface BrainPattern {
  patternId: string;
  patternType: string;
  title: string;
  description: string;
  confidenceScore: number;
  sampleSize: number;
  correlationMetric: string;
  recommendedAction: string;
  createdAt: string;
  updatedAt: string;
}

interface BrainInsight {
  insightId: string;
  title: string;
  description: string;
  category: 'efficiency' | 'growth' | 'audience' | 'content';
  impactPercent: number;
  applicableTo: string;
  confidenceScore: number;
  createdTime: string;
}

interface BrainTrainingRun {
  runId: string;
  startedAt: string;
  completedAt?: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  recordsAnalyzed: number;
  patternsDiscovered: number;
  insightsGenerated: number;
  error?: string;
  isIncremental: boolean;
}

export default function LearningBrainDashboard() {
  const [patterns, setPatterns] = useState<BrainPattern[]>([]);
  const [insights, setInsights] = useState<BrainInsight[]>([]);
  const [runs, setRuns] = useState<BrainTrainingRun[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingMode, setTrainingMode] = useState<'incremental' | 'full'>('incremental');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTypeTab, setActiveTypeTab] = useState<string>('All');

  const fetchData = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [patternsData, insightsData, runsData] = await Promise.all([
        dedupedFetch('/api/brain/patterns'),
        dedupedFetch('/api/brain/insights'),
        dedupedFetch('/api/brain/training-status')
      ]);

      if (Array.isArray(patternsData)) setPatterns(patternsData);
      if (Array.isArray(insightsData)) setInsights(insightsData);
      if (Array.isArray(runsData)) setRuns(runsData);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to sync with API endpoints');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRetrain = async () => {
    if (isTraining) return;
    setIsTraining(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/brain/retrain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isIncremental: trainingMode === 'incremental' })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Retraining invocation failed');
      }
      
      // Reload everything on success
      await fetchData();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Operation failed');
    } finally {
      setIsTraining(false);
    }
  };

  // Compute Summary Metrics
  const lastRun = runs[0];
  const totalPatterns = patterns.length;
  const avgConfidence = patterns.length > 0 
    ? patterns.reduce((acc, p) => acc + p.confidenceScore, 0) / patterns.length 
    : 0;

  // Filter Patterns by Type Tab
  const patternTypes = ['All', 'CTR Pattern', 'Retention Pattern', 'Publishing Pattern', 'SEO Pattern', 'Audience Pattern', 'Thumbnail Pattern'];
  const filteredPatterns = activeTypeTab === 'All' 
    ? patterns 
    : patterns.filter((p) => p.patternType === activeTypeTab);

  return (
    <div className="space-y-6" id="learning-brain-container">
      {/* Dynamic Header Block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 px-2 text-[10px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded font-bold uppercase">Module 21</span>
            <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
              Neural Network Active
            </div>
          </div>
          <h1 className="text-2xl font-bold font-sans tracking-tight text-white mt-1">AI Learning Brain</h1>
          <p className="text-xs text-slate-400 max-w-[650px] mt-1 font-mono">
            Continuous deep analytical training engine. Cross-references connected channel telemetry, content logs, script parameters, and vector memory assets to reveal actionable optimization guidelines.
          </p>
        </div>

        {/* Retraining Actions bar */}
        <div className="p-3 bg-slate-900/60 border border-white/10 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 px-1">
            <Sliders className="w-4 h-4 text-slate-400" />
            <select 
              value={trainingMode} 
              onChange={(e) => setTrainingMode(e.target.value as any)}
              className="bg-transparent border-0 text-xs font-mono text-slate-200 outline-none cursor-pointer focus:ring-0 p-0 pr-6"
            >
              <option value="incremental" className="bg-slate-950 text-slate-200">Incremental Retrain (Fast)</option>
              <option value="full" className="bg-slate-950 text-slate-200">Cold Recalculation (Full)</option>
            </select>
          </div>
          <button
            onClick={handleRetrain}
            disabled={isTraining || isLoading}
            className={`flex items-center justify-center gap-2 py-1.5 px-4 rounded-xl text-xs font-bold font-mono transition-all duration-200 ${
              isTraining 
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 cursor-wait' 
                : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-lg shadow-cyan-500/10'
            }`}
          >
            {isTraining ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Retraining...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                <span>Trigger Retraining</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error banner indicator */}
      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-red-200 font-mono">Cognitive Runtime Warning</h4>
            <p className="text-[11px] text-red-300/80 font-mono mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Primary Key Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl flex items-center justify-between relative overflow-hidden">
          <div>
            <p className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Discovered Patterns</p>
            <h3 className="text-2xl font-bold text-white mt-1">{isLoading ? "..." : totalPatterns}</h3>
            <span className="text-[9px] font-mono text-cyan-400 font-semibold bg-cyan-400/5 py-0.5 px-1.5 border border-cyan-500/10 rounded mt-2 inline-block">
              Continuous learning
            </span>
          </div>
          <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-cyan-400">
            <Brain className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl flex items-center justify-between relative overflow-hidden">
          <div>
            <p className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Avg Pattern Precision</p>
            <h3 className="text-2xl font-bold text-emerald-400 mt-1">
              {isLoading ? "..." : `${Math.round(avgConfidence * 100)}%`}
            </h3>
            <span className="text-[9px] font-mono text-slate-400">
              Confidence factor metric
            </span>
          </div>
          <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-emerald-400 font-bold font-mono text-xs">
            {isLoading ? "..." : `${Math.round(avgConfidence * 100)}`}
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl flex items-center justify-between relative overflow-hidden">
          <div>
            <p className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Cognitive Pipeline State</p>
            <h3 className="text-lg font-bold text-white mt-1.5 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span>
              <span>100% Calibrated</span>
            </h3>
            <span className="text-[9px] font-mono text-slate-400">
              Memory efficient weight trees
            </span>
          </div>
          <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-indigo-400">
            <Activity className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl flex items-center justify-between relative overflow-hidden">
          <div>
            <p className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Last Training Execution</p>
            <h3 className="text-[13px] font-mono font-bold text-slate-200 mt-2 truncate max-w-[160px]">
              {lastRun ? new Date(lastRun.startedAt).toLocaleTimeString() : 'No active runs'}
            </h3>
            <p className="text-[9px] font-mono text-slate-500">
              {lastRun?.isIncremental ? 'Incremental run' : 'Full cold run'}
            </p>
          </div>
          <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-amber-400">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Two Column Core Body Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Discovered Pattern Feed Catalog (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-6">
              <div>
                <h2 className="text-sm font-bold font-mono tracking-tight text-white uppercase">Discovered Pattern Catalog</h2>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">Dynamic rules derived from multi-variable data splits.</p>
              </div>
            </div>

            {/* Pattern Type Tabs Navigation */}
            <div className="flex flex-wrap gap-1.5 mb-6">
              {patternTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => setActiveTypeTab(type)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all duration-150 ${
                    activeTypeTab === type 
                      ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' 
                      : 'bg-transparent text-slate-400 border-white/5 hover:text-slate-200 hover:border-white/10'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Catalog list */}
            {isLoading ? (
              <div className="py-20 text-center font-mono text-xs text-slate-500">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-cyan-400" />
                <span>Extracting patterns from digital catalog...</span>
              </div>
            ) : filteredPatterns.length === 0 ? (
              <div className="py-20 text-center font-mono text-xs text-slate-500">
                <Zap className="w-6 h-6 mx-auto mb-2 text-slate-400" />
                <span>No active {activeTypeTab === 'All' ? '' : `${activeTypeTab} `}patterns registered in the brain yet.</span>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPatterns.map((p) => (
                  <div 
                    key={p.patternId} 
                    className="p-5 bg-slate-950/60 border border-white/5 rounded-xl hover:border-white/10 transition-all duration-200 group"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                      <div>
                        {/* Type indicator badge */}
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono font-bold bg-white/5 text-slate-400 px-1.5 py-0.5 rounded border border-white/5 uppercase">
                            {p.patternType}
                          </span>
                          <span className="text-[9px] font-mono text-slate-500">
                            Derived via {p.sampleSize} samples
                          </span>
                        </div>
                        <h3 className="text-sm font-bold tracking-tight text-white mt-1.5 group-hover:text-cyan-400 transition-colors">
                          {p.title}
                        </h3>
                      </div>

                      {/* Correlation Metric Badge */}
                      <div className="self-start sm:self-auto bg-cyan-500/5 text-cyan-400 border border-cyan-500/10 rounded-lg px-3 py-1 font-mono text-xs font-bold shrink-0">
                        {p.correlationMetric}
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 font-sans leading-relaxed">
                      {p.description}
                    </p>

                    {/* Recommended Action block */}
                    <div className="mt-4 p-3 bg-white/5 border border-white/5 rounded-lg flex items-start gap-2.5 text-[11px] font-mono">
                      <Zap className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-amber-400 font-bold">Recommended action:</span>{' '}
                        <span className="text-slate-300">{p.recommendedAction}</span>
                      </div>
                    </div>

                    {/* Meta info footer */}
                    <div className="mt-3 flex items-center justify-between text-[9px] font-mono text-slate-500">
                      <span>ID: {p.patternId}</span>
                      <span>Precision Level: {Math.round(p.confidenceScore * 100)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Top Insights, Metrics Overview / Run history (1/3 width) */}
        <div className="space-y-6">
          
          {/* Section: Professional Insights card */}
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
            <h2 className="text-sm font-bold font-mono tracking-tight text-white uppercase mb-4">Top AI Brain Insights</h2>
            
            {isLoading ? (
              <div className="py-8 text-center text-xs font-mono text-slate-500">
                <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2 text-cyan-400" />
                <span>Reading cognitive insights...</span>
              </div>
            ) : insights.length === 0 ? (
              <div className="py-8 text-center text-xs font-mono text-slate-500">
                <span>No recommendations computed.</span>
              </div>
            ) : (
              <div className="space-y-4">
                {insights.map((insight) => (
                  <div 
                    key={insight.insightId}
                    className="p-4 bg-slate-950/40 border border-white/5 rounded-xl flex items-start gap-3.5"
                  >
                    {/* Visual representation multiplier bubble */}
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex flex-col items-center justify-center font-mono shrink-0">
                      <span className="text-[10px] font-bold">+{insight.impactPercent}%</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[8px] font-mono font-bold text-slate-500 uppercase">{insight.applicableTo}</span>
                        <span className="text-[8px] font-mono bg-indigo-500/5 text-indigo-400 px-1 py-0.1 outline-none rounded border border-indigo-500/10 uppercase">
                          {insight.category}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-200 mt-1 font-sans">{insight.title}</h4>
                      <p className="text-[11px] text-slate-400 font-sans mt-0.5 leading-normal">{insight.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: Ingestion / Run Logs history */}
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
            <h2 className="text-sm font-bold font-mono tracking-tight text-white uppercase mb-4">Training Execution Log</h2>
            
            {isLoading ? (
              <div className="py-8 text-center text-xs font-mono text-slate-500">
                <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2 text-cyan-400" />
                <span>Acquiring execution summaries...</span>
              </div>
            ) : runs.length === 0 ? (
              <div className="py-8 text-center text-xs font-mono text-slate-500">
                <span>No runs recorded.</span>
              </div>
            ) : (
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                {runs.slice(0, 5).map((run) => (
                  <div 
                    key={run.runId} 
                    className="p-3 bg-slate-950/30 border border-white/5 rounded-lg flex flex-col gap-1 text-[11px] font-mono"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300 font-bold">Run {run.runId.split('-')[1] || run.runId}</span>
                      <span className={`px-1.5 py-0.2 rounded font-bold text-[9px] ${
                        run.status === 'completed' 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : run.status === 'running' 
                          ? 'bg-cyan-500/10 text-cyan-400 animate-pulse'
                          : 'bg-red-500/10 text-red-500'
                      }`}>
                        {run.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="text-[10px] text-slate-400 flex flex-col gap-0.5 mt-1">
                      <div className="flex justify-between">
                        <span>Records Seeded:</span>
                        <span className="text-slate-200">{run.recordsAnalyzed} rows</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Discovered:</span>
                        <span className="text-slate-200">{run.patternsDiscovered} rules</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Training Mode:</span>
                        <span className="text-slate-300">
                          {run.isIncremental ? 'Incremental retrain' : 'Cold calibration'}
                        </span>
                      </div>
                      {run.completedAt && (
                        <div className="flex justify-between text-[9px] text-slate-500">
                          <span>Completed At:</span>
                          <span>{new Date(run.completedAt).toLocaleTimeString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
