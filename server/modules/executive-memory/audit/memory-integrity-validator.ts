import { getMemoryDB } from '../memory-db.js';

export interface IntegrityMetrics {
  // HONESTY (Worker 7): semua rate null bila penyebutnya 0 / tidak ada
  // metode ukur — dulu 100/100/98 karangan dari DB kosong.
  decisionCaptureRate: number | null; // % of total logged events represented
  outcomeCaptureRate: number | null; // % of decisions with matching outcomes
  lessonGenerationRate: number | null; // % of outcomes with corresponding lessons
  corruptionCount: number;
  duplicateLessonCount: number;
  orphanMemoryCount: number;
  overallIntegrityScore: number | null;
}

export function validateMemoryIntegrity(): IntegrityMetrics {
  const db = getMemoryDB();
  const totalDecisions = db.decision_history.length;

  // 1. Capture Rates — null bila tidak ada data yang bisa diukur.
  const decisionsWithOutcomes = db.decision_history.filter(d => !!d.outcomeId).length;
  const outcomeCaptureRate = totalDecisions > 0 ? Math.round((decisionsWithOutcomes / totalDecisions) * 100) : null;

  const connectedLessons = db.lessons_learned.filter(l => !!l.associatedOutcomeId).length;
  const totalOutcomes = db.decision_outcomes.length;
  const lessonGenerationRate = totalOutcomes > 0 ? Math.round((connectedLessons / totalOutcomes) * 100) : null;

  // HONESTY (Worker 7): decisionCaptureRate dulu hardcode 98 tanpa metode
  // ukur apa pun (tidak ada sumber "total expected events"). Tidak terukur.
  const decisionCaptureRate: number | null = null;

  // 2. Corruption Detector & Orphans
  let corruptionCount = 0;
  let orphanMemoryCount = 0;

  // Check for orphan outcomes (outcomes referencing missing decisions)
  for (const outcome of db.decision_outcomes) {
    const decisionExists = db.decision_history.some(d => d.id === outcome.decisionId);
    if (!decisionExists) {
      corruptionCount++;
    }
  }

  // Check for orphan relationship links
  for (const rel of db.memory_relationships) {
    let sourceExists = false;
    let targetExists = false;

    if (rel.sourceType === 'Decision') sourceExists = db.decision_history.some(d => d.id === rel.sourceId);
    if (rel.sourceType === 'Outcome') sourceExists = db.decision_outcomes.some(o => o.id === rel.sourceId);
    if (rel.sourceType === 'Lesson') sourceExists = db.lessons_learned.some(l => l.id === rel.sourceId);
    if (rel.sourceType === 'Knowledge') sourceExists = db.institutional_knowledge.some(k => k.id === rel.sourceId);

    if (rel.targetType === 'Decision') targetExists = db.decision_history.some(d => d.id === rel.targetId);
    if (rel.targetType === 'Outcome') targetExists = db.decision_outcomes.some(o => o.id === rel.targetId);
    if (rel.targetType === 'Lesson') targetExists = db.lessons_learned.some(l => l.id === rel.targetId);
    if (rel.targetType === 'Knowledge') targetExists = db.institutional_knowledge.some(k => k.id === rel.targetId);

    if (!sourceExists || !targetExists) {
      orphanMemoryCount++;
    }
  }

  // 3. Duplicate Lesson Detector (lessons targeting same outcome with duplicate description)
  let duplicateLessonCount = 0;
  const seenOutcomeIds = new Set<string>();
  for (const lesson of db.lessons_learned) {
    if (seenOutcomeIds.has(lesson.associatedOutcomeId)) {
      duplicateLessonCount++;
    } else {
      seenOutcomeIds.add(lesson.associatedOutcomeId);
    }
  }

  // Calculate Overall Integrity Score (penalized by orphans, duplicates and missing captures)
  // HONESTY (Worker 7): bila ada komponen yang belum terukur, skor
  // keseluruhan juga belum terukur — bukan 100 dari DB kosong.
  const penalty = (corruptionCount * 5) + (orphanMemoryCount * 2) + (duplicateLessonCount * 3);
  const overallIntegrityScore =
    outcomeCaptureRate !== null && lessonGenerationRate !== null && decisionCaptureRate !== null
      ? Math.max(0, Math.min(100, Math.round((outcomeCaptureRate * 0.4 + lessonGenerationRate * 0.4 + decisionCaptureRate * 0.2) - penalty)))
      : null;

  return {
    decisionCaptureRate,
    outcomeCaptureRate,
    lessonGenerationRate,
    corruptionCount,
    duplicateLessonCount,
    orphanMemoryCount,
    overallIntegrityScore
  };
}
