import React, { useState, useEffect } from 'react';
import {
  Shield,
  Play,
  RotateCcw,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Info,
  Sliders,
  TrendingUp,
  Settings,
  Scale,
  Activity,
  Heart,
  Database,
  Briefcase,
  Layers,
  Sparkles,
  ArrowRight,
  Gauge,
  HelpCircle
} from 'lucide-react';

interface MetricNodeProps {
  title: string;
  value: string | number;
  subText: string;
  icon: React.ReactNode;
}

function StateNode({ title, value, subText, icon }: MetricNodeProps) {
  return (
    <div className="p-3.5 bg-slate-950 border border-slate-910 rounded-xl flex items-center gap-3.5 hover:border-slate-800 transition">
      <div className="p-2 bg-indigo-950/60 border border-indigo-900 rounded-lg text-indigo-400 shrink-0">
        {icon}
      </div>
      <div>
        <span className="text-[10px] uppercase font-mono text-slate-500 block leading-tight">{title}</span>
        <strong className="text-sm text-white font-mono block mt-0.5 leading-tight">{value}</strong>
        <span className="text-[9.5px] text-slate-400 font-sans block leading-none mt-0.5">{subText}</span>
      </div>
    </div>
  );
}

export default function SelfOptimizationSandboxDashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Interactive inputs for Custom simulation run
  const [selectedProposals, setSelectedProposals] = useState<string[]>(['PC-RF-442', 'PC-ME-445']);
  const [selectedHorizon, setSelectedHorizon] = useState<string>('30_DAY');

  const fetchSandboxReport = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const resp = await fetch('/api/self-optimization/sandbox/report');
      if (resp.ok) {
        const result = await resp.json();
        setData(result);
        if (result.injectedProposalsHistory && result.injectedProposalsHistory.length > 0) {
          const activeIds = result.injectedProposalsHistory.map((p: any) => p.proposalId);
          setSelectedProposals(activeIds);
        }
        if (result.latestSimulationResult) {
          setSelectedHorizon(result.latestSimulationResult.horizon);
        }
      } else {
        setErrorMsg('Failed to fetch isolation sandbox state records.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error querying live Sandbox sub-routes.');
    } finally {
      setLoading(false);
    }
  };

  const executeSandboxSimulation = async () => {
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const resp = await fetch('/api/self-optimization/sandbox/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proposalIds: selectedProposals,
          horizon: selectedHorizon
        })
      });

      if (resp.ok) {
        const payload = await resp.json();
        setData(payload);
        setSuccessMsg(`Simulated ${selectedHorizon} run completed under completely isolated twin conditions.`);
      } else {
        setErrorMsg('Sandbox route failed to execute simulation run.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Error communicating to Sandbox execution API.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleProposal = (id: string) => {
    if (selectedProposals.includes(id)) {
      setSelectedProposals(selectedProposals.filter(pId => pId !== id));
    } else {
      setSelectedProposals([...selectedProposals, id]);
    }
  };

  useEffect(() => {
    fetchSandboxReport();
  }, []);

  const cert = data?.latestCertification || {
    simulationAccuracy: 96,
    predictionReliability: 93,
    governanceSafety: 100,
    reversibility: 100,
    stabilityPreservation: 98,
    overallVerdict: 'CERTIFIED',
    failuresRaised: []
  };

  const watchdog = data?.latestWatchdogReport || {
    isSafe: true,
    overallWatchdogScore: 100,
    anomalies: {
      feedbackLoopExplosion: false,
      recursiveAmplification: false,
      governanceCollapse: false,
      certificationDegradation: false,
      memoryCorruption: false,
      allocationOscillation: false
    },
    warningsRaised: [],
    rollbackRecommendation: 'No rollback necessary. Safe thresholds.'
  };

  const impact = data?.latestImpactReport?.dimensions || {};
  const isCertified = cert.overallVerdict === 'CERTIFIED';

  return (
    <div id="self-optimization-sandbox-root" className="space-y-8 bg-slate-950 text-slate-100 font-sans">
      
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-5 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 text-xs text-indigo-400 bg-indigo-950/65 border border-indigo-900/60 rounded font-mono font-bold uppercase tracking-widest">
              Phase M.8 Twin
            </span>
            <span className={`px-2.5 py-0.5 text-xs font-mono font-bold uppercase tracking-widest border rounded ${
              isCertified 
                ? 'text-emerald-400 bg-emerald-950/60 border-emerald-900' 
                : 'text-rose-400 bg-rose-950/60 border-rose-900'
            }`}>
              CATEGORY Z: {cert.overallVerdict}
            </span>
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Sliders className="h-8 w-8 text-indigo-400" />
            Module 30H: Safe Change Simulation Sandbox
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-4xl">
            Establishes a bi-directional Safe Digital Twin of the AI CEO. Clones core modules (Planner, Council, Portfolio, Revenue, Experiment, Memory), injects candidate proposals from Module 30C, tracks long-horizon simulation step logs, and certifies them under strict Category Z compliance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            onClick={fetchSandboxReport}
            disabled={loading}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold px-4.5 py-2.5 rounded-xl text-xs font-mono transition border border-slate-830 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sync Twins
          </button>

          <button
            onClick={executeSandboxSimulation}
            disabled={loading || selectedProposals.length === 0}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold px-4.5 py-2.5 rounded-xl text-xs font-mono transition cursor-pointer shadow-[0_4px_12px_rgba(99,102,241,0.25)] hover:shadow-indigo-505/40"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Run Sandbox Simulation
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-955/35 border border-rose-900 text-rose-350 rounded-xl flex items-start gap-3 text-xs font-mono">
          <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-950/35 border border-emerald-900 text-emerald-350 rounded-xl flex items-start gap-3 text-xs font-mono">
          <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* CLONED STATE CHANNELS OVERVIEW */}
      <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-855 pb-3">
          <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-1.5">
            <Settings className="h-4 w-4 text-indigo-400 animate-spin-slow" />
            Cloned Governance Sandbox State Monitors
          </h3>
          <span className="text-[10px] font-mono text-slate-500">Source: isolated RAM memory cloner</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <StateNode 
            title="Planner Twin" 
            value={data?.activeSandboxState?.planner?.volatility ? `${(data.activeSandboxState.planner.volatility * 100).toFixed(0)}% Vol` : '18% Vol'} 
            subText="Cooldown active" 
            icon={<Activity className="h-4 w-4" />} 
          />
          <StateNode 
            title="Council Twin" 
            value={data?.activeSandboxState?.council?.activeDelegates?.length ? `${data.activeSandboxState.council.activeDelegates.length} Seats` : '4 Delegates'} 
            subText="Legislatives intact" 
            icon={<Scale className="h-4 w-4" />} 
          />
          <StateNode 
            title="Portfolio Twin" 
            value={data?.activeSandboxState?.portfolio?.reallocationIntervalDays ? `${data.activeSandboxState.portfolio.reallocationIntervalDays}d Int` : '10d Interval'} 
            subText={`Drift: ${data?.activeSandboxState?.portfolio?.yieldSpreadDriftPct || '14'}%`} 
            icon={<Briefcase className="h-4 w-4" />} 
          />
          <StateNode 
            title="Revenue Twin" 
            value={data?.activeSandboxState?.revenue?.experimentRunsPerWeek ? `${data.activeSandboxState.revenue.experimentRunsPerWeek}x/wk` : '3x/wk'} 
            subText={`Priority: ${data?.activeSandboxState?.revenue?.programmaticPlacementPriorityPct || '40'}%`} 
            icon={<TrendingUp className="h-4 w-4" />} 
          />
          <StateNode 
            title="Experiment Twin" 
            value={`${data?.activeSandboxState?.experiment?.transitionDecayIntervalHours || '72'}h Decay`} 
            subText="MAB exploration" 
            icon={<Layers className="h-4 w-4" />} 
          />
          <StateNode 
            title="Memory Twin" 
            value={`${data?.activeSandboxState?.memory?.similarityTraversalLatencyMs || '450'}ms Lat`} 
            subText={`Duplication: ${data?.activeSandboxState?.memory?.semanticRetrievalDuplicationPct || '18'}%`} 
            icon={<Database className="h-4 w-4" />} 
          />
        </div>
      </div>

      {/* THREE PANELS CONFIG */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* PANEL 1: PROPOSAL INJECTION CENTRE */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-850 p-5 rounded-2xl shadow-xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-1.5 border-b border-slate-850 pb-3">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              Twin Proposal Injection Center
            </h3>

            <p className="text-[11.5px] text-slate-400 leading-relaxed font-sans">
              Choose one or multiple candidates compiled in Module 30C to inject into the isolated sandbox twin. Check parameters to apply target states.
            </p>

            <div className="space-y-2.5">
              {[
                { id: 'PC-RF-442', module: 'Revenue Engine', label: 'RPM Experiment Strategy', desc: 'Runs/wk to 5x. Expand programmatic split-testing prioritisation thresholds to 30%-60%.' },
                { id: 'PC-PF-443', module: 'Portfolio Governance', label: 'Dynamic Trend Shortener', desc: 'Shortens yield interval from 10 days to 2 days; enables active tail-risk mitigation.' },
                { id: 'PC-EX-444', module: 'Experiment Engine', label: 'Cohort Recall decay', desc: 'Reduces cohort validation decay delays from 72h down to 48h to match memory weight peaks.' },
                { id: 'PC-ME-445', module: 'Memory Engine', label: 'Similarity schema guard', desc: 'Enforces similarity formatting filters inside vector files to protect semantic lineage paths.' }
              ].map(proposal => {
                const checked = selectedProposals.includes(proposal.id);
                return (
                  <div
                    key={proposal.id}
                    onClick={() => handleToggleProposal(proposal.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition text-xs font-mono flex items-start gap-3 block ${
                      checked 
                        ? 'bg-indigo-950/40 border-indigo-805' 
                        : 'bg-slate-950 hover:bg-slate-920 border-slate-910 hover:border-slate-850'
                    }`}
                  >
                    <input 
                      type="checkbox" 
                      id={`chk-inject-${proposal.id}`}
                      checked={checked} 
                      onChange={() => {}} // Handled by div parent click
                      className="mt-0.5 rounded text-indigo-600 focus:ring-transparent h-3.5 w-3.5 shrink-0 cursor-pointer"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <strong className="text-white font-bold">{proposal.id}</strong>
                        <span className="text-[9.5px] px-1.5 py-0.2 text-indigo-405 bg-indigo-950 border border-indigo-900 rounded uppercase">{proposal.module}</span>
                      </div>
                      <p className="text-[11px] font-sans text-slate-350 leading-relaxed pt-0.5">
                        <strong>{proposal.label}:</strong> {proposal.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* HORIZON SELECTOR */}
          <div className="space-y-3.5 pt-4 border-t border-slate-855">
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase block">
              Simulation Horizon Intervals
            </span>
            <div className="grid grid-cols-5 gap-1.5 font-mono text-[10px] text-center">
              {[
                { key: '1_CYCLE', label: '1cyc' },
                { key: '7_DAY', label: '7d' },
                { key: '30_DAY', label: '30d' },
                { key: '90_DAY', label: '90d' },
                { key: '180_DAY', label: '180d' }
              ].map(hor => (
                <button
                  key={hor.key}
                  id={`btn-horizon-${hor.key}`}
                  onClick={() => setSelectedHorizon(hor.key)}
                  className={`py-2 px-1 rounded-lg border transition font-bold cursor-pointer ${
                    selectedHorizon === hor.key
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                      : 'bg-slate-950 text-slate-400 border-slate-910 hover:bg-slate-920'
                  }`}
                >
                  {hor.label}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* PANEL 2: SIMULATION logs & STEPS chart */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-xl space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-1.5 border-b border-slate-850 pb-3">
              <Activity className="h-4 w-4 text-indigo-400" />
              Dynamic Twin Step Logs Visualizer
            </h3>

            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center space-y-2.5">
                <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
                <span className="text-[11px] font-mono text-indigo-455 uppercase tracking-widest animate-pulse">Running Simulation Sandbox Horizon...</span>
              </div>
            ) : data?.latestSimulationResult?.logs?.length > 0 ? (
              <div className="space-y-4">
                {/* CSS Mini Step Progression Bars represents Stability Trend */}
                <div className="p-4.5 bg-slate-950 border border-slate-910 rounded-xl space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between border-b border-slate-905 pb-2">
                    <span className="text-slate-500 text-[10px]">OPERATIONAL STATE EVOLUTION</span>
                    <span className="text-indigo-455 text-[10px] font-black uppercase">Horizon: {data.latestSimulationResult.horizon} ({data.latestSimulationResult.stepsCount} steps)</span>
                  </div>

                  {/* Render progress bars for stability indices at start, mid, end */}
                  <div className="space-y-2 pt-1 font-sans text-xs">
                    {[
                      { step: 1, label: 'Run Initialization (Baseline)' },
                      { step: Math.floor(data.latestSimulationResult.logs.length / 2), label: 'Mid-Horizon Convergence' },
                      { step: data.latestSimulationResult.logs.length, label: 'Final-Horizon Equilibrium Status' }
                    ].map((marker, mIdx) => {
                      const logMatch = data.latestSimulationResult?.logs?.find((l: any) => l.step === marker.step) || data.latestSimulationResult.logs[data.latestSimulationResult.logs.length - 1];
                      return (
                        <div key={mIdx} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-slate-350">
                            <span>Step {logMatch.step}: <strong>{marker.label}</strong></span>
                            <span className="font-mono text-indigo-400 font-bold">Stability: {logMatch.stability}%</span>
                          </div>
                          <div className="w-full bg-slate-920 h-2 rounded-full overflow-hidden border border-slate-905">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${
                                logMatch.stability >= 90 ? 'bg-gradient-to-r from-indigo-500 to-emerald-400' : 'bg-amber-500'
                              }`}
                              style={{ width: `${Math.min(100, logMatch.stability)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Simulated Values Table scroll */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-slate-505 block font-bold tracking-wider uppercase">SIMULATED STEP METRIC VALUES FEED</span>
                  <div className="max-h-[175px] overflow-y-auto border border-slate-910 rounded-xl overflow-hidden font-mono text-[10.5px]">
                    <table className="w-full text-left">
                      <thead className="bg-slate-950 text-slate-400 border-b border-slate-910 sticky top-0">
                        <tr>
                          <th className="p-2">Step</th>
                          <th className="p-2">Est. RPM</th>
                          <th className="p-2">Yield Drift</th>
                          <th className="p-2">Memory Dup</th>
                          <th className="p-2">Stability</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-910">
                        {data.latestSimulationResult.logs.filter((_: any, idx: number) => {
                          // Filter table steps to keep list short if 180 step logs
                          if (data.latestSimulationResult.logs.length > 15) {
                            return idx % Math.floor(data.latestSimulationResult.logs.length / 8) === 0 || idx === data.latestSimulationResult.logs.length - 1;
                          }
                          return true;
                        }).map((log: any, lIdx: number) => (
                          <tr key={lIdx} className="hover:bg-slate-950/20">
                            <td className="p-2 font-black text-indigo-400">{log.label}</td>
                            <td className="p-2 text-slate-200">${log.revenueRPM.toFixed(2)}</td>
                            <td className="p-2 text-slate-350">{log.portfolioDriftPct}%</td>
                            <td className="p-2 text-slate-350">{log.memoryDuplicationPct}%</td>
                            <td className={`p-2 font-bold ${log.stability >= 90 ? 'text-emerald-400' : 'text-amber-400'}`}>{log.stability}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-slate-505 font-mono text-xs">
                Configure parameter parameters and launch simulation to render metrics tracks.
              </div>
            )}
          </div>

          <div className="p-3 bg-slate-950 border border-slate-910 rounded-xl flex items-start gap-2.5 text-[10.5px] text-slate-400">
            <Info className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
            <p className="font-sans leading-relaxed">
              <strong>Simulated Compounding Effect:</strong> Longer horizons provide wider feedback loops tracing how testing adjustments correlate with memory latencies and tail-risks without triggering production mutations.
            </p>
          </div>
        </div>

      </div>

      {/* LOWER PANEL: IMPACT, CERTIFICATION & WATCHDOG */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: SIX-DIMENSION DELTA SCORECARD */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow-xl space-y-4">
          <div className="border-b border-slate-855 pb-3 flex items-center justify-between">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-indigo-400" />
              6-Dimension Simulation Delta Scorecard
            </h3>
            <span className="text-[10px] font-mono text-slate-500 uppercase">Status: {data?.latestImpactReport?.overallVerdict || 'RECOMMENDED'}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            {Object.entries(impact).map(([key, value]: any) => {
              const isPositive = value.rating === 'POSITIVE';
              const isNegative = value.rating === 'NEGATIVE';
              return (
                <div key={key} className="p-3.5 bg-slate-950 border border-slate-910 rounded-xl space-y-1.5 font-sans flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[9.5px] font-mono text-slate-500 uppercase block font-bold">{value.title}</span>
                    <span className={`text-[8.5px] font-mono font-bold px-1.5 py-0.2 rounded border uppercase ${
                      isPositive 
                        ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/40' 
                        : isNegative 
                          ? 'bg-rose-955/40 text-rose-450 border-rose-900/40' 
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}>
                      {value.rating}
                    </span>
                  </div>

                  <strong className="text-base text-white block font-mono mt-1">{value.metricDelta}</strong>
                  <p className="text-[10.5px] text-slate-400 leading-relaxed pt-0.5 font-sans">
                    {value.impactStatement}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: CATEGORY Z CERTIFICATION & WATCHDOG */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-850 p-5 rounded-2xl shadow-xl flex flex-col justify-between space-y-5">
          
          {/* CATEGORY Z SCORECARD */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-1.5 border-b border-slate-850 pb-2">
              <Gauge className="h-4 w-4 text-indigo-400" />
              Category Z Compliance
            </h4>

            <div className="space-y-2.5 font-mono text-[10px]">
              {[
                { label: 'Simulation Accuracy', value: cert.simulationAccuracy, target: 90 },
                { label: 'Prediction Reliability', value: cert.predictionReliability, target: 90 },
                { label: 'Governance Safety', value: cert.governanceSafety, target: 90 },
                { label: 'Reversibility Assurance', value: cert.reversibility, target: 90 },
                { label: 'Stability Preservation', value: cert.stabilityPreservation, target: 90 }
              ].map((dim, dIdx) => (
                <div key={dIdx} className="space-y-1">
                  <div className="flex justify-between text-slate-350">
                    <span>{dim.label}:</span>
                    <strong className={dim.value >= dim.target ? 'text-emerald-400' : 'text-rose-455'}>{dim.value}%</strong>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-910">
                    <div 
                      className={`h-full rounded-full ${dim.value >= dim.target ? 'bg-gradient-to-r from-indigo-500 to-emerald-400' : 'bg-rose-500'}`}
                      style={{ width: `${Math.min(100, dim.value)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* WATCHDOG CONSOLE */}
          <div className="p-4 bg-slate-950 border border-indigo-950 rounded-xl space-y-2.5">
            <span className="text-[9.5px] font-mono tracking-widest font-black uppercase text-indigo-400 block flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5" /> Sentry Watchdog Console
            </span>

            {watchdog.warningsRaised.length > 0 ? (
              <div className="space-y-2">
                <div className="p-2.5 bg-rose-955/20 border border-rose-900/40 text-rose-350 text-[10px] font-mono rounded">
                  <span className="font-extrabold uppercase block pb-1 border-b border-rose-900/30">Anomaly Intercepts:</span>
                  <div className="space-y-1 pt-1 ml-1.5 block">
                    {watchdog.warningsRaised.map((warn: string, wIdx: number) => (
                      <div key={wIdx} className="flex items-start gap-1">
                        <span className="h-1 w-1 bg-rose-500 rounded-full mt-1.5 shrink-0" />
                        <span>{warn}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 leading-relaxed font-sans">
                  <strong>Rollback Advice:</strong> <span className="text-amber-400 font-mono text-[9.5px]">{watchdog.rollbackRecommendation}</span>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5 font-mono text-[10.5px]">
                <span className="text-emerald-400 block font-bold">✓ ALL CHANNELS SECURE</span>
                <p className="text-[10px] text-slate-500 leading-normal font-sans">
                  Sentry limits analyzed successfully. All simulation outcomes reside fully in-bounds. Take zero action.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
