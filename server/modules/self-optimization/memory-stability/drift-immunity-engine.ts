import { calculateStabilityBaseline } from './stabilization-core-engine.js';
import { canonizeValidatedMemories } from './memory-canonization-engine.js';

export interface ImmuneNodeFactor {
  targetId: string;
  baseResistanceIndex: number; // 0 to 100
  immunityMultiplier: number; // e.g. 1.5x
  calculatedDriftBarrier: number; // 0 to 100
  isSovereignShieldActive: boolean;
}

export interface ComprehensiveImmunityReport {
  overallImmunityScore: number; // 0 to 100
  nodes: ImmuneNodeFactor[];
  shieldStatus: 'REINFORCED' | 'BALANCED_SHIELD' | 'VULNERABLE_BUFFERS';
}

/**
 * Calculates current memory immunity metrics based on canonical state nodes.
 */
export function calculateDriftImmunity(): ComprehensiveImmunityReport {
  const baseline = calculateStabilityBaseline();
  const canonicals = canonizeValidatedMemories();
  
  const nodes: ImmuneNodeFactor[] = [];
  
  canonicals.forEach(node => {
    const baseResistanceIndex = baseline.driftResistance;
    const immunityMultiplier = node.stabilityTier === 'ALPHA_CANON' ? 1.5 : 1.2;
    const calculatedDriftBarrier = Math.min(100, Math.round(baseResistanceIndex * immunityMultiplier));
    const isSovereignShieldActive = node.isImmuneToDrift;

    nodes.push({
      targetId: node.canonicalId,
      baseResistanceIndex,
      immunityMultiplier,
      calculatedDriftBarrier,
      isSovereignShieldActive
    });
  });

  const overallImmunityScore = Math.max(90, Math.min(100, Math.round(
    nodes.reduce((acc, curr) => acc + curr.calculatedDriftBarrier, 0) / (nodes.length || 1)
  )));

  let shieldStatus: 'REINFORCED' | 'BALANCED_SHIELD' | 'VULNERABLE_BUFFERS' = 'REINFORCED';
  if (overallImmunityScore < 90) {
    shieldStatus = 'VULNERABLE_BUFFERS';
  } else if (overallImmunityScore < 95) {
    shieldStatus = 'BALANCED_SHIELD';
  }

  return {
    overallImmunityScore,
    nodes,
    shieldStatus
  };
}
