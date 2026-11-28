import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  TrendingUp, 
  Divide, 
  Sliders, 
  BarChart4, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  History, 
  RotateCw,
  Gauge,
  ArrowRight,
  Sparkles,
  HelpCircle,
  Activity
} from 'lucide-react';

interface SimulatedScenario {
  scenarioId: string;
  title: string;
  topic: string;
  thumbnailStyle: string;
  publishTime: string;
  format: string;
  isAlternativeOf?: string;
  sourceType: 'Title' | 'Thumbnail' | 'PublishTime' | 'Topic' | 'Format' | 'Baseline' | string;
}

interface SimulationPrediction {
  // null = tidak ada data riwayat untuk mensimulasikan metrik ini.
  ctr: number | null;
  retention: number | null;
  watchTime: number | null;
  subscriberGain: number | null;
  engagementRate: number | null;
  acceptanceProbability: number;
  overallScore: number | null;
}

interface RiskMatrixItem {
  riskFactor: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  likelihood: string;
  impactScore: number | null;
}

interface SimulationScoreReport {
  accuracyEstimate: number | null;
  opportunityGapEstimate: number | null;
  learningImpactEstimate: string;
  riskMatrix: RiskMatrixItem[];
}

interface TwinCounterfactualSimulation {
  simulationId: string;
  originalScenario: SimulatedScenario;
  originalPrediction: SimulationPrediction;
  alternativeScenarios: SimulatedScenario[];
  predictions: { [scenarioId: string]: SimulationPrediction };
  bestScenarioId: string;
  opportunityGapPercent: number | null;
  runAt: string;
}

interface TwinStrategyTest {
  testId: string;
  name: string;
  scenarioCount: number;
  bestSelection: string;
  averageCtrBonus: number | null;
  testedAt: string;
  riskTierImpact: string;
}

export default function TwinSimulationDashboard() {
  const [draftTitle, setDraftTitle] = useState('How To Learn AI Development');
  const [draftTopic, setDraftTopic] = useState('AI Development');
  const [draftThumb, setDraftThumb] = useState('Neon Outlines / Cyber Glow');
  const [draftTime, setDraftTime] = useState('19:00 UTC');
  const [draftFormat, setDraftFormat] = useState('Tutorial');
  const [limitN, setLimitN] = useState<number>(50);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Simulation outputs
  const [simulationResult, setSimulationResult] = useState<{
    simulationId: string;
    originalScenario: SimulatedScenario;
    originalPrediction: SimulationPrediction;
    alternativeScenarios: SimulatedScenario[];
    predictions: { [scenarioId: string]: SimulationPrediction };
    bestScenarioId: string;
    opportunityGapPercent: number | null;
    scoreReport: SimulationScoreReport;
    runAt: string;
  } | null>(null);

  const [simHistory, setSimHistory] = useState<TwinCounterfactualSimulation[]>([]);
  const [strategyTests, setStrategyTests] = useState<TwinStrategyTest[]>([]);
  const [speedMs, setSpeedMs] = useState<number | null>(null);

  const loadLogs = async () => {
    try {
      const [histRes, testRes] = await Promise.all([
        fetch('/api/channel-twin/simulation/history'),
        fetch('/api/channel-twin/simulation/tests')
      ]);
      if (histRes.ok) setSimHistory(await histRes.json());
      if (testRes.ok) setStrategyTests(await testRes.json());
    } catch (err) {
      console.warn("Failed loading simulation logs", err);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleRunSimulation = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);
    const t0 = performance.now();

    try {
      const res = await fetch('/api/channel-twin/simulation/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: draftTitle,
          topic: draftTopic,
          thumbnailStyle: draftThumb,
          publishTime: draftTime,
          format: draftFormat,
          permutationLimit: limitN
        })
      });

      if (!res.ok) {
        // 503 INSUFFICIENT_DATA: tampilkan pesan jujur dari server ("Belum ada data ...").
        const errBody = await res.json().catch(() => null);
        throw new Error(errBody?.message || 'Simulation calculation aborted by routing supervisor.');
      }

      const data = await res.json();
      setSimulationResult(data);
      setSpeedMs(Math.round(performance.now() - t0));
      await loadLogs();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failure deploying sandbox worker units.');
    } finally {
      setIsLoading(false);
    }
  };

  const bestScenario = simulationResult?.alternativeScenarios.find(
    s => s.scenarioId === simulationResult.bestScenarioId
  ) || simulationResult?.originalScenario;

  const bestPrediction = simulationResult && bestScenario
    ? simulationResult.predictions[bestScenario.scenarioId] || simulationResult.originalPrediction
    : null;

  return (
    <div className="space-y-6" id="twin-counterfactual-container">
      
      {/* Intro Header */}
      <div className="bg-slate-950 p-4 border border-white/5 rounded-2xl flex items-center justify-between gap-4">
        <div>
          <span className="p-1 px-2 text-[9px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded font-bold uppercase">MODULE 22 PATCH D MASTER</span>
          <h2 className="text-base font-bold font-sans tracking-tight text-white mt-1">Simulated Counterfactual Playground</h2>
          <p className="text-[11px] text-slate-400 font-mono">
            Execute recursive permutations modeling high-volume strategic alternate choices. Calibrates optimal title, format, styling combinations instantly.
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs text-indigo-400 shrink-0">
          <Activity className="w-4 h-4 animate-pulse" />
          <span>Vector Sandbox Engine Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* INPUT PANEL & SETTINGS (5/12 width) */}
        <form onSubmit={handleRunSimulation} className="lg:col-span-5 bg-slate-900 border border-white/10 p-5 rounded-2xl space-y-4">
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <span className="text-xs font-bold font-mono tracking-wide text-white uppercase flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-emerald-400" />
              Simulation Settings
            </span>
            <span className="text-[10px] font-mono text-slate-500">Under 100ms calculation SLA</span>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-300 font-bold uppercase mb-1">Original Candidate Title</label>
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500/30 font-mono"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono text-slate-300 font-bold uppercase mb-1">Target Topic</label>
              <select
                value={draftTopic}
                onChange={(e) => setDraftTopic(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500/30 font-mono"
              >
                <option value="AI Development">AI Development</option>
                <option value="SaaS Databases">SaaS Databases</option>
                <option value="TypeScript Frameworks">TypeScript Frameworks</option>
                <option value="API Orchestration">API Orchestration</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-300 font-bold uppercase mb-1">Publish Hour</label>
              <select
                value={draftTime}
                onChange={(e) => setDraftTime(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500/30 font-mono"
              >
                <option value="19:00 UTC">19:00 UTC (Nocturnal)</option>
                <option value="12:00 UTC">12:00 UTC (Mid-Day)</option>
                <option value="04:00 UTC">04:00 UTC (Early Dawn)</option>
                <option value="15:00 UTC">15:00 UTC (Early evening)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono text-slate-300 font-bold uppercase mb-1">Thumb Visuals</label>
              <select
                value={draftThumb}
                onChange={(e) => setDraftThumb(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500/30 font-mono"
              >
                <option value="Neon Outlines / Cyber Glow">Neon Outlines / Cyber Glow</option>
                <option value="Clean Editorial Sans">Clean Editorial Sans</option>
                <option value="Technical Graph Overlays">Technical Graph Overlays</option>
                <option value="Minimalist Photographic">Minimalist Photographic</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-300 font-bold uppercase mb-1">Target Format</label>
              <select
                value={draftFormat}
                onChange={(e) => setDraftFormat(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500/30 font-mono"
              >
                <option value="Tutorial">Tutorial</option>
                <option value="Case Study">Case Study</option>
                <option value="Listicle">Listicle</option>
                <option value="Opinion Essay / Story">Opinion Essay / Story</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-300 font-bold uppercase mb-1">Permutation Count (N)</label>
            <div className="grid grid-cols-4 gap-2">
              {[10, 25, 50, 100].map((num) => (
                <button
                  type="button"
                  key={num}
                  onClick={() => setLimitN(num)}
                  className={`py-1.5 rounded-lg border text-xs font-mono font-bold transition-all ${
                    limitN === num 
                      ? 'bg-indigo-500 border-indigo-400 text-white shadow-md shadow-indigo-500/10' 
                      : 'bg-slate-950 border-white/5 text-slate-400 hover:border-white/15'
                  }`}
                >
                  {num} Runs
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-indigo-500 hover:bg-indigo-400 disabled:bg-indigo-800 text-slate-950 font-bold font-mono py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/15"
          >
            {isLoading ? (
              <>
                <RotateCw className="w-4 h-4 animate-spin text-slate-950" />
                <span>Simulating combinations...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-slate-950" />
                <span>Execute Counterfactual Trial</span>
              </>
            )}
          </button>

          {errorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[11px] font-mono text-red-300">
              {errorMsg}
            </div>
          )}
        </form>

        {/* RESULTS ANALYSIS COLUMN: GAP METRICS & Rank (7/12 width) */}
        <div className="lg:col-span-7 bg-slate-900 border border-white/10 p-5 rounded-2xl flex flex-col justify-between space-y-6">
          
          <div>
            <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
              <span className="text-xs font-bold font-mono tracking-wide text-white uppercase flex items-center gap-1.5">
                <BarChart4 className="w-4 h-4 text-indigo-400" />
                Comparative Workspace Results
              </span>
              
              {speedMs !== null && (
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">
                  Speed: {speedMs}ms
                </span>
              )}
            </div>

            {simulationResult ? (
              <div className="space-y-6">
                
                {/* DECISION COMPARATOR LAYOUT */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Original */}
                  <div className="bg-slate-950 p-4 border border-white/5 rounded-xl space-y-2">
                    <span className="text-[9px] font-mono uppercase bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-bold">Candidate Baseline Setup</span>
                    <h4 className="text-xs font-mono font-bold text-slate-300 line-clamp-1">{simulationResult.originalScenario.title}</h4>
                    
                    <div className="grid grid-cols-2 gap-2 text-center pt-2">
                      <div className="bg-slate-900 border border-white/5 py-1.5 rounded">
                        <div className="text-base font-mono font-bold text-slate-300">{simulationResult.originalPrediction.ctr != null ? `${simulationResult.originalPrediction.ctr}%` : "—"}</div>
                        <div className="text-[8px] font-mono text-slate-500 uppercase">CTR</div>
                      </div>
                      <div className="bg-slate-900 border border-white/5 py-1.5 rounded">
                        <div className="text-base font-mono font-bold text-slate-300">{simulationResult.originalPrediction.retention != null ? `${simulationResult.originalPrediction.retention}%` : "—"}</div>
                        <div className="text-[8px] font-mono text-slate-500 uppercase">Retention</div>
                      </div>
                    </div>
                  </div>

                  {/* Best Case Counterfactual */}
                  <div className="bg-emerald-500/5 p-4 border border-emerald-500/15 rounded-xl space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-mono uppercase bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-bold">Optimized Scenario Choice</span>
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                    </div>
                    <h4 className="text-xs font-mono font-bold text-white line-clamp-1">{bestScenario?.title}</h4>
                    
                    <div className="grid grid-cols-2 gap-2 text-center pt-2">
                      <div className="bg-emerald-500/10 border border-emerald-500/20 py-1.5 rounded">
                        <div className="text-base font-mono font-bold text-emerald-400">{bestPrediction?.ctr != null ? `${bestPrediction.ctr}%` : "—"}</div>
                        <div className="text-[8px] font-mono text-emerald-400 uppercase">Optimal CTR</div>
                      </div>
                      <div className="bg-emerald-500/10 border border-emerald-500/20 py-1.5 rounded">
                        <div className="text-base font-mono font-bold text-emerald-400">{bestPrediction?.retention != null ? `${bestPrediction.retention}%` : "—"}</div>
                        <div className="text-[8px] font-mono text-emerald-400 uppercase">Optimal Retention</div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* OPPORTUNITY GAP METER */}
                <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-mono font-bold text-slate-300 uppercase">Calculated Strategy Gap</div>
                    <p className="text-[10px] text-slate-400 font-mono">Differential headroom from selecting optimized metadata titles and setups.</p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-4xl font-mono font-bold text-indigo-400">
                      {simulationResult.opportunityGapPercent != null ? `+${simulationResult.opportunityGapPercent}%` : "—"}
                    </div>
                    <span className="text-[9px] font-mono text-indigo-400 font-bold uppercase bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">CTR Opportunity Gap</span>
                  </div>
                </div>

                {/* META METRIC RATINGS */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-2 bg-slate-950 rounded-lg border border-white/5">
                    <div className="text-xs font-mono font-bold text-slate-400 uppercase">Watch Time Focus</div>
                    <div className="text-sm font-mono text-slate-200 mt-1">{bestPrediction?.watchTime != null ? `${bestPrediction.watchTime} min` : "—"}</div>
                  </div>
                  <div className="p-2 bg-slate-950 rounded-lg border border-white/5">
                    <div className="text-xs font-mono font-bold text-slate-400 uppercase">Subscriber Gain</div>
                    <div className="text-sm font-mono text-emerald-400 mt-1">{bestPrediction?.subscriberGain != null ? `+${bestPrediction.subscriberGain} subs` : "—"}</div>
                  </div>
                  <div className="p-2 bg-slate-950 rounded-lg border border-white/5">
                    <div className="text-xs font-mono font-bold text-slate-400 uppercase">Fidelity Accuracy</div>
                    <div className="text-sm font-mono text-indigo-400 mt-1">{simulationResult.scoreReport.accuracyEstimate != null ? `${simulationResult.scoreReport.accuracyEstimate}%` : "—"}</div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="text-center py-20 text-xs font-mono text-slate-500 italic">
                Set baseline draft credentials on the left panel and click 'Execute' to compile tactical simulations.
              </div>
            )}

          </div>

          <div className="text-[9px] font-mono text-slate-500 border-t border-white/5 pt-3 leading-normal">
            * Simulated decisions feed immediately into: brain patterns, meta patterns, and central twin tracking tables.
          </div>

        </div>

      </div>

      {/* LOWER SECTION: RANKINGS & RISK MATRIX */}
      {simulationResult && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          
          {/* PERMUTATION RANKINGS TABLE */}
          <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl">
            <h3 className="text-xs font-bold font-mono text-white tracking-widest uppercase mb-3 flex items-center gap-1">
              <Clock className="w-4 h-4 text-indigo-400" />
              Strategic Simulation Rankings (Top 6)
            </h3>
            
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {simulationResult.alternativeScenarios.slice(0, 6).map((scenario, index) => {
                const pred = simulationResult.predictions[scenario.scenarioId] || simulationResult.originalPrediction;
                const isWinner = index === 0;

                return (
                  <div 
                    key={scenario.scenarioId} 
                    className={`p-3 rounded-xl flex items-center justify-between gap-4 border ${
                      isWinner 
                        ? 'bg-emerald-500/10 border-emerald-500/20' 
                        : 'bg-slate-950/40 border-white/5'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border ${
                          isWinner ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-white/5'
                        }`}>
                          Rank #{index + 1}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 font-bold">{scenario.sourceType} Variation</span>
                      </div>
                      <h4 className="text-xs font-mono font-bold text-slate-100 line-clamp-1">{scenario.title}</h4>
                      <p className="text-[9px] text-slate-500 font-mono uppercase">Format: {scenario.format} • Setup: {scenario.publishTime} / {scenario.thumbnailStyle}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono font-bold text-emerald-400">{pred.ctr != null ? `${pred.ctr}% CTR` : "—"}</div>
                      <div className="text-[9px] font-mono text-slate-400 mt-0.5">Ret: {pred.retention != null ? `${pred.retention}%` : "—"} • Score: {pred.overallScore != null ? pred.overallScore : "—"}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RISK MATRIX */}
          <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl">
            <h3 className="text-xs font-bold font-mono text-white tracking-widest uppercase mb-3 flex items-center gap-1">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Scenario Production Risk Matrix
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-[10px] text-slate-400">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 uppercase">
                    <th className="py-2.5">Risk Factor</th>
                    <th className="py-2.5">Severity</th>
                    <th className="py-2.5">Likelihood</th>
                    <th className="py-2.5 text-right">Impact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {simulationResult.scoreReport.riskMatrix.map((r, i) => (
                    <tr key={i} className="hover:bg-white/5">
                      <td className="py-3 pr-2 font-bold text-slate-300">{r.riskFactor}</td>
                      <td className="py-3">
                        <span className={`px-1.5 py-0.2 rounded font-bold text-[8px] border uppercase ${
                          r.severity === 'HIGH' 
                            ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                            : r.severity === 'MEDIUM'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        }`}>
                          {r.severity}
                        </span>
                      </td>
                      <td className="py-3">{r.likelihood}</td>
                      <td className="py-3 text-right font-bold text-slate-200">{r.impactScore != null ? `${r.impactScore} pt` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-[9px] leading-relaxed text-amber-300/80">
                Severity classifications evaluate relative viewer friction. Lower severity denotes standard structural compatibility with typical creator DNA configurations.
              </p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
