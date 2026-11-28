import { calculateTruthConsensus } from './truth-consensus-engine.js';
import { reconcileMemoryDrift } from './memory-drift-reconciler.js';
import { validateLineage } from './lineage-validation-engine.js';

export type ReconciliationDecision = 'RECONCILED' | 'REQUIRES_ADJUSTMENT' | 'ROLLBACK_MEMORY_UNIT' | 'STREAM_PRIORITY_OVERRIDE';

export interface CorrectiveAction {
  targetMemoryId: string;
  decision: ReconciliationDecision;
  reason: string;
  reconciliationInstruction: string;
}

/**
 * Determines final executive action parameters required to maintain strict system truth alignment.
 */
export function executeReconciliationDecisions(): CorrectiveAction[] {
  const consensus = calculateTruthConsensus();
  const driftAnomalies = reconcileMemoryDrift();
  const lineageReports = validateLineage();

  const correctiveActions: CorrectiveAction[] = [];

  // Check for orphan nodes
  const orphanNodes = lineageReports.filter(l => l.isOrphan);
  orphanNodes.forEach(orphan => {
    correctiveActions.push({
      targetMemoryId: orphan.targetMemoryId,
      decision: 'ROLLBACK_MEMORY_UNIT',
      reason: 'No traceable telemetry records link back to this compiled memory node.',
      reconciliationInstruction: `Purge memory node ${orphan.targetMemoryId} from compiled index during next cycle.`
    });
  });

  // Check for critical drift anomalies
  const criticalAnomalies = driftAnomalies.filter(a => a.severity === 'CRITICAL');
  criticalAnomalies.forEach(anomaly => {
    correctiveActions.push({
      targetMemoryId: 'M14_MEMORY_COMPRESSED_GRAPH',
      decision: 'STREAM_PRIORITY_OVERRIDE',
      reason: `Severe memory distortion or missing event: ${anomaly.description}`,
      reconciliationInstruction: `Overrule M.14 compressed index; force immediate system fallback to original raw M.13 telemetry stream.`
    });
  });

  // Default adjust suggestion if consensus has minor divergency
  if (consensus.overallTruthScore < 90 && correctiveActions.length === 0) {
    correctiveActions.push({
      targetMemoryId: 'M14_COMPRESSION_ENGINE_SLIDER',
      decision: 'REQUIRES_ADJUSTMENT',
      reason: 'System truth alignment index slipped below nominal threshold.',
      reconciliationInstruction: 'Reduce memory compaction multiplier to 1.5x to increase signal-to-noise fidelity.'
    });
  }

  // If everything is completely aligned and consensus is pristine
  if (correctiveActions.length === 0) {
    correctiveActions.push({
      targetMemoryId: 'ALL_SYSTEM_MEMORIES',
      decision: 'RECONCILED',
      reason: 'Live stream telemetry and compressed governance memory nodes are 100% synchronized.',
      reconciliationInstruction: 'Maintain existing compaction ratios. Status fully verified.'
    });
  }

  return correctiveActions;
}
