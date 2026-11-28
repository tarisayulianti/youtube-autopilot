import { calculateTruthConsensus } from './truth-consensus-engine.js';
import { executeReconciliationDecisions } from './reconciliation-decision-engine.js';

export interface WatchdogStatus {
  isRawStreamAuthoritative: boolean;
  isFalseMemoryTakeoverPrevented: boolean;
  compressionBiasDetected: boolean;
  watchdogActionActive: boolean;
  mitigationStatement: string;
}

/**
 * Monitors and mitigates AI hallucination or over-compaction taking precedence over raw facts.
 */
export function monitorTruthWatchdog(): WatchdogStatus {
  const consensus = calculateTruthConsensus();
  const decisions = executeReconciliationDecisions();

  const isConflictHigh = consensus.overallTruthScore < 75 || consensus.divergenceIndex > 40;
  const hasStreamOverride = decisions.some(d => d.decision === 'STREAM_PRIORITY_OVERRIDE');

  const isRawStreamAuthoritative = isConflictHigh || hasStreamOverride;
  const isFalseMemoryTakeoverPrevented = isConflictHigh;
  const compressionBiasDetected = consensus.divergenceIndex > 25;
  const watchdogActionActive = isRawStreamAuthoritative || compressionBiasDetected;

  let mitigationStatement = 'WATCHDOG: Memory structures are operating well within nominal limits. System state is highly aligned.';
  
  if (isRawStreamAuthoritative) {
    mitigationStatement = 'WATCHDOG TRIGGERED: Raw stream priority enforced! Blocking potential compressed memory distortion or hallucinated baselines from driving AI CEO decision pathways.';
  } else if (compressionBiasDetected) {
    mitigationStatement = 'WATCHDOG WARNING: Compression bias warning active. Memory distillation shows minor drift from original event streams.';
  }

  return {
    isRawStreamAuthoritative,
    isFalseMemoryTakeoverPrevented,
    compressionBiasDetected,
    watchdogActionActive,
    mitigationStatement
  };
}
