export interface ConsistencyReport {
  contradictionDetected: boolean;
  contradictions: string[];
  continuityVerified: boolean;
  warnings: string[];
}

export function verifyCertificationConsistency(categories: { category: string; score: number; status: string }[]): ConsistencyReport {
  const contradictions: string[] = [];
  const warnings: string[] = [];

  // Check 1: Score & Status mismatch
  categories.forEach(cat => {
    if (cat.score >= 90 && cat.status === 'FAILED') {
      contradictions.push(`Contradiction in ${cat.category}: Score is high (${cat.score}%), but marked as FAILED.`);
    }
    if (cat.score < 80 && cat.status === 'CERTIFIED') {
      contradictions.push(`Contradiction in ${cat.category}: Score is sub-standard (${cat.score}%), but marked as CERTIFIED.`);
    }
  });

  // Check 2: Variance Check (Sudden severe drift check)
  const lowScoring = categories.filter(c => c.score < 85);
  if (lowScoring.length > 3) {
    warnings.push(`Cognitive volatility detected: multiple categories (${lowScoring.length}) show score fatigue.`);
  }

  return {
    contradictionDetected: contradictions.length > 0,
    contradictions,
    continuityVerified: contradictions.length === 0,
    warnings
  };
}
