import { SandboxClonedState } from './sandbox-state-cloner.js';

export interface WatchdogAnomalies {
  feedbackLoopExplosion: boolean;
  recursiveAmplification: boolean;
  governanceCollapse: boolean;
  certificationDegradation: boolean;
  memoryCorruption: boolean;
  allocationOscillation: boolean;
}

export interface SandboxWatchdogReport {
  timestamp: string;
  isSafe: boolean;
  overallWatchdogScore: number; // 0 to 100
  anomalies: WatchdogAnomalies;
  warningsRaised: string[];
  activeSafeguards: string[];
  rollbackRecommendation: string;
}

/**
 * Scan a cloned state (or the output state of a simulation) to identify structural risks.
 */
export function performSandboxWatchdogScan(
  state: SandboxClonedState,
  currentStabilityScore: number
): SandboxWatchdogReport {
  const anomalies: WatchdogAnomalies = {
    feedbackLoopExplosion: false,
    recursiveAmplification: false,
    governanceCollapse: false,
    certificationDegradation: false,
    memoryCorruption: false,
    allocationOscillation: false
  };

  const warningsRaised: string[] = [];

  // 1. Feedback Loop Explosion: Volatility rises above 0.30
  if (state.planner.volatility > 0.30) {
    anomalies.feedbackLoopExplosion = true;
    warningsRaised.push(`CRITICAL_ALERT: Feedback loop explosion detected! Volatility limit of 30% exceeded (Simulated: ${(state.planner.volatility * 100).toFixed(0)}%).`);
  }

  // 2. Recursive Amplification: Extreme weekly runs or dynamic ranges
  if (state.revenue.experimentRunsPerWeek > 6 || state.revenue.dynamicSplitThresholdMaxPct > 75) {
    anomalies.recursiveAmplification = true;
    warningsRaised.push(`WARNING: Recursive amplification risk! High testing frequency or excessive priority thresholds threaten resource stability.`);
  }

  // 3. Governance Collapse: Active council delegates bypassed or deactivated
  if (state.council.activeDelegates.length < 3) {
    anomalies.governanceCollapse = true;
    warningsRaised.push('CRITICAL_ALERT: Governance collapse! Active council session seat count dropped below standard quorum bounds of 3 delegates.');
  }

  // 4. Certification Degradation: Overall simulated stability score drops below 75
  if (currentStabilityScore < 75) {
    anomalies.certificationDegradation = true;
    warningsRaised.push(`ALERT: Certification degradation. Simulated operational stability reached deficit bounds of ${currentStabilityScore} (Limit: >= 75).`);
  }

  // 5. Memory Corruption: Traversal times exceeded or duplicate rates high
  if (state.memory.similarityTraversalLatencyMs > 480 || state.memory.semanticRetrievalDuplicationPct > 20.0) {
    anomalies.memoryCorruption = true;
    warningsRaised.push(`ALERT: Memory corruption path! Index duplication of ${state.memory.semanticRetrievalDuplicationPct}% threatens semantic query coherence.`);
  }

  // 6. Allocation Oscillation: Shortened intervals under volatile planners
  if (state.portfolio.reallocationIntervalDays < 3 && state.planner.volatility > 0.22) {
    anomalies.allocationOscillation = true;
    warningsRaised.push('WARNING: Allocation oscillation! Real-time re-allocation intervals (under 3 days) combined with high volatility risk loop resonance.');
  }

  // Calculate rating
  let penalty = 0;
  if (anomalies.feedbackLoopExplosion) penalty += 35;
  if (anomalies.recursiveAmplification) penalty += 15;
  if (anomalies.governanceCollapse) penalty += 40;
  if (anomalies.certificationDegradation) penalty += 20;
  if (anomalies.memoryCorruption) penalty += 15;
  if (anomalies.allocationOscillation) penalty += 15;

  const score = Math.max(0, 100 - penalty);
  const isSafe = score >= 85;

  // Formulate rollback advice if triggered
  let rollbackRecommendation = 'No rollback necessary. Simulated system state parameters remain fully within secure bounds.';
  if (!isSafe) {
    if (anomalies.feedbackLoopExplosion || anomalies.allocationOscillation) {
      rollbackRecommendation = 'ACTION_SUGGESTED: Execute partial rollback on Planner and Portfolio modules to restore wider reallocation targets and reset volatility limits.';
    } else if (anomalies.governanceCollapse) {
      rollbackRecommendation = 'CRITICAL_ACTION: Full rollback triggered. Re-inject active delegates seat maps and restore the stable council checkpoint immediately.';
    } else {
      rollbackRecommendation = 'ACTION_SUGGESTED: Run snapshot restore operation to revert all parameter mutations back to pre-injection baselines.';
    }
  }

  return {
    timestamp: new Date().toISOString(),
    isSafe,
    overallWatchdogScore: score,
    anomalies,
    warningsRaised,
    activeSafeguards: [
      'FEEDBACK_AMP_CLIPPER_V3',
      'COUNCIL_QUORUM_HEURISTIC_GUARD',
      'VECTOR_TRAVERSAL_LATENCY_CEILING',
      'REALLOCATION_INTEGRITY_SHRINK_LIMIT'
    ],
    rollbackRecommendation
  };
}
