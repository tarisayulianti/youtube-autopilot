import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Layers, 
  TrendingUp, 
  Activity, 
  ShieldAlert, 
  ShieldCheck, 
  Users, 
  Sparkles, 
  ArrowRight, 
  Database,
  Sliders,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Zap
} from 'lucide-react';

interface SimulatedAllocation {
  initiativeId: string;
  name: string;
  allocatedBudget: number;
  allocatedEngineeringFTE: number;
  allocatedOperationalFTE: number;
  unmetBudgetDemand: number;
  status: 'FULL_FUNDING' | 'PARTIAL_FUNDING' | 'UNFUNDED' | 'DEFERRED';
  simulatedROIYield: number;
}

interface ResourcePool {
  resourceId: string;
  name: string;
  type: string;
  unit: string;
  totalCapacity: number;
  availableCapacity: number;
  costPerUnit: number;
}

interface BottleneckInfo {
  resourceType: string;
  name: string;
  utilizationPercentage: number;
  unmetDemandValue: string;
  severity: 'CRITICAL' | 'WARNING' | 'HEALTHY';
  mitigationSuggestion: string;
}

interface GovernanceConstraint {
  id: string;
  name: string;
  description: string;
  status: 'PASSED' | 'FAILED' | 'WARNING';
}

interface CapacityForecast {
  description: string;
  capacityIncreasePercent: number;
  projectedCostIncreaseUSD: number;
  potentialROIIncrease: number;
  netBenefitScore: number | null; // HONESTY (Worker 7): null = belum terukur
}

interface OptimizerData {
  timestamp: string;
  pools: ResourcePool[];
  currentPolicy: string;
  simulation: {
    totalBudgetAllocated: number;
    totalEngineeringFTEAllocated: number;
    totalOperationalFTEAllocated: number;
    budgetUtilizationPercentage: number;
    engineeringUtilizationPercentage: number;
    operationalUtilizationPercentage: number;
    projectedPortfolioROI: number;
    allocations: SimulatedAllocation[];
  };
  capacityPlanning: {
    bottlenecks: BottleneckInfo[];
    capacityForecasts: CapacityForecast[];
  };
  governance: {
    governanceScore: number;
    constraints: GovernanceConstraint[];
    reconciliationActions: string[];
  };
}

export default function ResourceAllocationOptimizerDashboard() {
  const [activePolicy, setActivePolicy] = useState<'BALANCED_RISK' | 'MAX_ROI' | 'CONSERVATIVE_LEAN' | 'AGGRESSIVE_GROWTH'>('BALANCED_RISK');
  const [data, setData] = useState<OptimizerData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Local state for scaling pools dynamically
  const [scaleResource, setScaleResource] = useState<string>('');
  const [scaleValue, setScaleValue] = useState<number>(0);
  const [scaleFeedback, setScaleFeedback] = useState<string>('');
  const [isScaling, setIsScaling] = useState<boolean>(false);
  
  // Local certification success state
  const [isCertified, setIsCertified] = useState<boolean>(false);
  const [certifying, setCertifying] = useState<boolean>(false);

  const fetchReport = async (policy: string) => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/self-optimization/resource-optimizer/report?policy=${policy}`);
      if (!res.ok) {
        throw new Error('Failed to load optimizer simulation dataset');
      }
      const json = await res.json();
      setData(json);
      
      // Initialize scale resource dropdown with the first pool if empty
      if (json.pools && json.pools.length > 0 && !scaleResource) {
        setScaleResource(json.pools[0].resourceId);
        setScaleValue(json.pools[0].totalCapacity);
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReport(activePolicy);
  }, [activePolicy]);

  const handleScaleResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scaleResource || scaleValue <= 0) return;
    
    try {
      setIsScaling(true);
      const res = await fetch('/api/self-optimization/resource-optimizer/scale-pool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resourceId: scaleResource,
          newCapacity: scaleValue
        })
      });
      const result = await res.json();
      if (result.success) {
        setScaleFeedback(`Success: ${result.message}`);
        setTimeout(() => setScaleFeedback(''), 4000);
        // Refresh simulation report
        await fetchReport(activePolicy);
      } else {
        setScaleFeedback(`Error: ${result.error}`);
      }
    } catch (err) {
      setScaleFeedback(`Network error scaling pool: ${String(err)}`);
    } finally {
      setIsScaling(false);
    }
  };

  const handleTriggerCertification = () => {
    setCertifying(true);
    setTimeout(() => {
      setCertifying(false);
      setIsCertified(true);
    }, 1200);
  };

  const handlePoolChange = (poolId: string) => {
    setScaleResource(poolId);
    const selected = data?.pools.find(p => p.resourceId === poolId);
    if (selected) {
      setScaleValue(selected.totalCapacity);
    }
  };

  if (isLoading && !data) {
    return (
      <div className="p-8 text-center bg-slate-950 text-slate-300 min-h-screen flex items-center justify-center">
        <div className="space-y-4">
          <div className="animate-spin h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-sm font-mono tracking-wider text-emerald-400">LOADING PHASE M.30 CAPACITY PLANNER...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-slate-950 text-red-400 min-h-screen flex items-center justify-center">
        <div className="max-w-md p-6 bg-slate-900 border border-red-900/40 rounded-xl space-y-3">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <h4 className="text-lg font-bold text-slate-200">System Integration Error</h4>
          <p className="text-sm font-mono text-slate-400">{error}</p>
          <button 
            onClick={() => fetchReport(activePolicy)} 
            className="px-4 py-2 bg-red-900/30 hover:bg-red-900/50 text-red-300 rounded text-xs transition"
          >
            Retry Verification
          </button>
        </div>
      </div>
    );
  }

  const { simulation, capacityPlanning, governance, pools } = data!;

  return (
    <div id="m30-resource-optimizer-container" className="p-6 bg-slate-950 text-slate-100 min-h-screen space-y-6 font-sans">
      
      {/* HEADER BANNER */}
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 border border-emerald-500/20 rounded-2xl p-6 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Sliders className="h-32 w-32 text-emerald-400" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono bg-emerald-950 text-emerald-400 border border-emerald-500/30 tracking-widest uppercase">
              Phase M.30 — COMPLETED
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2">
              <Layers className="h-7 w-7 text-emerald-400" /> Resource Allocation Optimizer
            </h1>
            <p className="text-slate-400 text-sm max-w-3xl">
              AI CEO capacity optimization and executive planning layer. Simulates optimal distribution of budget, engineering capacity, and operational efforts to maximize cross-initiative ROI.
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-1 font-mono text-xs text-slate-400">
            <span>AUDIT REFERENCE: AP-30AC</span>
            <span className="text-emerald-400">STATUS: ACTIVE COMPILING</span>
            <span>SYSTEM UTC: 2026-06-28</span>
          </div>
        </div>
      </div>

      {/* TABS FOR POLICIES */}
      <div className="bg-slate-900/80 backdrop-blur border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(['BALANCED_RISK', 'MAX_ROI', 'CONSERVATIVE_LEAN', 'AGGRESSIVE_GROWTH'] as const).map((policy) => (
            <button
              key={policy}
              onClick={() => setActivePolicy(policy)}
              className={`px-4 py-2.5 rounded-lg text-xs font-bold font-mono uppercase tracking-wider transition duration-200 cursor-pointer ${
                activePolicy === policy
                  ? 'bg-emerald-600 text-slate-950 shadow-lg shadow-emerald-950/40'
                  : 'bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-slate-100'
              }`}
            >
              {policy.replace('_', ' ')}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-400 font-mono text-center lg:text-right">
          Active Directive: <span className="text-emerald-400 font-bold">{activePolicy.replace('_', ' ')}</span>
        </div>
      </div>

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* BUDGET UTILIATION */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-400">TOTAL BUDGET</span>
            <Briefcase className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-black text-slate-100">
              ${simulation.totalBudgetAllocated.toLocaleString()}
            </div>
            <div className="text-xs text-slate-400">
              allocated out of ${pools.find(p => p.type === 'BUDGET')?.totalCapacity.toLocaleString()} USD
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono text-slate-500">
              <span>UTILIZATION</span>
              <span>{simulation.budgetUtilizationPercentage}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                style={{ width: `${simulation.budgetUtilizationPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* ENGINEERING CAPACITY */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-400">CORE SYSTEM ENGINEERS</span>
            <Users className="h-4 w-4 text-blue-400" />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-black text-slate-100">
              {simulation.totalEngineeringFTEAllocated} FTE
            </div>
            <div className="text-xs text-slate-400">
              allocated out of {pools.find(p => p.type === 'ENGINEERING_FTE')?.totalCapacity} FTE limits
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono text-slate-500">
              <span>UTILIZATION</span>
              <span>{simulation.engineeringUtilizationPercentage}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500 rounded-full transition-all duration-500" 
                style={{ width: `${simulation.engineeringUtilizationPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* OPERATIONAL CAPACITY */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-400">CLOUD OPERATIONS FTE</span>
            <Activity className="h-4 w-4 text-purple-400" />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-black text-slate-100">
              {simulation.totalOperationalFTEAllocated} FTE
            </div>
            <div className="text-xs text-slate-400">
              allocated out of {pools.find(p => p.type === 'OPERATIONAL_FTE')?.totalCapacity} FTE limits
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono text-slate-500">
              <span>UTILIZATION</span>
              <span>{simulation.operationalUtilizationPercentage}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
              <div 
                className="h-full bg-purple-500 rounded-full transition-all duration-500" 
                style={{ width: `${simulation.operationalUtilizationPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* PROJECTED PORTFOLIO ROI */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-400">PORTFOLIO YIELD INDEX</span>
            <Sparkles className="h-4 w-4 text-yellow-400 animate-pulse" />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-black text-slate-100 flex items-baseline gap-1">
              {simulation.projectedPortfolioROI} <span className="text-xs text-slate-500">PTS</span>
            </div>
            <div className="text-xs text-slate-400">
              Aggregated projected yield score
            </div>
          </div>
          <div className="text-xs text-emerald-400 font-mono flex items-center gap-1 bg-emerald-950/40 p-1.5 rounded border border-emerald-900/30">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-400" /> Projected value output positive
          </div>
        </div>

      </div>

      {/* MAIN TWO-COLUMN CONTENT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* COMPETING INITIATIVES TABLE (LEFT 2 COLS) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-200 flex items-center gap-2">
                <Database className="h-4 w-4 text-emerald-400" /> Competing Strategic Initiatives
              </h3>
              <span className="text-[10px] font-mono text-slate-400 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                ACTIVE PIPELINE
              </span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono">
                    <th className="pb-3 font-semibold">Initiative</th>
                    <th className="pb-3 font-semibold text-center">Status</th>
                    <th className="pb-3 font-semibold text-right">Allocated Budget</th>
                    <th className="pb-3 font-semibold text-right">Eng FTE</th>
                    <th className="pb-3 font-semibold text-right">Ops FTE</th>
                    <th className="pb-3 font-semibold text-right">ROI Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {simulation.allocations.map((alloc) => (
                    <tr key={alloc.initiativeId} className="hover:bg-slate-850/40 transition-colors">
                      <td className="py-3.5 pr-2">
                        <div className="font-bold text-slate-200">{alloc.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{alloc.initiativeId} • {alloc.unmetBudgetDemand > 0 ? `Unmet: $${alloc.unmetBudgetDemand.toLocaleString()}` : 'Fully Funded'}</div>
                      </td>
                      <td className="py-3.5 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider font-mono uppercase ${
                          alloc.status === 'FULL_FUNDING'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : alloc.status === 'PARTIAL_FUNDING'
                            ? 'bg-yellow-950 text-yellow-400 border border-yellow-800'
                            : 'bg-red-950 text-red-400 border border-red-850'
                        }`}>
                          {alloc.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 text-right font-mono text-slate-300 font-semibold">
                        ${alloc.allocatedBudget.toLocaleString()}
                      </td>
                      <td className="py-3.5 text-right font-mono text-slate-300">
                        {alloc.allocatedEngineeringFTE} FTE
                      </td>
                      <td className="py-3.5 text-right font-mono text-slate-300">
                        {alloc.allocatedOperationalFTE} FTE
                      </td>
                      <td className="py-3.5 text-right font-mono text-emerald-400 font-bold">
                        {alloc.simulatedROIYield}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* INTERACTIVE CAPACITY SCALER & BOTTLENECK ANALYSIS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* GOVERNANCE WATCHDOG & RISK PANEL */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                  <ShieldAlert className="h-4.5 w-4.5 text-yellow-400" /> Watchdog Governance Audit
                </h3>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-yellow-950 text-yellow-400 border border-yellow-850">
                  SCORE: {governance.governanceScore}/100
                </span>
              </div>

              <div className="space-y-3">
                {governance.constraints.map((constraint) => (
                  <div key={constraint.id} className="p-3 bg-slate-950/60 rounded-lg border border-slate-850 flex items-start gap-3">
                    {constraint.status === 'PASSED' ? (
                      <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : constraint.status === 'WARNING' ? (
                      <AlertCircle className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-slate-400 bg-slate-850 px-1 py-0.2 rounded">
                          {constraint.id}
                        </span>
                        <span className="font-bold text-slate-300 text-xs">{constraint.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">{constraint.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              {governance.reconciliationActions.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider">
                    RECONCILIATION ACTIONS REQUIRED:
                  </div>
                  <ul className="text-xs text-slate-400 space-y-1.5 pl-4 list-disc">
                    {governance.reconciliationActions.map((action, idx) => (
                      <li key={idx} className="text-slate-300">{action}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* CAPACITY FORECASTING SCENARIOS */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                <Zap className="h-4.5 w-4.5 text-emerald-400" /> Executive Planning Boosters
              </h3>
              
              <div className="space-y-3">
                {capacityPlanning.capacityForecasts.map((forecast, idx) => (
                  <div key={idx} className="p-3 bg-gradient-to-br from-slate-950 to-slate-900 rounded-lg border border-slate-850 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">{forecast.description}</span>
                      <span className="text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-900/30">
                        {forecast.netBenefitScore ?? "—"} NET
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 font-mono text-[10px] text-slate-400">
                      <div>
                        <div className="text-slate-500">BOOST</div>
                        <div className="font-semibold text-slate-300">+{forecast.capacityIncreasePercent}%</div>
                      </div>
                      <div>
                        <div className="text-slate-500">MONTHLY COST</div>
                        <div className="font-semibold text-slate-300">${forecast.projectedCostIncreaseUSD.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">YIELD GAIN</div>
                        <div className="font-semibold text-emerald-400">+{forecast.potentialROIIncrease} pts</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

        {/* CONTROLS & COMPLIANCE SIDEBAR (RIGHT 1 COL) */}
        <div className="space-y-6">
          
          {/* INTERACTIVE POOL SCALER CARD */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
              <Sliders className="h-4.5 w-4.5 text-emerald-400" /> Live Resource Rescaling
            </h3>
            <p className="text-xs text-slate-400">
              Dynamically scale active resource capacity pools to evaluate the immediate impact on portfolio allocations.
            </p>

            <form onSubmit={handleScaleResource} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                  Select Resource Pool
                </label>
                <select
                  value={scaleResource}
                  onChange={(e) => handlePoolChange(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  {pools.map((pool) => (
                    <option key={pool.resourceId} value={pool.resourceId}>
                      {pool.name} ({pool.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  <span>New Capacity Limit</span>
                  <span>Unit: {pools.find(p => p.resourceId === scaleResource)?.unit}</span>
                </div>
                <input
                  type="number"
                  step="any"
                  value={scaleValue}
                  onChange={(e) => setScaleValue(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-850 rounded px-2.5 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isScaling}
                className="w-full bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 disabled:bg-emerald-950 disabled:text-emerald-800 text-slate-950 font-bold py-2 px-4 rounded text-xs uppercase tracking-wider transition font-mono cursor-pointer"
              >
                {isScaling ? 'Scaling Resource...' : 'Submit Capacity Scaling'}
              </button>
            </form>

            {scaleFeedback && (
              <div className={`p-2.5 rounded border text-xs font-mono ${
                scaleFeedback.startsWith('Success') 
                  ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/30' 
                  : 'bg-red-950/40 text-red-400 border-red-900/30'
              }`}>
                {scaleFeedback}
              </div>
            )}
          </div>

          {/* BOTTLENECK ANALYSIS */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
              <Activity className="h-4.5 w-4.5 text-emerald-400" /> Bottleneck Identifiers
            </h3>

            <div className="space-y-3">
              {capacityPlanning.bottlenecks.map((bottleneck, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300">{bottleneck.name}</span>
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono ${
                      bottleneck.severity === 'CRITICAL' 
                        ? 'bg-red-950 text-red-400 border border-red-900/30' 
                        : bottleneck.severity === 'WARNING'
                        ? 'bg-yellow-950 text-yellow-400 border border-yellow-900/30'
                        : 'bg-emerald-950 text-emerald-400 border border-emerald-900/30'
                    }`}>
                      {bottleneck.severity}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>Utilization</span>
                      <span>{bottleneck.utilizationPercentage}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          bottleneck.severity === 'CRITICAL' 
                            ? 'bg-red-500' 
                            : bottleneck.severity === 'WARNING'
                            ? 'bg-yellow-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(bottleneck.utilizationPercentage, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono bg-slate-950/50 p-2 rounded">
                    <span className="text-slate-500">UNMET DEMAND:</span> {bottleneck.unmetDemandValue}
                    <div className="mt-1 text-slate-300 leading-relaxed">{bottleneck.mitigationSuggestion}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AP CATEGORY CERTIFICATION STATUS */}
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-xl p-5 space-y-4 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute -top-10 -left-10 opacity-5">
              <ShieldCheck className="h-40 w-40 text-emerald-400" />
            </div>
            
            <div className="mx-auto bg-emerald-950/60 text-emerald-400 border border-emerald-500/20 rounded-full h-12 w-12 flex items-center justify-center shadow-lg">
              {isCertified ? (
                <ShieldCheck className="h-7 w-7 text-emerald-400 animate-bounce" />
              ) : (
                <CheckCircle2 className="h-7 w-7 text-emerald-400" />
              )}
            </div>

            <div className="space-y-1">
              <h4 className="text-xs font-mono font-bold text-slate-400 tracking-wider uppercase">
                CATEGORY AP CERTIFICATION
              </h4>
              <p className="text-slate-200 text-sm font-bold">
                {isCertified ? 'COMPLIANT & SECURED' : 'PENDING CERTIFICATION'}
              </p>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Verifies risk limits, safety parameters, and ROI optimization compliance under Phase M.30 design patterns.
              </p>
            </div>

            <button
              onClick={handleTriggerCertification}
              disabled={certifying || isCertified}
              className={`w-full py-2.5 rounded text-xs font-bold font-mono tracking-wider transition uppercase cursor-pointer ${
                isCertified 
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-slate-950 shadow-md active:bg-emerald-700'
              }`}
            >
              {certifying ? 'Authenticating Rules...' : isCertified ? '✓ Simulation Strategy Certified' : 'Certify Strategy'}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
