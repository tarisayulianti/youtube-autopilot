import { ExecutiveCouncilDB, ExecutiveScore } from './executive-types';

export function calculateExecutiveScores(db: ExecutiveCouncilDB): ExecutiveScore {
  const decisions = db.executive_decisions;
  const conflicts = db.executive_conflicts;
  const outcomes = db.executive_outcomes;

  // 1. Conflict Resolution Rate
  const totalConflicts = conflicts.length;
  const resolvedConflicts = conflicts.filter(c => c.resolved).length;
  const conflictResolutionRate = totalConflicts > 0 
    ? Math.round((resolvedConflicts / totalConflicts) * 100) 
    : 100;

  // 2. Executive Confidence
  let totalVoteConf = 0;
  let totalVotesCount = 0;
  decisions.forEach(dec => {
    dec.votes.forEach(vt => {
      totalVoteConf += vt.confidence;
      totalVotesCount++;
    });
  });
  const executiveConfidence = totalVotesCount > 0
    ? Math.round((totalVoteConf / totalVotesCount) * 10) / 10
    : 95.8;

  // 3. Executive Reliability
  // Starts at 97, drops based on active CRITICAL/HIGH conflicts and unresolved alerts
  const activeCriticalConflicts = conflicts.filter(c => !c.resolved && c.severity === 'CRITICAL').length;
  const activeHighConflicts = conflicts.filter(c => !c.resolved && c.severity === 'HIGH').length;
  const activeAlerts = db.governance_alerts.filter(a => !a.resolved).length;

  const reliabilityPenalty = (activeCriticalConflicts * 8) + (activeHighConflicts * 4) + (activeAlerts * 3);
  const executiveReliability = Math.max(50, Math.min(100, Math.round((98.5 - reliabilityPenalty) * 10) / 10));

  // 4. Decision Accuracy
  // Calculated from outcome variances & status
  let accuracySum = 0;
  let outcomeCount = 0;
  outcomes.forEach(out => {
    // If variance is positive or zero, actual met or exceeded projected. If negative, penalize
    const accuracy = out.variancePct >= 0 
      ? 100 
      : Math.max(0, 100 + out.variancePct);
    accuracySum += accuracy;
    outcomeCount++;
  });
  // Also account for success/failures
  const totalExecuted = decisions.filter(d => d.executed).length;
  const successfulDecisions = decisions.filter(d => d.executed && d.outcomeStatus === 'SUCCESS').length;
  const executionAccuracyBase = totalExecuted > 0 
    ? (successfulDecisions / totalExecuted) * 100 
    : 95.0;

  const decisionAccuracy = outcomeCount > 0
    ? Math.round(((accuracySum / outcomeCount) * 0.7 + executionAccuracyBase * 0.3) * 10) / 10
    : Math.round(executionAccuracyBase * 10) / 10;

  // 5. Executive Drift
  // Measured based on statistical shift of consensus score variance among decisions
  let driftValue = 4.2;
  if (decisions.length >= 2) {
    const sorted = [...decisions].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    const firstHalf = sorted.slice(0, Math.floor(sorted.length / 2));
    const secondHalf = sorted.slice(Math.floor(sorted.length / 2));
    const avg1 = firstHalf.reduce((sum, d) => sum + d.consensusScore, 0) / firstHalf.length;
    const avg2 = secondHalf.reduce((sum, d) => sum + d.consensusScore, 0) / secondHalf.length;
    driftValue = Math.min(30, Math.max(2.0, Math.round(Math.abs(avg1 - avg2) * 10) / 10));
  }

  // 6. Executive Stability
  // Highly stable means low drift and few active critical conflicts
  const stabilityPenalty = (driftValue * 1.5) + (activeCriticalConflicts * 10) + (activeHighConflicts * 5);
  const executiveStability = Math.max(40, Math.min(100, Math.round((99.0 - stabilityPenalty) * 10) / 10));

  // 7. Executive Governance Score
  const governanceScore = Math.max(0, Math.min(100, Math.round(
    (executiveReliability * 0.35) + 
    (executiveStability * 0.25) + 
    (conflictResolutionRate * 0.20) + 
    (executiveConfidence * 0.20)
  )));

  // 8. Overall AI CEO Score
  const overallCeoScore = Math.max(0, Math.min(100, Math.round(
    (governanceScore * 0.4) + 
    (decisionAccuracy * 0.4) + 
    (executiveReliability * 0.2)
  )));

  return {
    id: `exec-sc-${Date.now()}`,
    overallCeoScore,
    executiveConfidence: Math.min(100, executiveConfidence),
    executiveReliability,
    executiveStability,
    executiveDrift: driftValue,
    conflictResolutionRate,
    decisionAccuracy,
    governanceScore,
    timestamp: new Date().toISOString()
  };
}
