import { compareStreamVsMemory } from './stream-vs-memory-comparator.js';

export interface TruthConsensusReport {
  streamAccuracyAlignment: number; // 0 to 100
  memoryFidelityScore: number; // 0 to 100
  divergenceIndex: number; // 0 to 100
  overallTruthScore: number; // 0 to 100
  consensusState: 'RESOLUTE_TRUTH' | 'VIRTUAL_ALIGNMENT' | 'MINOR_DIVERGENCY' | 'SCHISM_RISK';
}

/**
 * Quantifies mathematical consistency score across the live stream and compressed schemas.
 */
export function calculateTruthConsensus(): TruthConsensusReport {
  const comparisons = compareStreamVsMemory();

  // Evaluate alignment
  const matchedCount = comparisons.filter(c => c.verdict === 'MATCHED').length;
  const conflictCount = comparisons.filter(c => c.verdict === 'CONFLICT').length;
  const driftCount = comparisons.filter(c => c.verdict === 'MEMORY_DRIFT').length;

  const total = comparisons.length || 1;

  // Stream Accuracy Alignment
  const streamAccuracyAlignment = Math.round(((matchedCount * 1.0 + (total - matchedCount - conflictCount) * 0.5) / total) * 100);

  // Memory Fidelity Score
  const memoryFidelityScore = Math.round(
    comparisons.reduce((acc, c) => acc + c.confidenceScore, 0) / total
  );

  // Divergence Index
  const divergenceIndex = Math.min(100, Math.round(((conflictCount * 45 + driftCount * 25) / total)));

  // Overall truth score integrates alignment and fidelity while penalizing divergence
  const overallTruthScore = Math.max(0, Math.min(100, Math.round((streamAccuracyAlignment * 0.4 + memoryFidelityScore * 0.6) - divergenceIndex * 0.5)));

  let consensusState: 'RESOLUTE_TRUTH' | 'VIRTUAL_ALIGNMENT' | 'MINOR_DIVERGENCY' | 'SCHISM_RISK' = 'RESOLUTE_TRUTH';
  if (overallTruthScore < 70) {
    consensusState = 'SCHISM_RISK';
  } else if (overallTruthScore < 85) {
    consensusState = 'MINOR_DIVERGENCY';
  } else if (overallTruthScore < 95) {
    consensusState = 'VIRTUAL_ALIGNMENT';
  }

  return {
    streamAccuracyAlignment,
    memoryFidelityScore,
    divergenceIndex,
    overallTruthScore,
    consensusState
  };
}
