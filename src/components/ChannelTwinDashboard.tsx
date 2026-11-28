import React, { useState, useEffect } from 'react';
import { 
  Dna, 
  ShieldCheck, 
  Layers, 
  Activity, 
  TrendingUp, 
  CheckCircle2, 
  XOctagon, 
  Clock, 
  Sparkles, 
  RefreshCw, 
  Cpu, 
  Compass, 
  AlertCircle,
  HelpCircle,
  BarChart4,
  Zap,
  Check,
  TrendingDown,
  Sliders
} from 'lucide-react';
import TwinSimulationDashboard from './TwinSimulationDashboard';

interface CreatorDna {
  // null = tidak ada pola perilaku yang mengukur nilai ini.
  educationalTendency: number | null;
  entertainmentTendency: number | null;
  technicalDepth: number | null;
  storytellingPreference: number | null;
  authorityStyle: number | null;
  controversyTolerance: number | null;
  confidenceScore: number | null;
}

interface CreatorRiskProfile {
  riskTier: 'LOW RISK' | 'MEDIUM RISK' | 'HIGH RISK' | string | null;
  riskScore: number | null;
  titleRiskWeight: number | null;
  thumbnailRiskWeight: number | null;
  trendChasingWeight: number | null;
  acceptanceRiskWeight: number | null;
  confidenceScore: number | null;
}

interface CreatorStyle {
  avgTitleLength: number | null;
  numericTitleUsageRatio: number | null;
  emotionalWordFrequency: number | null;
  curiosityGapFrequency: number | null;
  thumbnailTextDensity: number | null;
  uploadCadence: string | null;
}

interface CreatorPreferences {
  topicPreferences: { topic: string; affinity: number }[];
  thumbnailStyles: { style: string; affinity: number | null }[];
  publishTimeAffinityList: { hour: number; affinity: number }[];
}

interface ChannelTwinProfile {
  twinId: string;
  creatorDna: CreatorDna;
  riskProfile: CreatorRiskProfile;
  publishingStyle: CreatorStyle;
  preferences: CreatorPreferences;
  createdAt: string;
  updatedAt: string;
}

interface ChannelTwinPrediction {
  predictionId: string;
  title: string;
  topic: string;
  thumbnailStyle: string;
  publishTime: string;
  acceptanceProbability: number;
  // null = data riwayat belum cukup untuk prediksi ini.
  expectedCTR: number | null;
  expectedRetention: number | null;
  twinConfidence: number | null;
  generatedAt: string;
}

interface TwinScore {
  // null = tidak ada keputusan/prediksi nyata untuk menghitung skor ini.
  accuracy: number | null;
  freshness: number | null;
  consistency: number | null;
  predictionQuality: number | null;
  twinHealthScore: number | null;
  calculatedAt: string;
}

interface CreatorDecision {
  decisionId: string;
  recommendationId: string;
  title: string;
  creatorChoice: string;
  brainSuggestion: string;
  winner: 'creator' | 'brain' | 'tie';
  accuracyDelta: number;
  decidedAt: string;
}

export default function ChannelTwinDashboard() {
  const [profile, setProfile] = useState<ChannelTwinProfile | null>(null);
  const [score, setScore] = useState<TwinScore | null>(null);
  const [predictions, setPredictions] = useState<ChannelTwinPrediction[]>([]);
  const [decisions, setDecisions] = useState<CreatorDecision[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentTab, setCurrentTab] = useState<'profile' | 'counterfactual'>('profile');

  // Prediction Sandbox inputs
  const [sandboxTitle, setSandboxTitle] = useState('Building a local neural router in 8 minutes!');
  const [sandboxTopic, setSandboxTopic] = useState('AI Development');
  const [sandboxThumb, setSandboxThumb] = useState('Neon Outlines / Cyber Glow');
  const [sandboxTime, setSandboxTime] = useState('19:00');
  const [isPredicting, setIsPredicting] = useState(false);
  const [latestPrediction, setLatestPrediction] = useState<ChannelTwinPrediction | null>(null);

  const fetchTwinData = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [profileRes, scoresRes, predictionsRes, decisionsRes] = await Promise.all([
        fetch('/api/channel-twin/profile'),
        fetch('/api/channel-twin/scores'),
        fetch('/api/channel-twin/predictions'),
        fetch('/api/brain/decision-history')
      ]);

      // 503 INSUFFICIENT_DATA = belum ada data twin: bukan error, tampilkan "Belum ada data".
      const noDataMsg = (await Promise.all([profileRes, scoresRes].map(async (r) => {
        if (r.status === 503) {
          const body = await r.clone().json().catch(() => null);
          return body?.message || null;
        }
        return null;
      }))).find(Boolean) || null;

      if (!profileRes.ok && profileRes.status !== 503) throw new Error('Unresolved Channel Twin profile response state');
      if (!scoresRes.ok && scoresRes.status !== 503) throw new Error('Failed to resolve calculation scoring weights');
      if (!predictionsRes.ok) throw new Error('Could not download sandbox prediction logs');
      if (!decisionsRes.ok) throw new Error('Could not fetch creator decision logs');

      setProfile(profileRes.status === 503 ? null : await profileRes.json());
      setScore(scoresRes.status === 503 ? null : await scoresRes.json());
      setPredictions(await predictionsRes.json());
      setDecisions(await decisionsRes.json());
      if (noDataMsg) setErrorMsg(noDataMsg);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failure syncing Channel Twin memory systems.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTwinData();
  }, []);

  const handleRecalibrate = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/channel-twin/trigger-rebuild', {
        method: 'POST'
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(errBody?.message || 'Recalibration transaction failed');
      }
      const data = await res.json();
      setProfile(data.profile);
      setScore(data.score);
      // reload predictions to sync
      const predRes = await fetch('/api/channel-twin/predictions');
      if (predRes.ok) {
        setPredictions(await predRes.json());
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Verification pipeline failed');
    } finally {
      setIsSyncing(false);
    }
  };

  const runPredictionSandbox = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPredicting) return;
    setIsPredicting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/channel-twin/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: sandboxTitle,
          topic: sandboxTopic,
          thumbnailStyle: sandboxThumb,
          publishTime: sandboxTime
        })
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(errBody?.message || 'Simulation failed inside prediction sandbox');
      }
      const result = await res.json();
      setLatestPrediction(result);
      // Reload predictions pipeline list
      const listRes = await fetch('/api/channel-twin/predictions');
      if (listRes.ok) {
        setPredictions(await listRes.json());
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Prediction query rejected');
    } finally {
      setIsPredicting(false);
    }
  };

  if (isLoading && !profile) {
    return (
      <div className="py-24 text-center text-xs font-mono text-slate-500 flex flex-col items-center justify-center space-y-3" id="twin-loading">
        <RefreshCw className="w-8 h-8 animate-spin text-emerald-400" />
        <span>Initializing full scale Channel Twin simulation graph...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="channel-twin-workspace">
      
      {/* Upper Status Line */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 px-2 text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-bold uppercase">MODULE 22</span>
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Twin Co-Pilot Active
            </div>
          </div>
          <h1 className="text-2xl font-bold font-sans tracking-tight text-white mt-1">Digital Creator Twin</h1>
          <p className="text-xs text-slate-400 max-w-[650px] mt-1 font-mono">
            Evolves a behavioral duplicate of yourself based on decision history, design habits, and risk benchmarks to safeguard channel continuity and pre-qualify video performance.
          </p>
        </div>

        {/* Global trigger */}
        <button
          onClick={handleRecalibrate}
          disabled={isSyncing || isLoading}
          className={`flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-bold font-mono transition-all duration-200 shrink-0 self-start sm:self-auto ${
            isSyncing 
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-wait' 
              : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/10'
          }`}
        >
          {isSyncing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Calibrating Twin DNA...</span>
            </>
          ) : (
            <>
              <Dna className="w-4 h-4" />
              <span>Forces Re-evaluate Twin DNA</span>
            </>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="text-xs font-mono">
            <h4 className="font-bold text-red-200">Simulation Synchronization Error</h4>
            <p className="text-red-300/80 mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Simulation/Profile Switcher */}
      <div className="flex border-b border-white/5 pb-3 gap-6 font-mono text-xs">
        <button
          onClick={() => setCurrentTab('profile')}
          className={`pb-1 border-b font-bold transition-all ${
            currentTab === 'profile' 
              ? 'border-emerald-400 text-emerald-400' 
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Twin Profile & Single Sandbox
        </button>
        <button
          onClick={() => setCurrentTab('counterfactual')}
          className={`pb-1 border-b font-bold transition-all flex items-center gap-1.5 ${
            currentTab === 'counterfactual' 
              ? 'border-indigo-400 text-indigo-400' 
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          Counterfactual Strategy Sandbox (100x Trials)
        </button>
      </div>

      {currentTab === 'counterfactual' ? (
        <TwinSimulationDashboard />
      ) : (
        <>
          {/* METRICS & RADAR TABS */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* Twin Health Card */}
        <div className="lg:col-span-1 bg-slate-900 border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase text-slate-500 font-bold">Model Fidelity</span>
              <Cpu className="w-4 h-4 text-emerald-400" />
            </div>
            
            <div className="text-center py-6">
              <div className="text-5xl font-mono font-bold text-white tracking-tight">
                {score?.twinHealthScore != null ? `${score.twinHealthScore}%` : "—"}
              </div>
              <div className="text-[11px] font-mono text-emerald-400 mt-2 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Simulated Health Stable</span>
              </div>
            </div>
          </div>

          <div className="border-t border-white/5 pt-4 space-y-3">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-400">Decision Accuracy</span>
              <span className="text-slate-200 font-bold">{score?.accuracy != null ? `${score.accuracy}%` : "—"}</span>
            </div>
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-400">Signal Freshness</span>
              <span className="text-slate-200 font-bold">{score?.freshness != null ? `${score.freshness}%` : "—"}</span>
            </div>
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-400">Design Consistency</span>
              <span className="text-slate-200 font-bold">{score?.consistency != null ? `${score.consistency}%` : "—"}</span>
            </div>
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-400">Prediction Quality</span>
              <span className="text-slate-200 font-bold">{score?.predictionQuality != null ? `${score.predictionQuality}%` : "—"}</span>
            </div>
          </div>
        </div>

        {/* Creator DNA Profiles */}
        <div className="lg:col-span-2 bg-slate-900 border border-white/10 rounded-2xl p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-sm font-bold font-mono tracking-tight text-white uppercase flex items-center gap-2">
                <Dna className="w-4 h-4 text-indigo-400" />
                Creator DNA Profiles
              </h2>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">Underlying behavioral weights continuously gathered across choice memory.</p>
            </div>
            <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded uppercase font-bold">
              Confidence {profile?.creatorDna.confidenceScore != null ? `${Math.round(profile.creatorDna.confidenceScore * 100)}%` : "—"}
            </span>
          </div>

          {profile && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Educational Tendency */}
              <div className="bg-slate-950/40 border border-white/5 p-4 rounded-xl space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">Educational Orientation</span>
                  <span className="text-indigo-400 font-bold">{profile.creatorDna.educationalTendency != null ? `${(profile.creatorDna.educationalTendency * 100).toFixed(0)}%` : "—"}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${(profile.creatorDna.educationalTendency ?? 0) * 100}%` }}></div>
                </div>
                <p className="text-[9px] text-slate-500 font-mono">Prefers technical depth over flash formats.</p>
              </div>

              {/* Technical Depth */}
              <div className="bg-slate-950/40 border border-white/5 p-4 rounded-xl space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">Technical Explanations</span>
                  <span className="text-indigo-400 font-bold">{profile.creatorDna.technicalDepth != null ? `${(profile.creatorDna.technicalDepth * 100).toFixed(0)}%` : "—"}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${(profile.creatorDna.technicalDepth ?? 0) * 100}%` }}></div>
                </div>
                <p className="text-[9px] text-slate-500 font-mono">Requires exact jargon & code references.</p>
              </div>

              {/* Entertainment Style */}
              <div className="bg-slate-950/40 border border-white/5 p-4 rounded-xl space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">Entertainment Tendency</span>
                  <span className="text-indigo-400 font-bold">{profile.creatorDna.entertainmentTendency != null ? `${(profile.creatorDna.entertainmentTendency * 100).toFixed(0)}%` : "—"}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-400 h-full rounded-full" style={{ width: `${(profile.creatorDna.entertainmentTendency ?? 0) * 100}%` }}></div>
                </div>
                <p className="text-[9px] text-slate-500 font-mono">Amount of casual dynamic humor / pace variations.</p>
              </div>

              {/* Storytelling Preference */}
              <div className="bg-slate-950/40 border border-white/5 p-4 rounded-xl space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">Storytelling & Narrative</span>
                  <span className="text-indigo-400 font-bold">{profile.creatorDna.storytellingPreference != null ? `${(profile.creatorDna.storytellingPreference * 100).toFixed(0)}%` : "—"}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-400 h-full rounded-full" style={{ width: `${(profile.creatorDna.storytellingPreference ?? 0) * 100}%` }}></div>
                </div>
                <p className="text-[9px] text-slate-500 font-mono">Focuses on vulnerability, case problems & story arcs.</p>
              </div>
            </div>
          )}
        </div>

        {/* Risk Meter Card */}
        <div className="lg:col-span-1 bg-slate-900 border border-white/10 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold font-mono tracking-tight text-white uppercase flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Risk Tolerances
              </h2>
            </div>

            {profile && (
              <div className="space-y-4">
                <div className="p-3 bg-slate-950/40 border border-white/5 rounded-xl text-center">
                  <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${
                    profile.riskProfile.riskTier === 'LOW RISK' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {profile.riskProfile.riskTier ?? "—"}
                  </span>
                  <div className="text-3xl font-mono font-bold text-white mt-3">{profile.riskProfile.riskScore != null ? `${profile.riskProfile.riskScore} / 100` : "—"}</div>
                  <div className="text-[9px] font-mono text-slate-500 mt-1">Cumulative risk score</div>
                </div>

                <div className="space-y-2 text-[10px] font-mono text-slate-400">
                  <div className="flex justify-between">
                    <span>Title Clickbait risk:</span>
                    <span className="text-slate-200">{profile.riskProfile.titleRiskWeight != null ? `${(profile.riskProfile.titleRiskWeight * 100).toFixed(0)}%` : "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Extreme graphics risk:</span>
                    <span className="text-slate-200">{profile.riskProfile.thumbnailRiskWeight != null ? `${(profile.riskProfile.thumbnailRiskWeight * 100).toFixed(0)}%` : "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Trend chasing risk:</span>
                    <span className="text-slate-200">{profile.riskProfile.trendChasingWeight != null ? `${(profile.riskProfile.trendChasingWeight * 100).toFixed(0)}%` : "—"}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* MID SECTION: PREDICTION SANDBOX & STYLE SPECS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: PREDICTION SANDBOX (8/12 width) */}
        <div className="lg:col-span-8 bg-slate-900 border border-white/10 rounded-2xl p-6">
          <div className="border-b border-white/5 pb-4 mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold font-mono tracking-tight text-white uppercase flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Channel Twin Prediction Sandbox
              </h2>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">Dry-run video ideas against your digital persona profile to predict workflow acceptance.</p>
            </div>
            <div className="text-[9px] font-mono text-slate-500">Incremental Calibration Active</div>
          </div>

          <form onSubmit={runPredictionSandbox} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Input fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-300 font-bold uppercase mb-1.5">Draft Video Title</label>
                <input
                  type="text"
                  value={sandboxTitle}
                  onChange={(e) => setSandboxTitle(e.target.value)}
                  placeholder="e.g., Implementing scalable databases..."
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/30 font-mono"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 font-bold uppercase mb-1.5">Primary Topic</label>
                  <select
                    value={sandboxTopic}
                    onChange={(e) => setSandboxTopic(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500/30 font-mono"
                  >
                    <option value="AI Development">AI Development</option>
                    <option value="SaaS Databases">SaaS Databases</option>
                    <option value="TypeScript Frameworks">TypeScript Frameworks</option>
                    <option value="Productivity Hacks">Productivity Hacks</option>
                    <option value="Mental Health">Mental Health</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 font-bold uppercase mb-1.5">Publish Window</label>
                  <select
                    value={sandboxTime}
                    onChange={(e) => setSandboxTime(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500/30 font-mono"
                  >
                    <option value="19:00 UTC">19:00 UTC (Nocturnal)</option>
                    <option value="12:00 UTC">12:00 UTC (Mid-Day)</option>
                    <option value="04:00 UTC">04:00 UTC (Early Dawn)</option>
                    <option value="23:00 UTC">23:00 UTC (Night End)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 font-bold uppercase mb-1.5">Thumbnail Graphic Style</label>
                <select
                  value={sandboxThumb}
                  onChange={(e) => setSandboxThumb(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500/30 font-mono"
                >
                  <option value="Neon Outlines / Cyber Glow">Neon Outlines / Cyber Glow</option>
                  <option value="Clean Editorial Sans">Clean Editorial Sans</option>
                  <option value="Technical Graph Overlays">Technical Graph Overlays</option>
                  <option value="Minimalist Photographic">Minimalist Photographic</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isPredicting}
                className="w-full bg-emerald-500 text-slate-950 hover:bg-emerald-400 py-2.5 rounded-xl font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10"
              >
                {isPredicting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Analyzing DNA Alignments...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Run Match Simulation</span>
                  </>
                )}
              </button>
            </div>

            {/* Simulated Live Output Results */}
            <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold font-mono tracking-wider text-slate-400 uppercase mb-3 text-center">Simulation Results</h3>
                
                {latestPrediction ? (
                  <div className="space-y-4">
                    
                    {/* Prob */}
                    <div className="text-center p-3.5 bg-slate-950 rounded-xl border border-white/5">
                      <div className="text-3xl font-mono font-bold text-emerald-400">
                        {Math.round(latestPrediction.acceptanceProbability * 100)}%
                      </div>
                      <div className="text-[9px] font-mono text-slate-400 uppercase tracking-widest mt-1">Acceptance Probability</div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 font-mono">
                      <div className="bg-slate-950/50 p-2.5 rounded-lg text-center border border-white/5">
                        <div className="text-lg font-bold text-slate-200">{latestPrediction.expectedCTR != null ? `${latestPrediction.expectedCTR}%` : "—"}</div>
                        <div className="text-[8px] text-slate-400">Predicted CTR</div>
                      </div>
                      <div className="bg-slate-950/50 p-2.5 rounded-lg text-center border border-white/5">
                        <div className="text-lg font-bold text-slate-200">{latestPrediction.expectedRetention != null ? `${latestPrediction.expectedRetention}%` : "—"}</div>
                        <div className="text-[8px] text-slate-400">Predicted Retention</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono bg-indigo-500/5 p-2 rounded-lg border border-indigo-500/10">
                      <span className="text-slate-400">Twin Prediction Confidence:</span>
                      <strong className="text-indigo-400">{latestPrediction.twinConfidence != null ? `${Math.round(latestPrediction.twinConfidence * 100)}%` : "—"}</strong>
                    </div>

                  </div>
                ) : (
                  <div className="py-16 text-center text-[10px] font-mono text-slate-600 italic">
                    Configure Draft Title parameters and run simulation to observe predicted match profiles.
                  </div>
                )}
              </div>

              {/* Scalability Disclaimer */}
              <div className="border-t border-white/5 pt-3 mt-3 text-[9px] font-mono text-slate-500 leading-normal">
                Twin calculations are cached and scale past 100k+ predictions utilizing fast vector indexing.
              </div>
            </div>

          </form>
        </div>

        {/* RIGHT COLUMN: PUBLISHING STYLE METRICS (4/12 width) */}
        <div className="lg:col-span-4 bg-slate-900 border border-white/10 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="border-b border-white/5 pb-4 mb-4">
              <h2 className="text-sm font-bold font-mono tracking-tight text-white uppercase flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-400" />
                Publishing Styles
              </h2>
            </div>

            {profile && (
              <div className="space-y-4">
                <div className="p-3 bg-slate-950/20 border border-white/5 rounded-xl space-y-1">
                  <div className="text-[10px] leading-relaxed text-slate-500 font-mono">IDEAL TITLE LENGTH</div>
                  <div className="text-lg font-mono font-bold text-slate-300">{profile.publishingStyle.avgTitleLength != null ? `${profile.publishingStyle.avgTitleLength} characters` : "—"}</div>
                </div>

                <div className="p-3 bg-slate-950/20 border border-white/5 rounded-xl space-y-1">
                  <div className="text-[10px] leading-relaxed text-slate-500 font-mono">NUMERICAL TITLE RATIO</div>
                  <div className="text-lg font-mono font-bold text-slate-300">{profile.publishingStyle.numericTitleUsageRatio != null ? `${Math.round(profile.publishingStyle.numericTitleUsageRatio * 100)}% use cases` : "—"}</div>
                </div>

                <div className="p-3 bg-slate-950/20 border border-white/5 rounded-xl space-y-1">
                  <div className="text-[10px] leading-relaxed text-slate-500 font-mono">EMOTIONAL INTENTION FREQ</div>
                  <div className="text-lg font-mono font-bold text-slate-300">{profile.publishingStyle.emotionalWordFrequency != null ? `${Math.round(profile.publishingStyle.emotionalWordFrequency * 100)}% style match` : "—"}</div>
                </div>

                <div className="p-3 bg-slate-950/20 border border-white/5 rounded-xl space-y-1">
                  <div className="text-[10px] leading-relaxed text-slate-500 font-mono">TYPICAL UPLOAD CADENCE</div>
                  <div className="text-lg font-mono font-bold text-slate-300">{profile.publishingStyle.uploadCadence ?? "—"}</div>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* LOWER SECTION: DECISION ACCEPTANCE HISTORY & PREDICTIONS HISTORY GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* DECISION HISTORY */}
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
          <div className="mb-4">
            <h2 className="text-sm font-bold font-mono tracking-tight text-white uppercase flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Recommendation Acceptance History
            </h2>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Historical overview of creator choices and real outcome variance.</p>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {decisions.map((dec) => {
              const accepted = dec.creatorChoice === 'Accepted';
              const winnerIsBrain = dec.winner === 'brain';

              return (
                <div key={dec.decisionId} className="bg-slate-950/40 border border-white/5 p-4 rounded-xl flex justify-between items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[8px] font-mono px-1.5 py-0.2 rounded font-bold border uppercase ${
                        accepted 
                          ? 'bg-emerald-500/5 text-emerald-400 border-emerald-500/10' 
                          : dec.creatorChoice === 'Modified'
                          ? 'bg-indigo-500/5 text-indigo-400 border-indigo-500/10'
                          : 'bg-red-500/5 text-red-400 border-red-500/10'
                      }`}>
                        {dec.creatorChoice}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-slate-200">{dec.title}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-mono mt-1 leading-snug">
                       "{dec.brainSuggestion}"
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="flex items-center justify-end gap-1 font-mono text-xs font-bold text-emerald-400">
                      {dec.accuracyDelta > 0 ? (
                        <>
                          <TrendingUp className="w-3 h-3 text-emerald-400" />
                          <span>+{dec.accuracyDelta}%</span>
                        </>
                      ) : (
                        <>
                          <TrendingDown className="w-3 h-3 text-amber-500" />
                          <span className="text-amber-500">{dec.accuracyDelta}%</span>
                        </>
                      )}
                    </div>
                    <div className="text-[9px] font-mono text-slate-500 mt-1">
                      Winner: <strong className={winnerIsBrain ? 'text-indigo-400' : 'text-slate-300'}>{dec.winner}</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* PREDICTION SANDBOX HISTORY LOG */}
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
          <div className="mb-4">
            <h2 className="text-sm font-bold font-mono tracking-tight text-white uppercase flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" />
              Prediction Sandbox Runs
            </h2>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Real-time simulation trial logs from current session.</p>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {predictions.length === 0 ? (
              <div className="text-center py-16 text-xs text-slate-500 font-mono italic">
                No prediction transactions submitted yet.
              </div>
            ) : (
              predictions.map((p) => (
                <div key={p.predictionId} className="bg-slate-950/40 border border-white/5 p-4 rounded-xl flex justify-between items-center gap-4">
                  <div>
                    <div className="text-xs font-mono font-bold text-slate-200 line-clamp-1">{p.title}</div>
                    <div className="flex items-center gap-2 mt-1 text-[9px] text-slate-500 font-mono">
                      <span>Topic: <strong>{p.topic}</strong></span>
                      <span>•</span>
                      <span>Time: <strong>{p.publishTime}</strong></span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono font-bold text-indigo-400">
                      {Math.round(p.acceptanceProbability * 100)}% Pass
                    </div>
                    <div className="text-[9px] font-mono text-slate-500 mt-0.5">
                      CTR: {p.expectedCTR != null ? `${p.expectedCTR}%` : "—"} • Ret: {p.expectedRetention != null ? `${p.expectedRetention}%` : "—"}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
      </>
      )}

    </div>
  );
}
