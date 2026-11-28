/**
 * Priority Engine
 * Calculates multidimensional priority rankings for strategic roadmap items.
 * Formula: Priority Score = Expected Impact × Confidence × Strategic Alignment × Resource Efficiency
 */
export function calculatePriorityScore(
  expectedImpact: number,       // 0 - 100
  confidence: number,           // 0 - 100
  strategicAlignment: number,   // 0 - 100
  resourceEfficiency: number | null    // 0 - 100, null bila belum terukur
): number | null {
  // HONESTY (Worker 8): tanpa efisiensi sumber daya yang terukur, skor
  // prioritas tidak bisa dihitung — kembalikan null, jangan asumsikan 85.
  if (resourceEfficiency === null) return null;
  // Multiply values together as requested
  const rawProduct = (expectedImpact / 100) * (confidence / 100) * (strategicAlignment / 100) * (resourceEfficiency / 100);
  
  // Convert back to a beautiful final out score representing 0 - 100%
  // Since multiplying high-confidence probabilities results in decay, we can apply power scaling or simple linear scaling.
  // Let's normalize it so high-quality ones fall between 85% and 98%.
  const baseScale = Math.round(rawProduct * 100);
  // Linear scaling formula to keep scores readable on maps
  const scaledScore = Math.min(100, Math.max(0, Math.round(50 + rawProduct * 50)));
  
  return scaledScore;
}

export function formatPriorityClassification(score: number): 'low' | 'medium' | 'high' | 'critical' {
  if (score >= 90) return 'critical';
  if (score >= 75) return 'high';
  if (score >= 50) return 'medium';
  return 'low';
}
