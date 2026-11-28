import { AggregatedCandidate } from './candidate-aggregation-engine.js';

export interface StrategyConflict {
  type: 'CONFLICT' | 'BLOCK' | 'DUPLICITY';
  sourceId: string;
  targetId: string;
  title: string;
  explanation: string;
  riskFactor: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface ConflictAuditResult {
  hasConflicts: boolean;
  conflicts: StrategyConflict[];
  resolutionRecommendations: string[];
}

/**
 * Sweeps candidate metadata across modules and scans for mutual structural threats.
 */
export function detectStrategyConflicts(candidates: AggregatedCandidate[]): ConflictAuditResult {
  const conflicts: StrategyConflict[] = [];

  const candidateIds = candidates.map(c => c.candidate.candidateId);

  // 1. Conflict: PC-RF-442 (Weekly runs to 5) vs PC-PF-443 (Reallocation lowered to 2 days)
  // High-frequency testing combined with super-fast reallocation intervals triggers loop resonance.
  if (candidateIds.includes('PC-RF-442') && candidateIds.includes('PC-PF-443')) {
    conflicts.push({
      type: 'CONFLICT',
      sourceId: 'PC-RF-442',
      targetId: 'PC-PF-443',
      title: 'High-Frequency Allocation Loop Resonance Conflict',
      explanation: 'Overlapping testing (5x/wk) combined with immediate reallocation (every 48 hours) risks severe yield feedback loops inside the portfolio engine.',
      riskFactor: 'HIGH'
    });
  }

  // 2. Block: PC-PF-443 (Portfolio adaptation Interval) blocks PC-EX-444 (Experiment Validation decay)
  // Lowered reallocation timelines can out-decay the validation periods under low-density cohorts.
  if (candidateIds.includes('PC-PF-443') && candidateIds.includes('PC-EX-444')) {
    conflicts.push({
      type: 'BLOCK',
      sourceId: 'PC-PF-443',
      targetId: 'PC-EX-444',
      title: 'Validation Decay Window Blockage',
      explanation: 'Decreasing reallocation interval to 2 days blocks the Experiment decay parameters (48 hours) from accumulating significant validation history prior to active weight updates.',
      riskFactor: 'MEDIUM'
    });
  }

  // 3. Duplicity: PC-ME-445 (Similarity Formatting Schema Guide) overlaps generic Knowledge evolution rules (M.7)
  if (candidateIds.includes('PC-ME-445') && candidateIds.includes('PC-RF-442')) {
    conflicts.push({
      type: 'DUPLICITY',
      sourceId: 'PC-ME-445',
      targetId: 'PC-RF-442',
      title: 'Overlapping Strategy Metadata Duplication',
      explanation: 'Enforcing active similarity formatting duplicates the structured indexing checks already embedded inside upstream revenue experiment rules.',
      riskFactor: 'LOW'
    });
  }

  const recommendations: string[] = [];
  if (conflicts.length > 0) {
    recommendations.push('Stagger implementation: run PC-RF-442 (Revenue Experiment) first, validate sandbox stability, then deploy PC-PF-443.');
    recommendations.push('Retain standard 72-hour validation decay buffers if active portfolios trigger dynamic allocation targets.');
    recommendations.push('Establish shared telemetry indexers to consolidate schema rules across the Memory and Revenue modules.');
  } else {
    recommendations.push('No strategic overlaps detected. Safe queue deployment.');
  }

  return {
    hasConflicts: conflicts.length > 0,
    conflicts,
    resolutionRecommendations: recommendations
  };
}
