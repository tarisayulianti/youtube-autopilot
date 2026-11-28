import { aggregateOptimizationCandidates, AggregatedCandidate } from './candidate-aggregation-engine.js';
import { calculateStrategyPriorities, StrategyPriorityScorecard } from './strategy-priority-engine.js';
import { calculateRoiPriorities, RoiScorecard } from './roi-prioritization-engine.js';
import { detectStrategyConflicts, ConflictAuditResult } from './strategy-conflict-detector.js';
import { evaluateExecutionReadiness, ReadinessScorecard } from './execution-readiness-engine.js';

export interface CategoryAACertification {
  strategicValue: number;         // 0-100
  riskAwareness: number;          // 0-100
  governanceCompliance: number;   // 0-100
  historicalReliability: number;  // 0-100
  sandboxReadiness: number;       // 0-100
  overallScore: number;           // Average
  overallVerdict: 'CERTIFIED' | 'FAILED';
  failures: string[];
}

export interface StrategicQueueReport {
  timestamp: string;
  aggregatedCandidates: AggregatedCandidate[];
  priorities: StrategyPriorityScorecard[];
  roiMetrics: RoiScorecard[];
  conflictsAudit: ConflictAuditResult;
  readinessReview: ReadinessScorecard[];
  categoryAA: CategoryAACertification;
}

/**
 * Sweeps all self-optimization candidate assets, evaluates tradeoffs, and assigns global Category AA status.
 */
export function compileStrategicOrchestrationReport(): StrategicQueueReport {
  // 1. Collect all candidates
  const aggregatedCandidates = aggregateOptimizationCandidates();

  // Create a fast map of veto risk scores for ROI discount formulas
  const vetoMap: Record<string, number> = {};
  aggregatedCandidates.forEach(agg => {
    vetoMap[agg.candidate.candidateId] = agg.governanceLimits.vetoRiskScore;
  });

  // 2. Compute strategic priorities
  const priorities = calculateStrategyPriorities(aggregatedCandidates);

  // 3. Compute ROI models
  const roiMetrics = calculateRoiPriorities(aggregatedCandidates, vetoMap);

  // 4. Trace loop conflict matrices
  const conflictsAudit = detectStrategyConflicts(aggregatedCandidates);

  // 5. Evaluate overall execution readiness
  const readinessReview = evaluateExecutionReadiness(aggregatedCandidates);

  // 6. Compute Category AA Certification Dimensions:
  // - Strategic Value: mean of priority scores
  const avgPriority = priorities.reduce((sum, p) => sum + p.overallPriorityScore, 0) / priorities.length;
  const strategicValue = Math.round(avgPriority);

  // - Risk Awareness: 100 - (conflicts count * 12)
  const riskAwareness = Math.max(50, 100 - (conflictsAudit.conflicts.length * 10));

  // - Governance Compliance: percentage of ready / needs review vs total
  const readyCount = readinessReview.filter(r => r.overallReadiness !== 'BLOCKED').length;
  const governanceCompliance = Math.round((readyCount / readinessReview.length) * 100);

  // - Historical Reliability: average historical fidelity index
  const avgFidelity = aggregatedCandidates.reduce((sum, a) => sum + a.outcomeValidation.historicalFidelityPct, 0) / aggregatedCandidates.length;
  const historicalReliability = Math.round(avgFidelity);

  // - Sandbox Readiness: average final simulated stability scores
  const avgStability = aggregatedCandidates.reduce((sum, a) => sum + a.sandboxTelemetry.finalStabilityScore, 0) / aggregatedCandidates.length;
  const sandboxReadiness = Math.round(avgStability);

  // Calculate AA Formula
  // AA = (StrategicValue + RiskAwareness + GovernanceCompliance + HistoricalReliability + SandboxReadiness) / 5
  const overallScore = Math.round((strategicValue + riskAwareness + governanceCompliance + historicalReliability + sandboxReadiness) / 5);
  
  const failures: string[] = [];
  if (overallScore < 90) {
    failures.push(`Overall Category AA priority score of ${overallScore}% does not satisfy required 90% threshold.`);
  }

  const overallVerdict = overallScore >= 90 ? 'CERTIFIED' : 'FAILED';

  const categoryAA: CategoryAACertification = {
    strategicValue,
    riskAwareness,
    governanceCompliance,
    historicalReliability,
    sandboxReadiness,
    overallScore,
    overallVerdict,
    failures
  };

  return {
    timestamp: new Date().toISOString(),
    aggregatedCandidates,
    priorities,
    roiMetrics,
    conflictsAudit,
    readinessReview,
    categoryAA
  };
}
