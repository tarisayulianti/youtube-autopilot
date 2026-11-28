export interface MemoryScoreInput {
  confidenceScore: number; // 0-100
  reliabilityScore: number; // 0-100
  freshnessScore: number; // 0-100
  impactScore: number; // 0-100
  frequencyScore: number; // 0-100
  evidenceCount: number;
}

export interface MemoryScoreOutput {
  confidenceScore: number;
  reliabilityScore: number;
  freshnessScore: number;
  impactScore: number;
  frequencyScore: number;
  priorityScore: number;
  overallMemoryScore: number;
}

export function calculateMemoryScores(input: MemoryScoreInput): MemoryScoreOutput {
  const conf = Math.min(100, Math.max(0, input.confidenceScore));
  const rel = Math.min(100, Math.max(0, input.reliabilityScore));
  const fresh = Math.min(100, Math.max(0, input.freshnessScore));
  const imp = Math.min(100, Math.max(0, input.impactScore));
  const freq = Math.min(100, Math.max(0, input.frequencyScore));

  // Priority Score: Weighted heavily towards Impact and Freshness
  const priorityScore = Math.round((imp * 0.4) + (fresh * 0.3) + (conf * 0.2) + (freq * 0.1));

  // Overall Memory Score: Balanced weighted formula
  const overallMemoryScore = Math.round(
    (conf * 0.25) +
    (rel * 0.25) +
    (imp * 0.20) +
    (fresh * 0.15) +
    (freq * 0.15)
  );

  return {
    confidenceScore: conf,
    reliabilityScore: rel,
    freshnessScore: fresh,
    impactScore: imp,
    frequencyScore: freq,
    priorityScore,
    overallMemoryScore
  };
}
