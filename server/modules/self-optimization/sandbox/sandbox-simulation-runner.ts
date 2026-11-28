import { SandboxClonedState } from './sandbox-state-cloner.js';

export type SimulationHorizon = '1_CYCLE' | '7_DAY' | '30_DAY' | '90_DAY' | '180_DAY';

export interface SimulationStepLog {
  step: number; // current cycle or day
  label: string; // e.g. "Day 5" or "Cycle 1"
  revenueRPM: number;
  portfolioDriftPct: number;
  memoryDuplicationPct: number;
  volatility: number;
  stability: number;
}

export interface SimulationResult {
  horizon: SimulationHorizon;
  stepsCount: number;
  initialState: SandboxClonedState;
  finalState: SandboxClonedState;
  logs: SimulationStepLog[];
  deltaMetrics: {
    compoundingGainPct: number;
    driftDifferencePct: number;
    latencyDeltaMs: number;
    finalStabilityScore: number;
  };
}

/**
 * Executes a simulated future horizon run based on a cloned state containing injected proposals.
 * Uses dynamic model equations to simulate key business and engineering indicators.
 */
export function runSandboxSimulation(
  stateClone: SandboxClonedState,
  horizon: SimulationHorizon
): SimulationResult {
  // Deep clone to keep the finalState mutation isolated to this run
  const finalState = JSON.parse(JSON.stringify(stateClone)) as SandboxClonedState;
  const initialState = JSON.parse(JSON.stringify(stateClone)) as SandboxClonedState;

  let stepsCount = 1;
  let isDaily = true;

  switch (horizon) {
    case '1_CYCLE':
      stepsCount = 1;
      isDaily = false;
      break;
    case '7_DAY':
      stepsCount = 7;
      break;
    case '30_DAY':
      stepsCount = 30;
      break;
    case '90_DAY':
      stepsCount = 90;
      break;
    case '180_DAY':
      stepsCount = 180;
      break;
  }

  const logs: SimulationStepLog[] = [];

  // Intermediate state variables to track day-by-day evolution
  let baseRPM = 12.50; // default starting RPM
  let drift = finalState.portfolio.yieldSpreadDriftPct;
  let duplication = finalState.memory.semanticRetrievalDuplicationPct;
  let currentVolatility = finalState.planner.volatility;
  let traversalLatency = finalState.memory.similarityTraversalLatencyMs;

  for (let step = 1; step <= stepsCount; step++) {
    const label = isDaily ? `Day ${step}` : `Cycle ${step}`;

    // Apply state dynamics equations depending on adjusted system parameters
    
    // 1. Revenue dynamics: dependent on experiment runs per week
    const runsFactor = finalState.revenue.experimentRunsPerWeek; // baseline 3, proposal is 5
    const splitRatioMax = finalState.revenue.dynamicSplitThresholdMaxPct; // baseline 40, proposal 60
    
    // Revenue compounds. Higher frequency and broader thresholds lift base yields but add small volatility
    const revenueGrowthRate = 0.001 + (runsFactor * 0.001) + ((splitRatioMax - 40) * 0.0003);
    baseRPM = baseRPM * (1 + revenueGrowthRate);

    // 2. Portfolio dynamics: reallocation intervals and tail risk mitigation
    const daysInterval = finalState.portfolio.reallocationIntervalDays; // baseline 10, proposal is 2
    const riskActive = finalState.portfolio.tailRiskMitigationActive; // baseline false, proposal true

    if (daysInterval < 5) {
      // Reallocations happen faster, mitigating drifts towards yield indices
      drift = Math.max(2.1, drift - (0.4 * step));
    } else {
      drift = Math.max(14.0, drift + (0.02 * step) - 0.05 * Math.sin(step));
    }

    if (riskActive) {
      drift = Math.max(1.5, drift - 0.25);
    }

    // 3. Memory dynamics: similarity formatting
    const formatsEnforced = finalState.memory.similarityFormattingEnforced; // baseline false, proposal true
    
    if (formatsEnforced) {
       duplication = Math.max(1.2, duplication - (2.5 * step));
       traversalLatency = Math.max(300, traversalLatency - (15 * step));
    } else {
       duplication = Math.min(25.0, duplication + (0.05 * step));
       traversalLatency = Math.min(500, traversalLatency + (2 * step));
    }

    // 4. Volatility dynamics
    // Expedited testing (shorter transition delays or higher weekly runs) raises current execution jitter
    const decayHours = finalState.experiment.transitionDecayIntervalHours; // baseline 72, proposal 48
    const volatilityJitter = (runsFactor > 4 ? 0.02 : 0) + (decayHours < 55 ? 0.03 : 0);
    // Smooth volatility asymptotic approach
    currentVolatility = currentVolatility + (volatilityJitter - currentVolatility) * 0.15;

    // 5. Stability Score: inversely proportional to volatility, drift, and duplication
    const stabilityBase = 100 - (currentVolatility * 120) - (drift * 1.5) - (duplication * 1.2);
    const finalStepStability = Math.min(100, Math.max(20, Math.round(stabilityBase)));

    logs.push({
      step,
      label,
      revenueRPM: Math.round(baseRPM * 100) / 100,
      portfolioDriftPct: Math.round(drift * 100) / 100,
      memoryDuplicationPct: Math.round(duplication * 100) / 100,
      volatility: Math.round(currentVolatility * 100) / 100,
      stability: finalStepStability
    });
  }

  // Update finalClonedState properties to reflect simulated outcomes
  finalState.portfolio.yieldSpreadDriftPct = Math.round(drift * 100) / 100;
  finalState.memory.semanticRetrievalDuplicationPct = Math.round(duplication * 100) / 100;
  finalState.memory.similarityTraversalLatencyMs = Math.round(traversalLatency);
  finalState.planner.volatility = Math.round(currentVolatility * 100) / 100;
  
  // Calculate aggregate metrics
  const compilingRPMStart = logs[0].revenueRPM;
  const compilingRPMEnd = logs[logs.length - 1].revenueRPM;
  const compoundingGainPct = Math.round(((compilingRPMEnd - compilingRPMStart) / compilingRPMStart) * 1000) / 10;
  
  const driftDifferencePct = Math.round((finalState.portfolio.yieldSpreadDriftPct - initialState.portfolio.yieldSpreadDriftPct) * 100) / 100;
  const latencyDeltaMs = finalState.memory.similarityTraversalLatencyMs - initialState.memory.similarityTraversalLatencyMs;
  const finalStabilityScore = logs[logs.length - 1].stability;

  return {
    horizon,
    stepsCount,
    initialState,
    finalState,
    logs,
    deltaMetrics: {
      compoundingGainPct,
      driftDifferencePct,
      latencyDeltaMs,
      finalStabilityScore
    }
  };
}
