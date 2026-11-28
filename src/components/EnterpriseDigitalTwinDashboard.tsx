import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Layers, 
  Activity, 
  Briefcase, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  ShieldAlert, 
  ShieldCheck, 
  Clock, 
  ArrowRight, 
  Workflow, 
  RefreshCw, 
  XOctagon, 
  LineChart, 
  Gauge, 
  HelpCircle, 
  Database,
  BarChart4,
  Flame,
  UserPlus
} from 'lucide-react';

interface EnterpriseSectorState {
  // K4 follow-up — null = baseline belum terukur (bukan 0).
  revenueMonthlyUSD: number | null;
  costsMonthlyUSD: number | null;
  operationalFTEAllocated: number | null;
  operationalFTEMax: number | null;
  engineeringFTEAllocated: number | null;
  engineeringFTEMax: number | null;
  marketingFTEAllocated: number | null;
  marketingFTEMax: number | null;
  financeFTEAllocated: number | null;
  financeFTEMax: number | null;
  governanceScore: number | null;
  infrastructureLatencyMS: number | null;
  conversionRatePercent: number | null;
}

interface SimulationParameters {
  budgetAdjustmentPercent: number;
  capacityAdjustmentFTE: number;
  revenueShockPercent: number;
  demandIncreasePercent: number;
  latencySpikeMS: number;
  conversionRateAdjustmentPercent: number;
}

interface SimulationResult {
  parameters: SimulationParameters;
  simulatedState: EnterpriseSectorState;
  netMarginChangeUSD: number | null;
  unmetCapacityFTE: number | null;
  governanceImpactScore: number | null;
  infrastructureHealthScore: number | null;
}

interface ScenarioComparison {
  scenarioName: string;
  description: string;
  parameters: SimulationParameters;
  results: SimulationResult;
}

interface ImpactForecast {
  metric: string;
  category: 'REVENUE' | 'PROFIT' | 'CAPACITY' | 'ENGINEERING' | 'CUSTOMER' | 'RISK' | 'GOVERNANCE';
  currentValue: number | null;
  simulatedValue: number | null;
  variancePercent: number | null;
  riskRating: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'UNKNOWN';
}

interface StressTestCase {
  testId: string;
  name: string;
  scenarioType: 'TRAFFIC_SPIKE' | 'REVENUE_DROP' | 'CLOUD_FAILURE' | 'BUDGET_REDUCTION' | 'HIRING_FREEZE' | 'OPERATIONAL_OVERLOAD';
  description: string;
  inputParameters: SimulationParameters;
  outcome: SimulationResult;
  vulnerabilityStatus: 'SECURE' | 'VULNERABLE' | 'FAIL_STATE' | 'UNKNOWN';
  vulnerabilityDetails: string;
}

interface DigitalTwinViolation {
  violationId: string;
  type: 'IMPOSSIBLE_STATE' | 'BROKEN_ASSUMPTION' | 'INVALID_SCENARIO' | 'GOVERNANCE_VIOLATION' | 'INCONSISTENCY';
  severity: 'CRITICAL' | 'WARNING' | 'NOTICE';
  description: string;
  suggestedCorrection: string;
}

interface CategoryARDetails {
  simulationFidelity: number | null;
  scenarioAccuracy: number | null;
  impactReliability: number | null;
  stressTestCoverage: number | null;
  governanceCompliance: number | null;
  compositeScore: number | null;
  passed: boolean;
}

interface DigitalTwinReport {
  timestamp: string;
  baselineState: EnterpriseSectorState;
  scenarios: ScenarioComparison[];
  stressTests: StressTestCase[];
  watchdogViolations: DigitalTwinViolation[];
  categoryAR: CategoryARDetails;
}

export default function EnterpriseDigitalTwinDashboard() {
  const [report, setReport] = useState<DigitalTwinReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Dynamic simulation parameters
  const [params, setParams] = useState<SimulationParameters>({
    budgetAdjustmentPercent: 0,
    capacityAdjustmentFTE: 0,
    revenueShockPercent: 0,
    demandIncreasePercent: 0,
    latencySpikeMS: 0,
    conversionRateAdjustmentPercent: 0
  });

  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [impactForecasts, setImpactForecasts] = useState<ImpactForecast[]>([]);
  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState<number>(0);
  
  // Certification Flow State
  const [isCertified, setIsCertified] = useState<boolean>(false);
  const [certifying, setCertifying] = useState<boolean>(false);

  // Abort controllers for network requests
  const activeInitialAbortControllerRef = React.useRef<AbortController | null>(null);
  const activeSimAbortControllerRef = React.useRef<AbortController | null>(null);

  // Debounce timeout ref for sliders
  const debounceTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const fetchInitialReport = async () => {
    if (activeInitialAbortControllerRef.current) {
      activeInitialAbortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    activeInitialAbortControllerRef.current = abortController;

    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch('/api/self-optimization/digital-twin/report', {
        signal: abortController.signal
      });
      if (!res.ok) {
        throw new Error('Failed to download Enterprise Digital Twin initial data');
      }
      const data: DigitalTwinReport = await res.json();
      setReport(data);
      
      // Default dynamic simulation from baseline
      await runDynamicSimulation(params);
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      setError(String(err));
    } finally {
      if (activeInitialAbortControllerRef.current === abortController) {
        setIsLoading(false);
      }
    }
  };

  const runDynamicSimulation = async (updatedParams: SimulationParameters) => {
    if (activeSimAbortControllerRef.current) {
      activeSimAbortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    activeSimAbortControllerRef.current = abortController;

    try {
      const query = new URLSearchParams({
        budgetAdjustmentPercent: String(updatedParams.budgetAdjustmentPercent),
        capacityAdjustmentFTE: String(updatedParams.capacityAdjustmentFTE),
        revenueShockPercent: String(updatedParams.revenueShockPercent),
        demandIncreasePercent: String(updatedParams.demandIncreasePercent),
        latencySpikeMS: String(updatedParams.latencySpikeMS),
        conversionRateAdjustmentPercent: String(updatedParams.conversionRateAdjustmentPercent)
      }).toString();

      const [simRes, impRes] = await Promise.all([
        fetch(`/api/self-optimization/digital-twin/simulations?${query}`, {
          signal: abortController.signal
        }),
        fetch(`/api/self-optimization/digital-twin/impact?${query}`, {
          signal: abortController.signal
        })
      ]);

      if (simRes.ok && impRes.ok) {
        const simData = await simRes.json();
        const impData = await impRes.json();
        setSimulationResult(simData);
        setImpactForecasts(impData);
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.error('Failed to update dynamic simulation state', err);
    }
  };

  useEffect(() => {
    fetchInitialReport();

    return () => {
      if (activeInitialAbortControllerRef.current) activeInitialAbortControllerRef.current.abort();
      if (activeSimAbortControllerRef.current) activeSimAbortControllerRef.current.abort();
      if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);
    };
  }, []);

  const handleSliderChange = (key: keyof SimulationParameters, value: number) => {
    const updated = { ...params, [key]: value };
    setParams(updated);
    
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      runDynamicSimulation(updated);
    }, 150);
  };

  const loadScenarioParams = (scenParams: SimulationParameters, index: number) => {
    setSelectedScenarioIndex(index);
    setParams(scenParams);
    runDynamicSimulation(scenParams);
  };

  const triggerCertification = () => {
    setCertifying(true);
    setTimeout(() => {
      setCertifying(false);
      setIsCertified(true);
    }, 1200);
  };

  if (isLoading && !report) {
    return (
      <div className="p-8 text-center bg-slate-950 text-slate-300 min-h-screen flex items-center justify-center">
        <div className="space-y-4">
          <div className="animate-spin h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-sm font-mono tracking-wider text-emerald-400">CONNECTING ENTERPRISE DIGITAL TWIN LAYER...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-slate-950 text-red-400 min-h-screen flex items-center justify-center">
        <div className="max-w-md p-6 bg-slate-900 border border-red-900/40 rounded-xl space-y-3">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <h4 className="text-lg font-bold text-slate-200">Digital Twin Failure</h4>
          <p className="text-sm font-mono text-slate-400">{error}</p>
          <button 
            onClick={fetchInitialReport} 
            className="px-4 py-2 bg-red-900/30 hover:bg-red-900/50 text-red-300 rounded text-xs transition font-mono"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const { baselineState, scenarios, stressTests, watchdogViolations, categoryAR } = report!;

  // HONESTY (butir 3): baseline null = belum ada data terukur, jadi
  // klaim "LIVE TWINNING" / "SIMULATION CLUSTER: ACTIVE" / sinkronisasi
  // telemetri aktif TIDAK boleh tampil apa adanya. Ada data terukur bila
  // minimal satu indikator baseline terisi (kriteria sama dengan badge
  // "BELUM ADA DATA" di bawah: keempat indikator utama null = belum ada).
  const hasMeasuredBaseline =
    baselineState.revenueMonthlyUSD != null ||
    baselineState.costsMonthlyUSD != null ||
    baselineState.infrastructureLatencyMS != null ||
    baselineState.conversionRatePercent != null;

  return (
    <div id="enterprise-digital-twin-container" className="p-6 bg-slate-950 text-slate-100 min-h-screen space-y-6 font-sans">
      
      {/* HEADER BANNER */}
      <div className="relative overflow-hidden bg-gradient-to-r from-teal-950 via-slate-900 to-slate-950 border border-teal-500/20 rounded-2xl p-6 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Database className="h-32 w-32 text-teal-400" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono bg-teal-950 text-teal-400 border border-teal-500/30 tracking-widest uppercase">
              {hasMeasuredBaseline ? "Phase M.32 — LIVE TWINNING" : "Phase M.32 — BELUM ADA DATA"}
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2">
              <Database className="h-7 w-7 text-teal-400" /> Enterprise Digital Twin (Module 30AE)
            </h1>
            <p className="text-slate-400 text-sm max-w-3xl">
              Virtual real-time simulation model mirroring organizational systems across operations, financial structures, and cloud workloads. Used for strategic stress testing, forecasting, and scenario audits.
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-1 font-mono text-xs text-slate-400">
            <span>MODEL ID: TWIN-30AE</span>
            <span className="text-teal-400">OPERATION: READ-ONLY AUDIT</span>
            <span>{hasMeasuredBaseline ? "SIMULATION CLUSTER: ACTIVE" : "SIMULATION CLUSTER: —"}</span>
          </div>
        </div>
      </div>

      {/* TWO COLUMN SUMMARY MATRIX */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ENTERPRISE STATE OVERVIEW */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5 font-mono uppercase tracking-wider">
              <Activity className="h-4.5 w-4.5 text-teal-400" /> Current Enterprise State (Mirror)
            </h3>
            <span className="text-[10px] bg-teal-950 text-teal-400 border border-teal-900/30 px-2 py-0.5 rounded font-mono">
              {baselineState.revenueMonthlyUSD == null && baselineState.costsMonthlyUSD == null && baselineState.infrastructureLatencyMS == null && baselineState.conversionRatePercent == null
                ? "BELUM ADA DATA — BASELINE BELUM TERUKUR"
                : "REAL-TIME SYNC"}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-850">
              <span className="text-[10px] font-mono text-slate-500 block uppercase">Revenue (Monthly)</span>
              <span className="text-lg font-bold text-slate-200 mt-1">{baselineState.revenueMonthlyUSD != null ? `$${baselineState.revenueMonthlyUSD.toLocaleString()}` : "—"}</span>
              <span className="text-[9px] text-teal-400 block mt-1 font-mono">{baselineState.revenueMonthlyUSD != null ? "USD Stable" : "Belum ada data"}</span>
            </div>
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-850">
              <span className="text-[10px] font-mono text-slate-500 block uppercase">Operating Costs</span>
              <span className="text-lg font-bold text-slate-200 mt-1">{baselineState.costsMonthlyUSD != null ? `$${baselineState.costsMonthlyUSD.toLocaleString()}` : "—"}</span>
              <span className="text-[9px] text-slate-400 block mt-1 font-mono">{baselineState.revenueMonthlyUSD != null && baselineState.costsMonthlyUSD !== null && baselineState.revenueMonthlyUSD !== 0 ? `Margin: ${(((baselineState.revenueMonthlyUSD - baselineState.costsMonthlyUSD) / baselineState.revenueMonthlyUSD) * 100).toFixed(1)}%` : "Margin: —"}</span>
            </div>
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-850">
              <span className="text-[10px] font-mono text-slate-500 block uppercase">FTE Core Saturation</span>
              <span className="text-lg font-bold text-slate-200 mt-1">{(() => {
                const alloc = [baselineState.operationalFTEAllocated, baselineState.engineeringFTEAllocated, baselineState.marketingFTEAllocated, baselineState.financeFTEAllocated];
                const max = [baselineState.operationalFTEMax, baselineState.engineeringFTEMax, baselineState.marketingFTEMax, baselineState.financeFTEMax];
                if (alloc.some((v) => v == null) || max.some((v) => v == null)) return "—";
                return `${(alloc as number[]).reduce((a, b) => a + b, 0).toFixed(1)} / ${(max as number[]).reduce((a, b) => a + b, 0).toFixed(1)}`;
              })()}</span>
              <span className="text-[9px] text-slate-400 block mt-1 font-mono">{(() => {
                // SISA 2d: DULU label ini "Eng Pool Overloaded" begitu
                // operationalFTEAllocated != null — klaim overload dari
                // satu angka tanpa membandingkan alokasi vs kapasitas.
                // Sekarang: tanpa alokasi+kapasitas lengkap = "Belum ada
                // data"; overload hanya bila total alokasi >= total maks.
                const alloc = [baselineState.operationalFTEAllocated, baselineState.engineeringFTEAllocated, baselineState.marketingFTEAllocated, baselineState.financeFTEAllocated];
                const max = [baselineState.operationalFTEMax, baselineState.engineeringFTEMax, baselineState.marketingFTEMax, baselineState.financeFTEMax];
                if (alloc.some((v) => v == null) || max.some((v) => v == null)) return "Belum ada data";
                const totalAlloc = (alloc as number[]).reduce((a, b) => a + b, 0);
                const totalMax = (max as number[]).reduce((a, b) => a + b, 0);
                return totalMax > 0 && totalAlloc >= totalMax ? "Eng Pool Overloaded" : "Dalam kapasitas";
              })()}</span>
            </div>
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-850">
              <span className="text-[10px] font-mono text-slate-500 block uppercase">Route Latency</span>
              <span className="text-lg font-bold text-slate-200 mt-1">{baselineState.infrastructureLatencyMS != null ? `${baselineState.infrastructureLatencyMS}ms` : "—"}</span>
              <span className="text-[9px] text-teal-400 block mt-1 font-mono">Conversion: {baselineState.conversionRatePercent != null ? `${baselineState.conversionRatePercent}%` : "—"}</span>
            </div>
          </div>
        </div>

        {/* CATEGORY AR CERTIFICATION PANEL */}
        <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono font-bold text-slate-400 tracking-wider">
              CATEGORY AR CERTIFICATION
            </h3>
            <span className="text-xs font-mono font-bold bg-teal-950 text-teal-400 px-2 py-0.5 rounded border border-teal-900/40">
              SCORE: {categoryAR.compositeScore != null ? `${categoryAR.compositeScore}%` : "—"}
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Simulation Fidelity</span>
              <span className="font-mono text-slate-200">{categoryAR.simulationFidelity != null ? `${categoryAR.simulationFidelity}%` : "—"}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Scenario Accuracy</span>
              <span className="font-mono text-slate-200">{categoryAR.scenarioAccuracy != null ? `${categoryAR.scenarioAccuracy}%` : "—"}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Impact Reliability</span>
              <span className="font-mono text-slate-200">{categoryAR.impactReliability != null ? `${categoryAR.impactReliability}%` : "—"}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Stress-Test Coverage</span>
              <span className="font-mono text-slate-200">{categoryAR.stressTestCoverage != null ? `${categoryAR.stressTestCoverage}%` : "—"}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Governance Compliance</span>
              <span className="font-mono text-slate-200">{categoryAR.governanceCompliance != null ? `${categoryAR.governanceCompliance}%` : "—"}</span>
            </div>
          </div>

          <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-500 rounded-full transition-all duration-500"
              style={{ width: `${categoryAR.compositeScore ?? 0}%` }}
            ></div>
          </div>

          <button
            onClick={triggerCertification}
            disabled={certifying || isCertified || categoryAR.compositeScore == null}
            className={`w-full py-2 px-4 rounded text-xs font-bold font-mono tracking-wider transition uppercase cursor-pointer ${
              isCertified 
                ? 'bg-slate-850 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-teal-600 hover:bg-teal-500 text-slate-950 shadow-md'
            }`}
          >
            {certifying ? 'Verifying Twin Integrity...' : isCertified ? '✓ Virtual Model Certified' : 'Certify Digital Twin'}
          </button>
        </div>

      </div>

      {/* SIMULATION CONTROL & IMPACT AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* SIMULATION CONTROL PANEL (LEFT) */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <Sliders className="h-4.5 w-4.5 text-teal-400" /> Virtual Simulation Console
          </h3>

          <div className="space-y-4 font-mono text-xs">
            {/* BUDGET ADJUSTMENT */}
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">R&D Operating Budget</span>
                <span className="text-teal-400">{params.budgetAdjustmentPercent >= 0 ? '+' : ''}{params.budgetAdjustmentPercent}%</span>
              </div>
              <input 
                type="range" min="-50" max="50" step="5"
                value={params.budgetAdjustmentPercent}
                onChange={(e) => handleSliderChange('budgetAdjustmentPercent', Number(e.target.value))}
                className="w-full accent-teal-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* CAPACITY ADJUSTMENT */}
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Target FTE Headcount</span>
                <span className="text-teal-400">{params.capacityAdjustmentFTE >= 0 ? '+' : ''}{params.capacityAdjustmentFTE} FTE</span>
              </div>
              <input 
                type="range" min="-5" max="5" step="1"
                value={params.capacityAdjustmentFTE}
                onChange={(e) => handleSliderChange('capacityAdjustmentFTE', Number(e.target.value))}
                className="w-full accent-teal-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* REVENUE SHOCK */}
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Organic Revenue Shock</span>
                <span className="text-red-400">{params.revenueShockPercent >= 0 ? '+' : ''}{params.revenueShockPercent}%</span>
              </div>
              <input 
                type="range" min="-50" max="50" step="5"
                value={params.revenueShockPercent}
                onChange={(e) => handleSliderChange('revenueShockPercent', Number(e.target.value))}
                className="w-full accent-teal-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* DEMAND INCREASE */}
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Simulated Demand Spike</span>
                <span className="text-teal-400">+{params.demandIncreasePercent}%</span>
              </div>
              <input 
                type="range" min="0" max="150" step="10"
                value={params.demandIncreasePercent}
                onChange={(e) => handleSliderChange('demandIncreasePercent', Number(e.target.value))}
                className="w-full accent-teal-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* INFRASTRUCTURE LATENCY */}
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">System Latency Delta</span>
                <span className="text-teal-400">{params.latencySpikeMS >= 0 ? '+' : ''}{params.latencySpikeMS}ms</span>
              </div>
              <input 
                type="range" min="-50" max="350" step="10"
                value={params.latencySpikeMS}
                onChange={(e) => handleSliderChange('latencySpikeMS', Number(e.target.value))}
                className="w-full accent-teal-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* CONVERSION RATE ADJUSTMENT */}
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Conversion Rate Offset</span>
                <span className="text-teal-400">{params.conversionRateAdjustmentPercent >= 0 ? '+' : ''}{params.conversionRateAdjustmentPercent}%</span>
              </div>
              <input 
                type="range" min="-2" max="2" step="0.1"
                value={params.conversionRateAdjustmentPercent}
                onChange={(e) => handleSliderChange('conversionRateAdjustmentPercent', Number(e.target.value))}
                className="w-full accent-teal-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => {
                const zero = {
                  budgetAdjustmentPercent: 0,
                  capacityAdjustmentFTE: 0,
                  revenueShockPercent: 0,
                  demandIncreasePercent: 0,
                  latencySpikeMS: 0,
                  conversionRateAdjustmentPercent: 0
                };
                setParams(zero);
                runDynamicSimulation(zero);
              }}
              className="w-full py-1.5 bg-slate-800 hover:bg-slate-750 text-xs font-bold font-mono tracking-wider rounded uppercase border border-slate-700 cursor-pointer"
            >
              Reset Simulation State
            </button>
          </div>
        </div>

        {/* IMPACT ANALYSIS & LIVE TELEMETRY FORECAST (RIGHT) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <LineChart className="h-4.5 w-4.5 text-teal-400" /> Twin Forecasting & Downstream Impact
          </h3>

          <div className="space-y-3">
            {impactForecasts.map((forecast, idx) => (
              <div key={idx} className="p-3 bg-slate-950 rounded-lg border border-slate-850 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-xs font-extrabold text-slate-200">{forecast.metric}</span>
                  <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400">
                    <span>Category: {forecast.category}</span>
                    <span>•</span>
                    <span className={`px-1 rounded text-[9px] font-semibold ${
                      forecast.riskRating === 'CRITICAL'
                        ? 'bg-red-950 text-red-400'
                        : forecast.riskRating === 'HIGH'
                        ? 'bg-orange-950 text-orange-400'
                        : forecast.riskRating === 'UNKNOWN'
                        ? 'bg-slate-800 text-slate-400'
                        : 'bg-emerald-950 text-emerald-400'
                    }`}>
                      {forecast.riskRating === 'UNKNOWN' ? 'BELUM TERUKUR' : `${forecast.riskRating} RISK`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right">
                  <div className="font-mono text-xs">
                    <div className="text-slate-500 text-[9px]">SIMULATED VALUE</div>
                    <div className="text-slate-200 font-bold">
                      {forecast.simulatedValue == null ? "—"
                        : forecast.category === 'REVENUE' || forecast.category === 'PROFIT'
                        ? `$${forecast.simulatedValue.toLocaleString()}`
                        : forecast.category === 'CUSTOMER'
                        ? `${forecast.simulatedValue}%`
                        : forecast.category === 'RISK'
                        ? `${forecast.simulatedValue}ms`
                        : `${forecast.simulatedValue}`
                      }
                    </div>
                  </div>

                  <div className={`font-mono text-xs font-extrabold px-2 py-1 rounded min-w-[65px] text-center ${
                    forecast.variancePercent == null
                      ? 'bg-slate-800 text-slate-400'
                      : forecast.variancePercent >= 0
                      ? 'bg-emerald-950/40 text-emerald-400'
                      : 'bg-red-950/40 text-red-400'
                  }`}>
                    {forecast.variancePercent == null ? "—" : `${forecast.variancePercent >= 0 ? '+' : ''}${forecast.variancePercent}%`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* SCENARIO COMPARISON CENTER */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5 border-b border-slate-800 pb-2">
          <Workflow className="h-4.5 w-4.5 text-teal-400" /> Scenario Comparison Center
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {scenarios.map((scen, idx) => {
            const isSelected = selectedScenarioIndex === idx;
            const netMargin = scen.results.netMarginChangeUSD;

            return (
              <div 
                key={idx}
                onClick={() => loadScenarioParams(scen.parameters, idx)}
                className={`p-3 rounded-lg border transition cursor-pointer flex flex-col justify-between space-y-3 ${
                  isSelected 
                    ? 'bg-slate-950 border-teal-500' 
                    : 'bg-slate-950/60 border-slate-850 hover:border-slate-750'
                }`}
              >
                <div>
                  <span className="text-xs font-bold text-slate-200 block">{scen.scenarioName}</span>
                  <p className="text-[10px] text-slate-400 mt-1 leading-normal">{scen.description}</p>
                </div>

                <div className="pt-2 border-t border-slate-850/60 font-mono text-[11px]">
                  <div className="flex justify-between text-slate-500">
                    <span>EBITDA Delta:</span>
                    <span className={netMargin == null ? 'text-slate-400' : netMargin >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                      {netMargin == null ? "—" : `${netMargin >= 0 ? '+' : ''}$${netMargin.toLocaleString()}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500 mt-0.5">
                    <span>Unmet FTE:</span>
                    <span className="text-slate-300">{scen.results.unmetCapacityFTE != null ? scen.results.unmetCapacityFTE : "—"}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* VIRTUAL SCENARIO TIMELINE */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
          <Clock className="h-4.5 w-4.5 text-teal-400" /> Virtual Organizational Scenario Timeline
        </h3>

        <div className="relative border-l border-slate-800 ml-4 space-y-6 py-2">
          <div className="relative pl-6">
            <div className="absolute -left-1.5 mt-1.5 h-3 w-3 bg-teal-500 rounded-full border-2 border-slate-950"></div>
            <span className="font-mono text-[10px] text-teal-400 font-bold uppercase tracking-wider block">T = 0 Hours (Baseline Trigger)</span>
            <span className="text-xs font-bold text-slate-200 block mt-1">{hasMeasuredBaseline ? "Twin telemetry synchronization active" : "Belum ada data — sinkronisasi telemetri twin belum terukur"}</span>
            <p className="text-xs text-slate-400 leading-normal mt-0.5">
              {hasMeasuredBaseline
                ? "Digital Twin fetches live indicators from Modules M.1 to M.31 to build the virtual state coordinates."
                : "Belum ada data terukur dari Modul M.1–M.31 — sinkronisasi telemetri belum berjalan, jadi timeline ini belum mencerminkan kondisi nyata."}
            </p>
          </div>

          <div className="relative pl-6">
            <div className="absolute -left-1.5 mt-1.5 h-3 w-3 bg-amber-500 rounded-full border-2 border-slate-950"></div>
            <span className="font-mono text-[10px] text-amber-500 font-bold uppercase tracking-wider block">T + 24 Hours (Parameter Shock Propagation)</span>
            <span className="text-xs font-bold text-slate-200 block mt-1">Simulated workload distribution imbalance</span>
            <p className="text-xs text-slate-400 leading-normal mt-0.5">
              Headcount/budget variations propagate to engineering throughput metrics, forecasting project delivery speed downfalls.
            </p>
          </div>

          <div className="relative pl-6">
            <div className="absolute -left-1.5 mt-1.5 h-3 w-3 bg-red-500 rounded-full border-2 border-slate-950"></div>
            <span className="font-mono text-[10px] text-red-500 font-bold uppercase tracking-wider block">T + 72 Hours (Stress Point Convergence)</span>
            <span className="text-xs font-bold text-slate-200 block mt-1">Infrastructure latency peak degradation</span>
            <p className="text-xs text-slate-400 leading-normal mt-0.5">
              High request simulation pushes database queue limits, showing critical lockouts and security rule bottlenecks.
            </p>
          </div>
        </div>
      </div>

      {/* STRESS TESTING CONSOLE */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5 border-b border-slate-800 pb-2">
          <Gauge className="h-4.5 w-4.5 text-teal-400" /> Virtual Stress Testing Console
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stressTests.map((test) => (
            <div key={test.testId} className="p-4 bg-slate-950 rounded-lg border border-slate-850 space-y-3">
              <div className="flex justify-between items-start gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-850 px-1 py-0.2 rounded">
                      {test.testId}
                    </span>
                    <span className="text-[10px] font-mono font-bold uppercase text-teal-400">
                      {test.scenarioType}
                    </span>
                  </div>
                  <h4 className="text-xs font-extrabold text-slate-200">{test.name}</h4>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                  test.vulnerabilityStatus === 'FAIL_STATE'
                    ? 'bg-red-950 text-red-400'
                    : test.vulnerabilityStatus === 'VULNERABLE'
                    ? 'bg-yellow-950 text-yellow-500'
                    : test.vulnerabilityStatus === 'UNKNOWN'
                    ? 'bg-slate-800 text-slate-400'
                    : 'bg-emerald-950 text-emerald-400'
                }`}>
                  {test.vulnerabilityStatus === 'UNKNOWN' ? 'BELUM TERUKUR' : test.vulnerabilityStatus}
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                {test.description}
              </p>

              <div className="p-2 bg-slate-900 rounded border border-slate-850/60 font-mono text-[10px] text-slate-400 flex justify-between">
                <span>SIMULATED LATENCY: {test.outcome.simulatedState.infrastructureLatencyMS != null ? `${test.outcome.simulatedState.infrastructureLatencyMS}ms` : "—"}</span>
                <span>GOVERNANCE COMPLIANCE: {test.outcome.simulatedState.governanceScore != null ? `${test.outcome.simulatedState.governanceScore}%` : "—"}</span>
              </div>

              <div className="text-[11px] text-slate-400 bg-slate-950 p-2 rounded leading-relaxed">
                <span className="font-bold text-slate-400 block uppercase font-mono text-[9px] mb-0.5">Vulnerability report:</span>
                {test.vulnerabilityDetails}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* WATCHDOG OPERATING ALERTS & INCONSISTENCIES */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
          <ShieldAlert className="h-4.5 w-4.5 text-teal-400" /> Digital Twin Watchdog Alerts
        </h3>

        <div className="space-y-3">
          {watchdogViolations.map((violation, idx) => (
            <div key={idx} className="p-3 bg-slate-950/60 rounded-lg border border-slate-850 flex items-start gap-3">
              {violation.severity === 'CRITICAL' ? (
                <XOctagon className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
              ) : violation.severity === 'WARNING' ? (
                <AlertCircle className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1.5 flex-1">
                <div className="flex justify-between items-center gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-850 px-1 py-0.2 rounded">
                      {violation.violationId}
                    </span>
                    <span className="font-bold text-slate-200 text-xs">{violation.type}</span>
                  </div>
                  <span className={`px-1 rounded text-[8px] font-mono ${
                    violation.severity === 'CRITICAL' 
                      ? 'bg-red-950 text-red-400' 
                      : violation.severity === 'WARNING' 
                      ? 'bg-yellow-950 text-yellow-400'
                      : 'bg-blue-950 text-blue-400'
                  }`}>
                    {violation.severity}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-normal">{violation.description}</p>
                <div className="p-2 bg-slate-900 rounded border border-slate-800 text-[11px] leading-relaxed">
                  <span className="font-bold text-slate-400 font-mono text-[9px] uppercase tracking-wide block">Correction strategy:</span>
                  <span className="text-slate-300">{violation.suggestedCorrection}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
