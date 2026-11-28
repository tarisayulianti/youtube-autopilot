/**
 * Confidence Decay Engine
 * Implements exponential/finitary freshness-aware weight degradation.
 */

/**
 * Calculates the decay coefficient based on the age of the record.
 * Freshness Weighting intervals:
 * - 0 - 30 days = 1.0
 * - 31 - 90 days = 0.7
 * - 91 - 180 days = 0.4
 * - 181 - 365 days = 0.2
 * - Older than 365 days = 0.1
 * 
 * @param dateStr ISO date string of creation or modification
 * @returns decay multiplier between 0.1 and 1.0
 */
export function calculateDecayCoefficient(dateStr: string): number {
  try {
    const recordTime = new Date(dateStr).getTime();
    if (isNaN(recordTime)) return 1.0;

    const diffMs = Date.now() - recordTime;
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (diffDays <= 30) {
      return 1.0;
    } else if (diffDays <= 90) {
      return 0.7;
    } else if (diffDays <= 180) {
      return 0.4;
    } else if (diffDays <= 365) {
      return 0.2;
    } else {
      return 0.1;
    }
  } catch (err) {
    console.error('[Confidence Decay] Error calculating decay coefficient:', err);
    return 1.0;
  }
}

/**
 * Decay aware confidence scores.
 * Multiplies original confidence scores with the decay coefficient.
 */
export function applyDecayToConfidence(originalConfidence: number, dateStr: string): number {
  const coefficient = calculateDecayCoefficient(dateStr);
  const decayed = originalConfidence * coefficient;
  // Return fixed to two decimal points
  return parseFloat(decayed.toFixed(2));
}

/**
 * Calculates the average freshness ratio (0-100) based on age list of patterns.
 * K4 — null bila tidak ada pola sama sekali (dulu: 100 — "segar" tanpa data).
 */
export function calculateOverallFreshnessRatio(dates: string[]): number | null {
  if (dates.length === 0) return null;
  
  const sumCoefficients = dates.reduce((acc, date) => {
    return acc + calculateDecayCoefficient(date);
  }, 0);

  const averageRatio = (sumCoefficients / dates.length) * 100;
  return Math.round(averageRatio);
}
