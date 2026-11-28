import { compileGovernanceStreamReport } from '../governance-stream/governance-stream.js';

export interface MemoryUnit {
  id: string;
  type: 'INSIGHT' | 'PATTERN' | 'WARNING' | 'DECISION';
  weight: number; // 0-100
  confidence: number; // 0-100
  source_links: string[];
}

/**
 * Compresses raw governance stream outputs (M.3 -> M.13) into discrete, highly packed intelligence tokens.
 */
export function compressGovernanceMemory(): MemoryUnit[] {
  const streamReport = compileGovernanceStreamReport();
  const memoryUnits: MemoryUnit[] = [];

  // Compress stream metrics and signals
  if (streamReport.activeFeed.length > 0) {
    // Group candidate-level logs into single pattern memory
    const candidatesGrouped = streamReport.activeFeed.filter(e => e.sourceModule === 'M3_CANDIDATE');
    if (candidatesGrouped.length > 0) {
      memoryUnits.push({
        id: 'MEM-M3-CANDIDATES-FOLD',
        type: 'PATTERN',
        weight: 85,
        confidence: 94,
        source_links: candidatesGrouped.map(e => e.id)
      });
    }

    // Group council simulator logs
    const councilGrouped = streamReport.activeFeed.filter(e => e.sourceModule === 'M10_COUNCIL');
    if (councilGrouped.length > 0) {
      memoryUnits.push({
        id: 'MEM-M10-COUNCIL-STRIATION',
        type: 'INSIGHT',
        weight: 78,
        confidence: 91,
        source_links: councilGrouped.map(e => e.id)
      });
    }

    // Group warnings and drifts
    const alertGrouped = streamReport.driftIndicators.filter(d => d.protectiveActionNeeded);
    if (alertGrouped.length > 0) {
      memoryUnits.push({
        id: 'MEM-M13-DRIFT-WARNING-MATRIX',
        type: 'WARNING',
        weight: 92,
        confidence: 95,
        source_links: alertGrouped.map(d => d.metricId)
      });
    }

    // Compress approval ledger actions
    const approvalGrouped = streamReport.activeFeed.filter(e => e.sourceModule === 'M12_APPROVAL');
    if (approvalGrouped.length > 0) {
      memoryUnits.push({
        id: 'MEM-M12-LEDGER-DECISIONS',
        type: 'DECISION',
        weight: 97,
        confidence: 98,
        source_links: approvalGrouped.map(e => e.id)
      });
    }
  }

  // Ensure fallback memories exist to represent continuous long-term historical seeds
  if (memoryUnits.length === 0) {
    memoryUnits.push(
      {
        id: 'MEM-HIST-STABILITY-BASELINE',
        type: 'PATTERN',
        weight: 70,
        confidence: 90,
        source_links: ['SYS-BASE-01']
      },
      {
        id: 'MEM-HIST-DECISION-LINEAGE',
        type: 'DECISION',
        weight: 95,
        confidence: 97,
        source_links: ['SYS-LOCKED-01']
      }
    );
  }

  return memoryUnits;
}
