import { compareStreamVsMemory, ComparisonUnit } from './stream-vs-memory-comparator.js';
import { calculateTruthConsensus, TruthConsensusReport } from './truth-consensus-engine.js';
import { reconcileMemoryDrift, DriftAnomaly } from './memory-drift-reconciler.js';
import { validateLineage, LineageReport } from './lineage-validation-engine.js';
import { executeReconciliationDecisions, CorrectiveAction } from './reconciliation-decision-engine.js';
import { monitorTruthWatchdog, WatchdogStatus } from './governance-truth-watchdog.js';

export interface MemoryReconciliationPayload {
  timestamp: string;
  comparisons: ComparisonUnit[];
  consensusMetrics: TruthConsensusReport;
  driftAnomalies: DriftAnomaly[];
  lineageReports: LineageReport[];
  correctiveActions: CorrectiveAction[];
  watchdogStatus: WatchdogStatus;
  reconciliationCycleStatus: 'STABLE_SYNCHRONIZED' | 'DRIFT_DETECTED' | 'CONFLICT_RESOLUTION_ACTIVE';
}

/**
 * Triggers all sub-engines to compile the composite memory reconciliation and truth alignment payload.
 */
export function compileReconciliationReport(): MemoryReconciliationPayload {
  const comparisons = compareStreamVsMemory();
  const consensusMetrics = calculateTruthConsensus();
  const driftAnomalies = reconcileMemoryDrift();
  const lineageReports = validateLineage();
  const correctiveActions = executeReconciliationDecisions();
  const watchdogStatus = monitorTruthWatchdog();

  let reconciliationCycleStatus: 'STABLE_SYNCHRONIZED' | 'DRIFT_DETECTED' | 'CONFLICT_RESOLUTION_ACTIVE' = 'STABLE_SYNCHRONIZED';

  if (consensusMetrics.overallTruthScore < 75) {
    reconciliationCycleStatus = 'CONFLICT_RESOLUTION_ACTIVE';
  } else if (consensusMetrics.divergenceIndex > 15) {
    reconciliationCycleStatus = 'DRIFT_DETECTED';
  }

  return {
    timestamp: new Date().toISOString(),
    comparisons,
    consensusMetrics,
    driftAnomalies,
    lineageReports,
    correctiveActions,
    watchdogStatus,
    reconciliationCycleStatus
  };
}
