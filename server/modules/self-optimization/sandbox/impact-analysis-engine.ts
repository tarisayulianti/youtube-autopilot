import { SimulationResult } from './sandbox-simulation-runner.js';

export interface ImpactDimension {
  title: string;
  metricDelta: string;
  rating: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
  impactStatement: string;
}

export interface SandboxImpactReport {
  timestamp: string;
  dimensions: {
    revenue: ImpactDimension;
    portfolio: ImpactDimension;
    governance: ImpactDimension;
    memory: ImpactDimension;
    certification: ImpactDimension;
    stability: ImpactDimension;
  };
  overallVerdict: 'RECOMMENDED' | 'CAUTION_RESERVED' | 'DIVERGENT_RISK';
}

/**
 * Parses simulated step histories to produce a precise impact evaluation scorecard.
 */
export function evaluateSandboxImpact(simRun: SimulationResult): SandboxImpactReport {
  const finalLog = simRun.logs[simRun.logs.length - 1];
  const initialLog = simRun.logs[0];

  // 1. Revenue Impact
  const rpmDiff = finalLog.revenueRPM - initialLog.revenueRPM;
  let revenueRating: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' = 'NEUTRAL';
  let revenueStatement = 'Programmatic placement RPM remains unaffected.';
  if (rpmDiff > 0.05) {
    revenueRating = 'POSITIVE';
    revenueStatement = `Compounding programmatic direct experimentation raises simulated RPM by $${rpmDiff.toFixed(2)} (+${simRun.deltaMetrics.compoundingGainPct}%).`;
  } else if (rpmDiff < -0.05) {
    revenueRating = 'NEGATIVE';
    revenueStatement = `Simulated yield experiences structural programmatic decay of $${Math.abs(rpmDiff).toFixed(2)}.`;
  }

  // 2. Portfolio Impact
  const driftDiff = simRun.deltaMetrics.driftDifferencePct;
  let portfolioRating: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' = 'NEUTRAL';
  let portfolioStatement = 'Portfolio yield spread drift remains unchanged.';
  if (driftDiff < -1) {
    portfolioRating = 'POSITIVE';
    portfolioStatement = `Shortened reallocation interval suppresses tail drift by ${Math.abs(driftDiff)}% points, achieving tighter index correlations.`;
  } else if (driftDiff > 1) {
    portfolioRating = 'NEGATIVE';
    portfolioStatement = `Portfolio yield spread drifted wider by ${driftDiff}%, escalating volatile exposure.`;
  }

  // 3. Governance Impact
  // Calculated based on if Council approval or supermajority was active
  const isSupermajority = simRun.finalState.planner.volatility > 0.20;
  let govRating: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' = 'NEUTRAL';
  let govStatement = 'Council reviews are simulated under standard simple majority terms.';
  if (isSupermajority) {
    govRating = 'NEGATIVE';
    govStatement = 'High simulated volatility triggers supermajority voting requirements, increasing operational review latency.';
  } else if (simRun.finalState.portfolio.tailRiskMitigationActive) {
    govRating = 'POSITIVE';
    govStatement = 'Active compliance filters provide stable oversight boundaries inside the sandbox twin.';
  }

  // 4. Memory Impact
  const latencyDiff = simRun.deltaMetrics.latencyDeltaMs;
  let memoryRating: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' = 'NEUTRAL';
  let memoryStatement = 'Memory traversal latencies remain stationary.';
  if (latencyDiff < 0) {
    memoryRating = 'POSITIVE';
    memoryStatement = `Similarity formatting normalization decreases query index traversal latency by ${Math.abs(latencyDiff)}ms, eliminating contradictions.`;
  } else if (latencyDiff > 0) {
    memoryRating = 'NEGATIVE';
    memoryStatement = `Unstructured nodes accumulation inflates indexing latencies by +${latencyDiff}ms.`;
  }

  // 5. Certification Impact
  const watchdogScore = finalLog.stability;
  let certRating: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' = 'NEUTRAL';
  let certStatement = 'Simulated safety cert conforms to standard baseline limits.';
  if (watchdogScore >= 90) {
    certRating = 'POSITIVE';
    certStatement = 'Category Z requirements are fully satisfied with excellent structural safety margins.';
  } else if (watchdogScore < 75) {
    certRating = 'NEGATIVE';
    certStatement = 'Stability deficit threatens core certification guidelines. Rollbacks suggested.';
  }

  // 6. Stability Impact
  const stabDiff = finalLog.stability - initialLog.stability;
  let stabilityRating: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' = 'NEUTRAL';
  let stabilityStatement = 'Sandbox system stability indicators remain stable.';
  if (stabDiff > 2) {
    stabilityRating = 'POSITIVE';
    stabilityStatement = `Structured index formatting and risk-conscious testing lift simulated stability by +${stabDiff} pts.`;
  } else if (stabDiff < -2) {
    stabilityRating = 'NEGATIVE';
    stabilityStatement = `Volatility amplification reduces simulated stability scores by ${stabDiff} pts.`;
  }

  // Determine overall verdict
  let overallVerdict: 'RECOMMENDED' | 'CAUTION_RESERVED' | 'DIVERGENT_RISK' = 'RECOMMENDED';
  const negativeCount = [revenueRating, portfolioRating, govRating, memoryRating, certRating, stabilityRating].filter(r => r === 'NEGATIVE').length;
  
  if (negativeCount >= 2 || watchdogScore < 70) {
    overallVerdict = 'DIVERGENT_RISK';
  } else if (negativeCount === 1 || watchdogScore < 85) {
    overallVerdict = 'CAUTION_RESERVED';
  }

  return {
    timestamp: new Date().toISOString(),
    dimensions: {
      revenue: { title: 'Revenue Optimization Model', metricDelta: `${rpmDiff >= 0 ? '+' : ''}$${rpmDiff.toFixed(2)} RPM`, rating: revenueRating, impactStatement: revenueStatement },
      portfolio: { title: 'Portfolio Adaptability', metricDelta: `${driftDiff >= 0 ? '+' : ''}${driftDiff}% Drift`, rating: portfolioRating, impactStatement: portfolioStatement },
      governance: { title: 'Oversight Calibration', metricDelta: isSupermajority ? 'Supermajority Enforced' : 'Quorum Intact', rating: govRating, impactStatement: govStatement },
      memory: { title: 'Memory Node Traversal', metricDelta: `${latencyDiff >= 0 ? '+' : ''}${latencyDiff}ms Latency`, rating: memoryRating, impactStatement: memoryStatement },
      certification: { title: 'Regulatory Compliance', metricDelta: `Score: ${watchdogScore}%`, rating: certRating, impactStatement: certStatement },
      stability: { title: 'Feedback Loop Stability', metricDelta: `${stabDiff >= 0 ? '+' : ''}${stabDiff} pts`, rating: stabilityRating, impactStatement: stabilityStatement }
    },
    overallVerdict
  };
}
