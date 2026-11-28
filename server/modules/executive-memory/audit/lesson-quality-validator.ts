import { getMemoryDB } from '../memory-db.js';

export interface LessonQualityMetrics {
  averageConfidence: number;
  validationRatio: number; // % of lessons validated
  applicableRatio: number; // % of lessons with non-empty actionable guidelines
  expiredLessonCount: number; // lessons over 30 days and not validated or deprecated
  overallQualityScore: number;
}

export function validateLessonQuality(): LessonQualityMetrics {
  const db = getMemoryDB();
  const totalLessons = db.lessons_learned.length;

  if (totalLessons === 0) {
    return {
      averageConfidence: 100,
      validationRatio: 100,
      applicableRatio: 100,
      expiredLessonCount: 0,
      overallQualityScore: 100
    };
  }

  // 1. Average Confidence
  const averageConfidence = Math.round(
    db.lessons_learned.reduce((acc, l) => acc + l.confidenceScore, 0) / totalLessons
  );

  // 2. Validation Ratio
  const validatedCount = db.lessons_learned.filter(l => l.lifecycle === 'Validated').length;
  const validationRatio = Math.round((validatedCount / totalLessons) * 100);

  // 3. Actionable applicability
  const applicableCount = db.lessons_learned.filter(l => {
    return l.recommendedFutureBehavior && l.recommendedFutureBehavior.trim().length > 10;
  }).length;
  const applicableRatio = Math.round((applicableCount / totalLessons) * 100);

  // 4. Experation / Decay handling
  // Lessons older than 14 days that have not been validated/archived trigger potential decay flags
  let expiredLessonCount = 0;
  const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;
  for (const lesson of db.lessons_learned) {
    const age = Date.now() - new Date(lesson.timestamp).getTime();
    if (age > FOURTEEN_DAYS_MS && lesson.lifecycle === 'Active') {
      expiredLessonCount++;
    }
  }

  // Calculate overall score (quality balance score)
  const penalty = expiredLessonCount * 3;
  const overallQualityScore = Math.max(0, Math.min(100, Math.round(
    (averageConfidence * 0.3 + validationRatio * 0.3 + applicableRatio * 0.4) - penalty
  )));

  return {
    averageConfidence,
    validationRatio,
    applicableRatio,
    expiredLessonCount,
    overallQualityScore
  };
}
