import { compressGovernanceMemory, MemoryUnit } from './memory-compression-engine.js';
import { executeSemanticFolding, FoldedPattern } from './semantic-folding-engine.js';
import { distillInsights, DistilledInsight } from './insight-distiller.js';
import { buildMemoryIndex, StructuredMemoryIndex } from './governance-memory-indexer.js';
import { monitorCompressionHealth, CompressionHealthReport } from './compression-health-monitor.js';

export interface CompressedGovernanceMemoryPayload {
  timestamp: string;
  retainedMemoryUnits: MemoryUnit[];
  semanticFolds: FoldedPattern[];
  distilledInsights: DistilledInsight[];
  memoryIndex: StructuredMemoryIndex;
  healthMetrics: CompressionHealthReport;
  compactionStatus: 'OPTIMIZED' | 'STABLE_EVALUATION' | 'DENSE_FLUID_DRIFT';
}

/**
 * Triggers all sub-engines to compile the composite condensed memory graph.
 */
export function compileCompressedMemory(): CompressedGovernanceMemoryPayload {
  const retainedMemoryUnits = compressGovernanceMemory();
  const semanticFolds = executeSemanticFolding();
  const distilledInsights = distillInsights();
  const memoryIndex = buildMemoryIndex();
  const healthMetrics = monitorCompressionHealth();

  let compactionStatus: 'OPTIMIZED' | 'STABLE_EVALUATION' | 'DENSE_FLUID_DRIFT' = 'OPTIMIZED';
  if (healthMetrics.overMergeRisk !== 'LOW') {
    compactionStatus = 'DENSE_FLUID_DRIFT';
  } else if (healthMetrics.compressionRatioPct < 40) {
    compactionStatus = 'STABLE_EVALUATION';
  }

  return {
    timestamp: new Date().toISOString(),
    retainedMemoryUnits,
    semanticFolds,
    distilledInsights,
    memoryIndex,
    healthMetrics,
    compactionStatus
  };
}
