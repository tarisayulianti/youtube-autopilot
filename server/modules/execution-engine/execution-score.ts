import { getExecutionDB } from './execution-db.js';
import { updateRunningMetrics } from './execution-monitor.js';

export interface ExecutionReadinessLobe {
  score: number;
  queueReliability: number;
  executionReliability: number;
  approvalStability: number;
  actionSuccessRate: number;
  // 29 Nov 2026 — null bila tidak ada pending action yang risikonya bisa
  // diukur (dulu default karangan 12).
  executionRiskIndex: number | null;
}

/**
 * auditExecutionReadiness
 * Compiles simulated or tracked execution telemetry logs to output an Execution Readiness Lobe rating.
 * K4 — null bila metrik eksekusi belum bisa dihitung (belum ada action
 * yang diproses): jangan mengarang skor kesiapan dari default.
 */
export function auditExecutionReadiness(): ExecutionReadinessLobe | null {
  let metrics = getExecutionDB().execution_metrics;
  if (!metrics) {
    metrics = updateRunningMetrics();
  }

  // K4 — tanpa successRate / reliability / approvalRate yang nyata,
  // tidak ada skor kesiapan yang bisa dihitung.
  if (
    metrics.successRate === null ||
    metrics.executionReliabilityScore === null ||
    metrics.approvalRate === null
  ) {
    return null;
  }

  // Calculate detailed parameters
  const actionSuccessRate = metrics.successRate;
  const executionReliability = metrics.executionReliabilityScore;
  const approvalStability = metrics.approvalRate;

  // Queue reliability is high if queue is processing and not stalled or congested
  const pendingCount = metrics.totalPending;
  const queueReliability = Math.round(Math.min(100, Math.max(0, 100 - pendingCount * 4)));

  // Risk calculation: weighted risks of pending tasks (lower index is better/safer)
  // 29 Nov 2026 — null bila tidak ada pending action (dulu default karangan 12).
  const db = getExecutionDB();
  const activeActions = db.execution_actions || [];
  let avgRisk: number | null = null;
  const pendingActions = activeActions.filter(a => a.status === 'pending');
  if (pendingActions.length > 0) {
    const totalRisk = pendingActions.reduce((acc, obj) => acc + obj.risk, 0);
    avgRisk = Math.round(totalRisk / pendingActions.length);
  }
  const executionRiskIndex = avgRisk;

  // Combine into a singular composite Execution Readiness index
  // (tanpa penalti risiko bila tidak ada risiko terukur)
  const score = Math.round(
    actionSuccessRate * 0.25 +
    executionReliability * 0.25 +
    approvalStability * 0.25 +
    queueReliability * 0.25 -
    (executionRiskIndex !== null && executionRiskIndex > 30 ? (executionRiskIndex - 30) * 0.3 : 0)
  );

  return {
    score: Math.min(100, Math.max(0, score)),
    queueReliability,
    executionReliability,
    approvalStability,
    actionSuccessRate,
    executionRiskIndex
  };
}
