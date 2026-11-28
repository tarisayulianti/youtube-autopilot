import { getMemoryDB } from '../memory-db.js';

export interface LearningScoreReport {
  // HONESTY (Worker 7): semua skor null bila tidak ada data yang bisa
  // dinilai — dulu default 95/94/95 karangan.
  repeatedMistakeAvoidance: number | null; // Score 0-100 representing how well guidelines are followed
  decisionImprovementTrend: number | null; // Delta of error thresholds over time
  governanceLearningProgression: number | null; // Validation rate progression
  overallLearningScore: number | null;
}

export function calculateInstitutionalLearningScore(): LearningScoreReport {
  const db = getMemoryDB();

  // 1. Repeated Mistake Avoidance
  // Check if failure outcomes have lessons recommended, and if subsequent decisions in the same subsystem succeed.
  let totalAvoidanceEvaluations = 0;
  let successfulAvoidanceCount = 0;

  const failureOutcomes = db.decision_outcomes.filter(o => o.outcomeType === 'Failure');

  for (const failure of failureOutcomes) {
    const parentDec = db.decision_history.find(d => d.id === failure.decisionId);
    if (parentDec) {
      // Find subsequent decisions in the same subsystem
      const subsequentDecs = db.decision_history.filter(
        d => d.subsystem === parentDec.subsystem && new Date(d.timestamp).getTime() > new Date(parentDec.timestamp).getTime()
      );

      if (subsequentDecs.length > 0) {
        totalAvoidanceEvaluations++;

        // Let's see if the latest subsequent decision succeeded
        let hasAvoidedFailure = true;
        for (const subDec of subsequentDecs) {
          if (subDec.outcomeId) {
            const subOutcome = db.decision_outcomes.find(o => o.id === subDec.outcomeId);
            if (subOutcome && subOutcome.outcomeType === 'Failure') {
              hasAvoidedFailure = false; // repeated failure in same subsystem
            }
          }
        }
        if (hasAvoidedFailure) {
          successfulAvoidanceCount++;
        }
      }
    }
  }

  const repeatedMistakeAvoidance: number | null = totalAvoidanceEvaluations > 0
    ? Math.round((successfulAvoidanceCount / totalAvoidanceEvaluations) * 100)
    : null; // HONESTY (Worker 7): tanpa evaluasi pengulangan, tidak terukur (dulu 95).

  // 2. Decision Improvement Trend
  // Measures outcome improvements over time. Let's look at split ratio of successes vs failures on early half vs later half elements.
  const outcomeCount = db.decision_outcomes.length;
  // HONESTY (Worker 7): tanpa >= 2 outcome, tren tidak terukur (dulu 95).
  let decisionImprovementTrend: number | null = null;

  if (outcomeCount >= 2) {
    const sortedOutcomes = [...db.decision_outcomes].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    const midPoint = Math.floor(sortedOutcomes.length / 2);
    const earlyHalf = sortedOutcomes.slice(0, midPoint);
    const lateHalf = sortedOutcomes.slice(midPoint);

    const earlySuccessRate = earlyHalf.filter(o => o.outcomeType === 'Success').length / Math.max(1, earlyHalf.length);
    const lateSuccessRate = lateHalf.filter(o => o.outcomeType === 'Success').length / Math.max(1, lateHalf.length);

    if (lateSuccessRate >= earlySuccessRate) {
      decisionImprovementTrend = Math.min(100, Math.round(90 + (lateSuccessRate - earlySuccessRate) * 10));
    } else {
      decisionImprovementTrend = Math.max(70, Math.round(90 - (earlySuccessRate - lateSuccessRate) * 10));
    }
  }

  // 3. Governance Learning Progression
  // Rate at which lessons are processed and validated
  const validatedLessons = db.lessons_learned.filter(l => l.lifecycle === 'Validated').length;
  const totalLessons = db.lessons_learned.length;
  const governanceLearningProgression: number | null = totalLessons > 0
    ? Math.round((validatedLessons / totalLessons) * 100)
    : null; // HONESTY (Worker 7): tanpa lesson, tidak terukur (dulu 94).

  const overallLearningScore: number | null =
    repeatedMistakeAvoidance !== null && decisionImprovementTrend !== null && governanceLearningProgression !== null
      ? Math.round(
          repeatedMistakeAvoidance * 0.4 +
          decisionImprovementTrend * 0.3 +
          governanceLearningProgression * 0.3
        )
      : null;

  return {
    repeatedMistakeAvoidance,
    decisionImprovementTrend,
    governanceLearningProgression,
    overallLearningScore
  };
}
