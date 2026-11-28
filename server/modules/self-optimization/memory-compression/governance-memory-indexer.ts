import { compressGovernanceMemory, MemoryUnit } from './memory-compression-engine.js';

export interface MemoryIndexLayer {
  layerId: 'SHORT_TERM' | 'MID_TERM' | 'LONG_TERM';
  layerLabel: string;
  description: string;
  retainedUnitsCount: number;
  criticalRatioAverage: number;
  units: MemoryUnit[];
}

export interface StructuredMemoryIndex {
  indexedAt: string;
  totalIndexWeight: number;
  layers: {
    shortTerm: MemoryIndexLayer;
    midTerm: MemoryIndexLayer;
    longTerm: MemoryIndexLayer;
  };
}

/**
 * Distributes processed memory units into three dynamic historical layers to avoid buffer overflow.
 */
export function buildMemoryIndex(): StructuredMemoryIndex {
  const allUnits = compressGovernanceMemory();

  // Partition units
  const shortTermUnits = allUnits.filter(u => u.id.includes('M13') || u.type === 'WARNING');
  const midTermUnits = allUnits.filter(u => u.id.includes('M10') || u.id.includes('M12') || u.type === 'DECISION');
  const longTermUnits = allUnits.filter(u => u.id.includes('M3') || u.id.includes('HIST') || u.type === 'PATTERN');

  const calculateAvgWeight = (subset: MemoryUnit[]): number => {
    if (subset.length === 0) return 0;
    return Math.round(subset.reduce((acc, u) => acc + u.weight, 0) / subset.length);
  };

  const shortTerm: MemoryIndexLayer = {
    layerId: 'SHORT_TERM',
    layerLabel: 'High-Frequency Stream Buffers',
    description: 'Maintains rapid real-time telemetry inputs, active drift indications, and watchdog firewall states.',
    retainedUnitsCount: shortTermUnits.length,
    criticalRatioAverage: calculateAvgWeight(shortTermUnits),
    units: shortTermUnits
  };

  const midTerm: MemoryIndexLayer = {
    layerId: 'MID_TERM',
    layerLabel: 'Tactical Consensus Memories',
    description: 'Tracks council resolutions, recommendations, and approval-gate results spanning prior iterations.',
    retainedUnitsCount: midTermUnits.length,
    criticalRatioAverage: calculateAvgWeight(midTermUnits),
    units: midTermUnits
  };

  const longTerm: MemoryIndexLayer = {
    layerId: 'LONG_TERM',
    layerLabel: 'Strategic Architectural Baselines',
    description: 'Holds permanent simulation configurations, structural baselines, and meta-learning paradigms.',
    retainedUnitsCount: longTermUnits.length,
    criticalRatioAverage: calculateAvgWeight(longTermUnits),
    units: longTermUnits
  };

  const totalIndexWeight = Math.round(
    (shortTerm.criticalRatioAverage + midTerm.criticalRatioAverage + longTerm.criticalRatioAverage) / 3
  );

  return {
    indexedAt: new Date().toISOString(),
    totalIndexWeight,
    layers: {
      shortTerm,
      midTerm,
      longTerm
    }
  };
}
