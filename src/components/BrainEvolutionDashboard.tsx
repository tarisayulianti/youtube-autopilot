import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Activity, 
  AlertTriangle, 
  TrendingUp, 
  RefreshCw, 
  Layers, 
  CheckCircle, 
  XOctagon,
  HelpCircle,
  Clock,
  Sparkles,
  Zap,
  CheckCircle2
} from 'lucide-react';

interface BrainScore {
  accuracy: number;
  confidence: number;
  freshness: number;
  drift: number;
  health: number;
  calculatedAt: string;
}

interface BrainMetaPattern {
  metaPatternId: string;
  title: string;
  description: string;
  supportCount: number;
  confidenceScore: number;
  impactScore: number;
  createdAt: string;
}

interface BrainPatternValidation {
  validationId: string;
  patternId: string;
  patternTitle: string;
  executed: boolean;
  actualResult: string;
  predictionError: number;
  accuracyScore: number;
  validatedAt: string;
}

export default function BrainEvolutionDashboard() {
  const [score, setScore] = useState<BrainScore | null>(null);
  const [metaPatterns, setMetaPatterns] = useState<BrainMetaPattern[]>([]);
  const [validations, setValidations] = useState<BrainPatternValidation[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchEvolutionData = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [scoreRes, metaRes, valRes] = await Promise.all([
        fetch('/api/brain/score'),
        fetch('/api/brain/meta-patterns'),
        fetch('/api/brain/validations')
      ]);

      if (!scoreRes.ok) throw new Error('Failed to retrieve system scores');
      if (!metaRes.ok) throw new Error('Failed to retrieve meta patterns catalog');
      if (!valRes.ok) throw new Error('Failed to retrieve validations history');

      setScore(await scoreRes.json());
      setMetaPatterns(await metaRes.json());
      setValidations(await valRes.json());
    } catch (err: any) {
      console.error('[Evolution UI] Error loading telemetry metadata:', err);
      setErrorMsg(err.message || 'Operation failed. Cannot reach evolution APIs.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvolutionData();
  }, []);

  const handleRecalculate = async () => {
    if (isUpdating) return;
    setIsUpdating(true);
    setErrorMsg(null);
    try {
      // Retrain also forces meta pattern, validation, and score updates on the server
      const res = await fetch('/api/brain/retrain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isIncremental: true })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Evolution trigger update failed');
      }

      await fetchEvolutionData();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to trigger evolution step');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6" id="brain-evolution-root">
      
      {/* Header Block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 px-2 text-[10px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded font-bold uppercase font-bold">Module 21 B</span>
            <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
              Evolution Layer Operating
            </div>
          </div>
          <h1 className="text-2xl font-bold font-sans tracking-tight text-white mt-1">Brain Evolution Monitor</h1>
          <p className="text-xs text-slate-400 max-w-[650px] mt-1 font-mono">
            Tracks pattern drift, performs validation audits against physical YouTube outcomes, calculates decay FRESHNESS rules, and synthesizes lower-level parameters into strategic Meta Patterns.
          </p>
        </div>

        {/* Dynamic updater button */}
        <button
          onClick={handleRecalculate}
          disabled={isUpdating || isLoading}
          className={`flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-bold font-mono transition-all duration-200 shrink-0 self-start sm:self-auto ${
            isUpdating 
              ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 cursor-wait' 
              : 'bg-indigo-500 text-white hover:bg-indigo-400 shadow-lg shadow-indigo-500/10'
          }`}
        >
          {isUpdating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Simulating Drift Audit...</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              <span>Audit Freshness & Drift</span>
            </>
          )}
        </button>
      </div>

      {/* Error block banner */}
      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="text-xs font-mono">
            <h4 className="font-bold text-red-200">Evolution Diagnostics Alert</h4>
            <p className="text-red-300/80 mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* CORE SCORES METRICS ROW (Accuracy, Confidence, Freshness, Drift, Health) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Metric 1: Brain Health (Primary Indicator) */}
        <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl relative overflow-hidden group hover:border-indigo-500/30 transition-all duration-200">
          <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-full blur-xl group-hover:bg-indigo-500/10 transition-colors"></div>
          <p className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Brain Health</p>
          <div className="flex items-baseline gap-1.5 mt-2">
            <h3 className="text-3xl font-bold text-white tracking-tight">
              {isLoading ? '...' : `${score?.health}%`}
            </h3>
            <span className="text-[10px] font-mono text-emerald-400 font-bold">Stable</span>
          </div>
          <p className="text-[9px] font-mono text-slate-500 mt-2">
            Weighted index of decay, precision & accuracy validation.
          </p>
        </div>

        {/* Metric 2: Pattern Accuracy */}
        <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl relative overflow-hidden group hover:border-emerald-500/30 transition-all duration-300">
          <p className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Pattern Accuracy</p>
          <div className="flex items-baseline gap-1.5 mt-2">
            <h3 className="text-3xl font-bold text-emerald-400 tracking-tight">
              {isLoading ? '...' : `${score?.accuracy}%`}
            </h3>
            <span className="text-[10px] font-mono text-emerald-500/70 font-semibold">Verified</span>
          </div>
          <p className="text-[9px] font-mono text-slate-500 mt-2">
            Correlation accuracy against real performance markers.
          </p>
        </div>

        {/* Metric 3: Brain Confidence */}
        <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl relative overflow-hidden group">
          <p className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Mean Confidence</p>
          <div className="flex items-baseline gap-1.5 mt-2">
            <h3 className="text-3xl font-bold text-cyan-400 tracking-tight">
              {isLoading ? '...' : `${score?.confidence}%`}
            </h3>
            <span className="text-[9px] font-mono text-slate-400">Decayed</span>
          </div>
          <p className="text-[9px] font-mono text-slate-500 mt-2">
            Freshness-weighted rule credibility factor.
          </p>
        </div>

        {/* Metric 4: Freshness Index */}
        <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl relative overflow-hidden group">
          <p className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Freshness Ratio</p>
          <div className="flex items-baseline gap-1.5 mt-2">
            <h3 className="text-3xl font-bold text-slate-100 tracking-tight">
              {isLoading ? '...' : `${score?.freshness}%`}
            </h3>
            <span className="text-[9px] font-mono text-slate-500">Active</span>
          </div>
          <p className="text-[9px] font-mono text-slate-500 mt-2">
            Degrades in value as the age of learned samples increases.
          </p>
        </div>

        {/* Metric 5: Brain Drift */}
        <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl relative overflow-hidden group">
          <p className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Algorithmic Drift</p>
          <div className="flex items-baseline gap-1.5 mt-2">
            <h3 className="text-3xl font-bold text-amber-500 tracking-tight">
              {isLoading ? '...' : `${score?.drift}%`}
            </h3>
            <span className="text-[9px] font-mono text-slate-500">Low</span>
          </div>
          <p className="text-[9px] font-mono text-slate-500 mt-2">
            Calculated divergence between model guess and reality feedback.
          </p>
        </div>

      </div>

      {/* Main Two-Column Panel block */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Left column: Strategic Meta Patterns (3/5 width) */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-1">
              <Layers className="w-4 h-4 text-indigo-400" />
              <h2 className="text-sm font-bold font-mono tracking-tight text-white uppercase">Strategic Meta Patterns</h2>
            </div>
            <p className="text-[10px] text-slate-400 font-mono mb-6 pb-4 border-b border-white/5">
              Synthesized from lower-level tactical patterns to generate absolute marketing blueprints.
            </p>

            {isLoading ? (
              <div className="py-16 text-center text-xs font-mono text-slate-500">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-400" />
                <span>Consolidating low-level statistics into meta frameworks...</span>
              </div>
            ) : metaPatterns.length === 0 ? (
              <div className="py-16 text-center text-xs font-mono text-slate-500">
                <span>No higher-order meta relationships established.</span>
              </div>
            ) : (
              <div className="space-y-4">
                {metaPatterns.map((mp) => (
                  <div 
                    key={mp.metaPatternId}
                    className="p-5 bg-slate-950/60 border border-white/5 rounded-xl hover:border-white/10 transition-all duration-200"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-2">
                      <div>
                        <span className="text-[8px] font-mono bg-white/5 text-slate-400 border border-white/10 px-1.5 py-0.5 rounded font-bold uppercase">
                          Framework support: {mp.supportCount} patterns
                        </span>
                        <h3 className="text-sm font-bold text-slate-100 tracking-tight mt-1.5">{mp.title}</h3>
                      </div>
                      
                      {/* Mean support value index */}
                      <div className="text-right sm:self-center bg-indigo-500/5 text-indigo-400 border border-indigo-500/10 rounded-lg px-2.5 py-1 text-xs font-mono font-bold">
                        +{mp.impactScore}% aggregate yield
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed font-sans">{mp.description}</p>
                    
                    <div className="mt-3.5 pt-3 border-t border-white/5 flex items-center justify-between text-[9px] font-mono text-slate-500">
                      <span>Meta-ID: {mp.metaPatternId}</span>
                      <span>System Precision: {Math.round(mp.confidenceScore * 100)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: Target outcomes / validations history (2/5 width) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold font-mono tracking-tight text-white uppercase">Rule Validation History</h2>
            </div>
            <p className="text-[10px] text-slate-400 font-mono mb-6 pb-4 border-b border-white/5">
              Tracks actual outcomes of recommendations against statistical claims.
            </p>

            {isLoading ? (
              <div className="py-16 text-center text-xs font-mono text-slate-500">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-emerald-400" />
                <span>Scrutinizing channel validation histories...</span>
              </div>
            ) : validations.length === 0 ? (
              <div className="py-16 text-center text-xs font-mono text-slate-500">
                <span>No active validation audits recorded yet.</span>
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {validations.map((v) => (
                  <div 
                    key={v.validationId}
                    className="p-3 bg-slate-950/40 border border-white/5 rounded-xl text-[11px] font-mono flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-1.5 pb-2 mb-1.5">
                      <span className="text-slate-200 font-bold truncate max-w-[170px]">{v.patternTitle}</span>
                      <span className={`px-1.5 py-0.2 rounded text-[8px] font-bold ${
                        v.executed 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : 'bg-amber-500/5 text-amber-500/70'
                      }`}>
                        {v.executed ? 'EXECUTED' : 'PENDING'}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 font-sans leading-relaxed mb-1">
                      {v.actualResult}
                    </p>

                    <div className="flex items-center justify-between gap-4 text-[10px] text-slate-500 mt-1">
                      <span>Divergence Error: <strong className="text-slate-300">{v.predictionError}%</strong></span>
                      <span>Accuracy Score: <strong className="text-emerald-400">{v.accuracyScore}%</strong></span>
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
