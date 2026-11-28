import { aggregateOptimizationCandidates, AggregatedCandidate } from '../strategy-orchestrator/candidate-aggregation-engine.js';

export interface StrategyPackage {
  packageId: string;
  name: string;
  description: string;
  members: string[]; // List of candidateIds (e.g. ['PC-RF-442', 'PC-ME-445'])
  strategicCoherence: number; // 0-100 (aligned goals vs contradictory parameters)
  conflictFreedom: number; // 0-100 (reduced conflicts)
}

/**
 * Groups raw/aggregated candidates into multi-variant strategic packages.
 */
export function buildStrategyPackages(): StrategyPackage[] {
  const aggregated = aggregateOptimizationCandidates();
  const cIds = aggregated.map(a => a.candidate.candidateId);

  // Package Alpha: Focused on Revenue Growth and Core Context Preservation
  const alphaMembers = cIds.filter(id => id === 'PC-RF-442' || id === 'PC-ME-445');
  // Package Beta: Focused on Drift Stabilization and Experiment Refinements
  const betaMembers = cIds.filter(id => id === 'PC-PF-443' || id === 'PC-EX-444');
  // Package Gamma: High-yield Aggressive Sweep (combines conflicting active reallocators)
  const gammaMembers = cIds.filter(id => id === 'PC-RF-442' || id === 'PC-PF-443');
  // Package Delta: Low-Profile Conservative Maintenance
  const deltaMembers = cIds.filter(id => id === 'PC-EX-444' || id === 'PC-ME-445');

  return [
    {
      packageId: 'ALPHA',
      name: 'Strategy Alpha: Revenue & Context Preservation Block',
      description: 'Combines algorithmic high-frequency revenue experimentation with deep semantic scaling. Optimized for high ROI and quick payback cycles.',
      members: alphaMembers.length > 0 ? alphaMembers : ['PC-RF-442', 'PC-ME-445'],
      strategicCoherence: 95, // Highly complementary
      conflictFreedom: 98 // Zero known high-hazard conflict overlaps
    },
    {
      packageId: 'BETA',
      name: 'Strategy Beta: Defensive Drift & Experiment Calibration',
      description: 'Regulates dynamic capital allocation drift thresholds while shortening latency loops. Designed for system-wide capital stabilization.',
      members: betaMembers.length > 0 ? betaMembers : ['PC-PF-443', 'PC-EX-444'],
      strategicCoherence: 88, // Coherent structural reform package
      conflictFreedom: 75 // Mild validation decay block warnings
    },
    {
      packageId: 'GAMMA',
      name: 'Strategy Gamma: Aggressive System-Wide Acceleration',
      description: 'Combines heavy dynamic portfolio shifts with fast experiment loops. Powerful projection capacity but induces high-frequency feedback risks.',
      members: gammaMembers.length > 0 ? gammaMembers : ['PC-RF-442', 'PC-PF-443'],
      strategicCoherence: 70, // Contradictory frequency thresholds
      conflictFreedom: 40 // Triggers High-Frequency Loop Resonance
    },
    {
      packageId: 'DELTA',
      name: 'Strategy Delta: Conservative Maintenance & Decay Optimization',
      description: 'Ensures background index sanity, database formatting preservation, and minor experiment validation corrections. Low ROI but near-zero risk.',
      members: deltaMembers.length > 0 ? deltaMembers : ['PC-EX-444', 'PC-ME-445'],
      strategicCoherence: 90, // Both are passive/low-frequency repairs
      conflictFreedom: 100 // Perfectly isolated; immune to structural interference
    }
  ];
}
