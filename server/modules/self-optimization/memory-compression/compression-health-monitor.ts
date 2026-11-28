import { compileGovernanceStreamReport } from '../governance-stream/governance-stream.js';
import { compressGovernanceMemory } from './memory-compression-engine.js';
import { executeSemanticFolding } from './semantic-folding-engine.js';

export interface CompressionHealthReport {
  timestamp: string;
  originalPayloadBytes: number;
  compressedPayloadBytes: number;
  compressionRatioPct: number;
  entropyRetentionPct: number;
  overMergeRisk: 'LOW' | 'WARNING' | 'CRITICAL';
  memoryIntegrityScore: number; // 0 to 100
  lostSignalsCount: number;
  isLosslessIntact: boolean;
}

/**
 * Audit checks to verify the state representation does not omit structural or dangerous anomalies.
 */
export function monitorCompressionHealth(): CompressionHealthReport {
  const streamReport = compileGovernanceStreamReport();
  const rawEventsCount = streamReport.activeFeed.length;
  const compressedUnits = compressGovernanceMemory();
  const foldedPatterns = executeSemanticFolding();

  // Calculate simulated weights and bytes representation
  const originalPayloadBytes = rawEventsCount * 256; // approximate 256 bytes per raw JSON event
  const compressedPayloadBytes = Math.max(128, compressedUnits.length * 110 + foldedPatterns.length * 90);

  const compressionRatioPct = Math.round((1 - (compressedPayloadBytes / originalPayloadBytes)) * 100);

  // Analyze if there are unmapped warnings or critical faults that might get lost in over-merging
  const criticalRawCount = streamReport.activeFeed.filter(e => e.severity === 'CRITICAL').length;
  const criticalCompressedCount = compressedUnits.filter(u => u.type === 'WARNING').length;

  let overMergeRisk: 'LOW' | 'WARNING' | 'CRITICAL' = 'LOW';
  let memoryIntegrityScore = 99;
  let lostSignalsCount = 0;

  if (criticalRawCount > 0 && criticalCompressedCount === 0) {
    overMergeRisk = 'CRITICAL';
    memoryIntegrityScore = 75;
    lostSignalsCount = criticalRawCount;
  } else if (rawEventsCount > 20 && compressedUnits.length < 2) {
    overMergeRisk = 'WARNING';
    memoryIntegrityScore = 88;
  }

  return {
    timestamp: new Date().toISOString(),
    originalPayloadBytes,
    compressedPayloadBytes,
    compressionRatioPct: Math.min(98, Math.max(10, compressionRatioPct)),
    entropyRetentionPct: Math.max(80, 100 - lostSignalsCount * 5),
    overMergeRisk,
    memoryIntegrityScore,
    lostSignalsCount,
    isLosslessIntact: lostSignalsCount === 0
  };
}
