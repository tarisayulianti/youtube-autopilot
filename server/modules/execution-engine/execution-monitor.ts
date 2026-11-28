import { getExecutionDB, saveExecutionDB } from './execution-db.js';
import { ExecutionMetrics, ExecutionAction } from './execution-types.js';

/**
 * updateRunningMetrics
 * Re-evaluates current queue, approvals, lift, and accuracy metrics for live reporting.
 */
export function updateRunningMetrics(): ExecutionMetrics {
  const db = getExecutionDB();
  const acts = db.execution_actions || [];

  // 1. Group status metrics
  let pending = 0;
  let approved = 0;
  let executing = 0;
  let completed = 0;
  let rejected = 0;
  let failed = 0;

  let totalGainSum = 0;
  let actualGainSum = 0;
  let matchedCompletedCount = 0;

  acts.forEach(a => {
    switch (a.status) {
      case 'pending': pending++; break;
      case 'approved': approved++; break;
      case 'executing': executing++; break;
      case 'completed': completed++; break;
      case 'rejected': rejected++; break;
      case 'failed': failed++; break;
    }

    if (a.status === 'completed' && a.actualLift !== undefined) {
      totalGainSum += a.expectedLift;
      actualGainSum += a.actualLift;
      matchedCompletedCount++;
    }
  });

  // 2. Calculated Ratios
  // K4 — null bila belum ada data (0 action diproses/ditutup), bukan
  // default karangan (dulu: successRate 95, approvalRate 88).
  const processedCount = completed + failed;
  const successRate = processedCount > 0 ? Math.round((completed / processedCount) * 100) : null;

  const totalClosedRequests = approved + completed + rejected;
  const approvalsCount = approved + completed; 
  const approvalRate = totalClosedRequests > 0 ? Math.round((approvalsCount / totalClosedRequests) * 100) : null;

  // 3. Predicted Vs Actual Lift accuracy error (100 - absolute delta error ratio)
  // K4 — null bila belum ada action selesai yang terukur (dulu: 92).
  let executionAccuracy: number | null = null;
  if (matchedCompletedCount > 0) {
    let accuracySumFraction = 0;
    acts.forEach(a => {
      if (a.status === 'completed' && a.actualLift !== undefined && a.expectedLift > 0) {
        const errorPct = Math.abs(a.expectedLift - a.actualLift) / a.expectedLift;
        accuracySumFraction += Math.max(0, 1 - errorPct);
      }
    });
    executionAccuracy = Math.round((accuracySumFraction / matchedCompletedCount) * 100);
  }

  // 4. Compute overall execution reliability score
  // K4 — null bila salah satu komponennya null (dulu: dihitung dari default).
  const executionReliabilityScore =
    successRate !== null && executionAccuracy !== null
      ? Math.round(
          successRate * 0.5 +
          executionAccuracy * 0.3 +
          (failed > 0 ? Math.max(50, 100 - failed * 10) : 100) * 0.2
        )
      : null;

  // 5. Autopilot Confidence Score
  // K4 — null bila salah satu komponennya null.
  const autopilotConfidenceScore =
    executionReliabilityScore !== null && approvalRate !== null
      ? Math.round(
          executionReliabilityScore * 0.4 +
          approvalRate * 0.4 +
          (pending === 0 ? 100 : Math.max(60, 100 - pending * 5)) * 0.2
        )
      : null;

  // K4 — null bila belum ada action selesai yang terukur
  // (dulu: default karangan 14.6 / 14.9).
  const avgPredictedLift =
    matchedCompletedCount > 0 ? parseFloat((totalGainSum / matchedCompletedCount).toFixed(1)) : null;

  const avgActualLift =
    matchedCompletedCount > 0 ? parseFloat((actualGainSum / matchedCompletedCount).toFixed(1)) : null;

  const compiled: ExecutionMetrics = {
    successRate,
    approvalRate,
    executionAccuracy,
    avgPredictedLift,
    avgActualLift,
    executionReliabilityScore,
    autopilotConfidenceScore,
    totalPending: pending,
    totalApproved: approved,
    totalExecuting: executing,
    totalCompleted: completed,
    totalRejected: rejected,
    totalFailed: failed,
    lastUpdated: new Date().toISOString()
  };

  db.execution_metrics = compiled;
  saveExecutionDB(db);
  return compiled;
}
