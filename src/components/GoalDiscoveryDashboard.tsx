/**
 * @file GoalDiscoveryDashboard.tsx
 * @description Highly polished single-view strategic cockpit for Autonomous Goal Discovery (C7.7).
 */

import React, { useState, useEffect } from "react";
import { 
  Compass, 
  TrendingUp, 
  AlertTriangle, 
  RefreshCw, 
  Play, 
  Check, 
  HelpCircle, 
  BarChart4, 
  Clock, 
  Layers, 
  Sparkles,
  Zap
} from "lucide-react";

interface OpportunityNode {
  id: string;
  title: string;
  description: string;
  score: number;
  confidence: number;
  impact: string;
  urgency: string;
  detectedAt: string;
}

interface ThreatNode {
  id: string;
  title: string;
  description: string;
  score: number;
  confidence: number;
  impact: string;
  urgency: string;
  detectedAt: string;
}

interface CandidateGoal {
  id: string;
  name: string;
  description: string;
  ownerAgentId: string;
  deadline: string;
  estimatedRoi: number;
  confidence: number;
  priority: string;
  status: string;
  createdAt: string;
}

interface ScenarioNode {
  id: string;
  name: string;
  projectedRevenueUsd: number;
  projectedViews: number;
  projectedSubscribers: number;
  projectedCostUsd: number;
  projectedRoi: number;
}

interface SimulationReport {
  id: string;
  goalName: string;
  probabilityOfSuccess: number;
  expectedCostUsd: number;
  expectedRevenueUsd: number;
  riskFactor: number;
  confidence: number;
  status: string;
  simulatedAt: string;
}

interface StrategyOption {
  id: string;
  strategyName: string;
  expectedRoi: number;
  expectedViews: number;
  rank: number;
  description: string;
}

interface FutureForecast {
  periodDays: number;
  predictedGrowthPercent: number;
  predictedRevenueUsd: number;
  predictedSubscribers: number;
  predictedBusinessHealthScore: number;
}

export default function GoalDiscoveryDashboard() {
  // State
  const [opportunities, setOpportunities] = useState<OpportunityNode[]>([]);
  const [threats, setThreats] = useState<ThreatNode[]>([]);
  const [candidates, setCandidates] = useState<CandidateGoal[]>([]);
  const [scenarios, setScenarios] = useState<ScenarioNode[]>([]);
  const [simulations, setSimulations] = useState<SimulationReport[]>([]);
  const [strategies, setStrategies] = useState<StrategyOption[]>([]);
  const [forecasts, setForecasts] = useState<FutureForecast[]>([]);
  const [systemHealth, setSystemHealth] = useState({ overallSystemHealthScore: 95, isEngineActive: true });
  
  // Controls
  const [isScanning, setIsScanning] = useState(false);
  const [simName, setSimName] = useState("Target Competitor SEO keywords with High-Intensity Shorts");
  const [simRoi, setSimRoi] = useState("6.5");
  const [simResult, setSimResult] = useState<SimulationReport | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  
  // Custom Strategy Comparison
  const [strategyInput, setStrategyInput] = useState("Expand YouTube Shorts, Publish 25min Deep Tutorials, Translate tracks to Spanish");
  const [isComparing, setIsComparing] = useState(false);

  // Load Data
  const loadData = async () => {
    try {
      const resHealth = await fetch("/api/goals/health");
      const dataHealth = await resHealth.json();
      if (dataHealth.health) {
        setSystemHealth(dataHealth.health);
      }

      const resOpps = await fetch("/api/goals/opportunities");
      setOpportunities(await resOpps.json());

      const resThreats = await fetch("/api/goals/threats");
      setThreats(await resThreats.json());

      const resCands = await fetch("/api/goals/candidates");
      setCandidates(await resCands.json());

      const resScenarios = await fetch("/api/goals/scenarios");
      setScenarios(await resScenarios.json());

      const resSims = await fetch("/api/goals/simulations");
      setSimulations(await resSims.json());

      const resStrats = await fetch("/api/goals/strategies");
      setStrategies(await resStrats.json());

      const resForecasts = await fetch("/api/goals/forecasts");
      setForecasts(await resForecasts.json());
    } catch (e) {
      console.error("Failed to load goal discovery dashboard data", e);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 6000);
    return () => clearInterval(interval);
  }, []);

  // Action: Trigger Active Scan
  const triggerScan = async () => {
    setIsScanning(true);
    try {
      const res = await fetch("/api/goals/discover", { method: "POST" });
      await res.json();
      await loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setIsScanning(false);
    }
  };

  // Action: Approve & Dispatch Goal to Planning Engine
  const approveGoal = async (id: string) => {
    try {
      const res = await fetch(`/api/goals/candidates/${id}/approve`, { method: "POST" });
      await res.json();
      await loadData();
    } catch (e) {
      console.error(e);
    }
  };

  // Action: Run Strategic Simulation
  const handleSimulation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simName.trim()) return;
    setIsSimulating(true);
    try {
      const res = await fetch("/api/goals/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: simName, estimatedRoi: simRoi })
      });
      const data = await res.json();
      setSimResult(data);
      await loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSimulating(false);
    }
  };

  // Action: Decision Simulator Compare Strategies
  const handleStrategyComparison = async () => {
    setIsComparing(true);
    try {
      const strategyArray = strategyInput.split(",").map(s => s.trim()).filter(Boolean);
      const res = await fetch("/api/goals/compare-strategies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ strategies: strategyArray })
      });
      const data = await res.json();
      setStrategies(data);
      await loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsComparing(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 bg-slate-50 min-h-screen text-slate-800 font-sans" id="goal-discovery-dashboard">
      
      {/* Upper Status Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5" id="dashboard-header-container">
        <div>
          <span className="text-xs uppercase font-semibold text-sky-600 tracking-wider">C7.7 Tactical Intelligence Layer</span>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">Autonomous Goal Discovery & Strategic Simulation</h1>
          <p className="text-sm text-slate-500 mt-1">
            Continuous background scanners observe business indicators, competitive abandonment, and seasonal variations to propose verified goals.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-full border border-emerald-100 text-xs font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Active Core Engine (Score: {systemHealth.overallSystemHealthScore}/100)
          </div>
          <button 
            onClick={triggerScan}
            disabled={isScanning}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm transition disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isScanning ? 'animate-spin' : ''}`} />
            {isScanning ? "Scanning..." : "Force Discovery Tick"}
          </button>
        </div>
      </div>

      {/* Primary Discovery Matrices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" id="discovery-matrices-grid">
        
        {/* Opportunity Matrix */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6" id="opportunity-matrix-panel">
          <div className="flex items-center gap-2 mb-4">
            <Compass className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Opportunity Discovery Matrix</h2>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Scans competitor abandonment and high-momentum keyword trends to flag growth avenues.
          </p>
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {opportunities.map((opp) => (
              <div key={opp.id} className="p-4 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">{opp.title}</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-indigo-100 text-indigo-800">
                    Gap Score: {opp.score}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{opp.description}</p>
                <div className="flex gap-4 text-[11px] text-slate-400">
                  <span>Impact: <strong className="text-slate-700">{opp.impact}</strong></span>
                  <span>Urgency: <strong className="text-slate-700">{opp.urgency}</strong></span>
                  <span>Confidence: <strong className="text-indigo-600">{opp.confidence}%</strong></span>
                </div>
              </div>
            ))}
            {opportunities.length === 0 && (
              <p className="text-xs text-slate-400 italic py-4">No opportunities discovered yet.</p>
            )}
          </div>
        </div>

        {/* Threat & Risk Mitigation Matrix */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6" id="threat-matrix-panel">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-bold text-slate-900">Threat & Risk Mitigation Matrix</h2>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Monitors declining view curves, seasonal RPM decay patterns, and audience churn risks to trigger corrections.
          </p>
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {threats.map((threat) => (
              <div key={threat.id} className="p-4 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">{threat.title}</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-800">
                    Risk Score: {threat.score}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{threat.description}</p>
                <div className="flex gap-4 text-[11px] text-slate-400">
                  <span>Impact: <strong className="text-slate-700">{threat.impact}</strong></span>
                  <span>Urgency: <strong className="text-slate-700">{threat.urgency}</strong></span>
                  <span>Confidence: <strong className="text-amber-600">{threat.confidence}%</strong></span>
                </div>
              </div>
            ))}
            {threats.length === 0 && (
              <p className="text-xs text-slate-400 italic py-4">No critical threats registered.</p>
            )}
          </div>
        </div>
      </div>

      {/* Autonomous Goal Discovery Pipeline */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6" id="goal-pipeline-panel">
        <div className="flex items-center gap-2 mb-4">
          <Layers className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">Autonomous Goal Pipeline</h2>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Automatically generated from scans. Approve to dispatch a structured root goal straight into the hierarchical planning engine.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="candidates-grid">
          {candidates.map((cand) => (
            <div key={cand.id} className="p-5 rounded-lg border border-slate-200 bg-white shadow-xs hover:border-indigo-300 transition space-y-4">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-900">{cand.name}</h3>
                  <span className="text-[10px] text-slate-400 block font-mono">ID: {cand.id}</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  cand.priority === "EMERGENCY" ? "bg-rose-100 text-rose-800" :
                  cand.priority === "HIGH" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"
                }`}>
                  {cand.priority}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed min-h-[48px]">{cand.description}</p>
              
              <div className="grid grid-cols-3 gap-2 border-t border-b border-slate-100 py-3 text-center">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Est. ROI</span>
                  <strong className="text-xs text-emerald-600 font-bold">{cand.estimatedRoi}x</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Confidence</span>
                  <strong className="text-xs text-indigo-600 font-bold">{cand.confidence}%</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Deadline</span>
                  <strong className="text-xs text-slate-700 font-medium">
                    {new Date(cand.deadline).toLocaleDateString(undefined, {month: "short", day: "numeric"})}
                  </strong>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium text-slate-400">Owner: {cand.ownerAgentId}</span>
                {cand.status === "APPROVED" ? (
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                    <Check className="h-3.5 w-3.5" /> Dispatched
                  </span>
                ) : (
                  <button 
                    onClick={() => approveGoal(cand.id)}
                    className="flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2.5 py-1.5 rounded text-xs font-semibold transition"
                  >
                    <Play className="h-3 w-3" /> Approve & Dispatch
                  </button>
                )}
              </div>
            </div>
          ))}
          {candidates.length === 0 && (
            <div className="col-span-full py-8 text-center text-xs text-slate-400 italic">No candidates generated yet. Run discovery scan to populate.</div>
          )}
        </div>
      </div>

      {/* Strategic Feasibility Simulation & Decision Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" id="simulation-arena-section">
        
        {/* Strategic Feasibility Simulator */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6" id="feasibility-simulator-panel">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Strategic Feasibility Simulator</h2>
          </div>
          <p className="text-xs text-slate-500 mb-5">
            Test a strategic goal or concept before active planning and deployment to forecast its success parameters.
          </p>
          <form onSubmit={handleSimulation} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block">Proposed Goal / Tactic Title</label>
              <input 
                type="text" 
                value={simName}
                onChange={(e) => setSimName(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50"
                placeholder="e.g. Expand translation track with Japanese audio dubbing"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block">Estimated Goal ROI Multiplier</label>
              <input 
                type="number" 
                step="0.1" 
                value={simRoi}
                onChange={(e) => setSimRoi(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50"
                placeholder="e.g. 5.5"
              />
            </div>
            <button 
              type="submit" 
              disabled={isSimulating}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2.5 rounded-lg shadow-xs transition"
            >
              <Play className="h-3 w-3" />
              {isSimulating ? "Calculating Feasibility..." : "Run Feasibility Simulation"}
            </button>
          </form>

          {/* Simulation Output report */}
          {simResult && (
            <div className="mt-5 p-4 rounded-lg border border-indigo-100 bg-indigo-50/30 space-y-3" id="simulation-report-output">
              <h3 className="text-xs uppercase font-bold text-indigo-700 tracking-wider">Feasibility Projection Report</h3>
              <div className="text-sm font-semibold text-slate-900">{simResult.goalName}</div>
              
              <div className="grid grid-cols-2 gap-4 text-xs pt-1">
                <div>
                  <span className="text-slate-400 block text-[10px]">SUCCESS PROBABILITY</span>
                  <span className="font-bold text-indigo-700 text-lg">{(simResult.probabilityOfSuccess * 100).toFixed(0)}%</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">RISK FACTOR</span>
                  <span className="font-bold text-rose-600 text-lg">{simResult.riskFactor}/100</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">EXPECTED OUTLAY COST</span>
                  <span className="font-semibold text-slate-700">${simResult.expectedCostUsd}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">PROJECTED RETURN YIELD</span>
                  <span className="font-semibold text-emerald-600">${simResult.expectedRevenueUsd}</span>
                </div>
              </div>
              <div className="text-[10px] text-slate-400 flex items-center gap-1 pt-1">
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold font-mono">
                  {simResult.status}
                </span>
                <span>Calculated with {simResult.confidence}% system confidence.</span>
              </div>
            </div>
          )}
        </div>

        {/* Tactical Decision Simulator Arena */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6" id="decision-arena-panel">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Decision Simulator Arena</h2>
          </div>
          <p className="text-xs text-slate-500 mb-5">
            Compare several competitive strategies head-to-head. The simulation automatically predicts payoffs and ranks the optimal operational paths.
          </p>
          
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block">Strategies to Compare (Comma Separated)</label>
              <textarea 
                rows={2}
                value={strategyInput}
                onChange={(e) => setStrategyInput(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-50"
                placeholder="Input strategies..."
              />
            </div>
            <button 
              onClick={handleStrategyComparison}
              disabled={isComparing}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2.5 rounded-lg shadow-xs transition"
            >
              <BarChart4 className="h-3 w-3" />
              {isComparing ? "Running Comparison Tournament..." : "Compare & Rank Strategies"}
            </button>

            {/* Strategy Rankings list */}
            <div className="space-y-3 pt-2" id="strategy-rankings-list">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tournament Payoff Rankings</span>
              {strategies.map((strat) => (
                <div key={strat.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center h-6 w-6 rounded-full bg-indigo-100 text-indigo-800 text-xs font-extrabold">
                      {strat.rank}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-tight">{strat.strategyName}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">{strat.description}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-slate-400 block uppercase">Est ROI</span>
                    <span className="text-xs font-bold text-emerald-600">{strat.expectedRoi}x</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Scenario Modeling & Future Horizon Forecast */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="forecast-scenarios-section">
        
        {/* Scenario Comparison Table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs p-6" id="scenarios-modeling-panel">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Multi-Scenario Modeling</h2>
          </div>
          <p className="text-xs text-slate-500 mb-5">
            Modeled financial metrics mapping conservative to aggressive scenarios over current cycle parameters.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-semibold">
                  <th className="pb-3 font-semibold">Scenario Type</th>
                  <th className="pb-3 text-right font-semibold">Projected Revenue</th>
                  <th className="pb-3 text-right font-semibold">Projected Views</th>
                  <th className="pb-3 text-right font-semibold">New Subscribers</th>
                  <th className="pb-3 text-right font-semibold">Required Cost</th>
                  <th className="pb-3 text-right font-semibold">Projected ROI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scenarios.map((sc) => (
                  <tr key={sc.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 font-semibold text-slate-900">{sc.name}</td>
                    <td className="py-3 text-right text-emerald-600 font-bold">${sc.projectedRevenueUsd.toLocaleString()}</td>
                    <td className="py-3 text-right font-mono text-slate-600">{sc.projectedViews.toLocaleString()}</td>
                    <td className="py-3 text-right text-indigo-600 font-semibold">+{sc.projectedSubscribers.toLocaleString()}</td>
                    <td className="py-3 text-right text-slate-500">${sc.projectedCostUsd}</td>
                    <td className="py-3 text-right font-extrabold text-slate-700">{sc.projectedRoi}x</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Future Horizon Forecast Timeline */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6" id="forecast-timeline-panel">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Future Forecast Timeline</h2>
          </div>
          <p className="text-xs text-slate-500 mb-5">
            Predictive growth models forecasting revenue scale and business health over 5-horizons.
          </p>
          
          <div className="space-y-4" id="forecasts-list">
            {forecasts.map((f, i) => (
              <div key={i} className="relative pl-6 border-l border-indigo-100 space-y-1">
                <span className="absolute -left-1.5 top-1 h-3 w-3 rounded-full bg-indigo-500 ring-4 ring-indigo-50"></span>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-900">{f.periodDays} Days Forecast</span>
                  <span className="text-emerald-600 font-bold font-mono">+{f.predictedGrowthPercent}% Growth</span>
                </div>
                <div className="flex justify-between items-center text-[11px] text-slate-500">
                  <span>Revenue: <strong className="text-slate-700">${f.predictedRevenueUsd.toLocaleString()}</strong></span>
                  <span>Subs: <strong className="text-slate-700">+{f.predictedSubscribers.toLocaleString()}</strong></span>
                  <span>Health: <strong className="text-indigo-600">{f.predictedBusinessHealthScore}%</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
    </div>
  );
}
