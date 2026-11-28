import { getMemoryDB, saveMemoryDB } from './memory-db.js';
import { MemoryScore } from './memory-types.js';

/**
 * K4 — TIDAK ADA skor karangan di file ini.
 *
 * DULU: pada DB memori kosong fungsi ini mengarang angka tinggi:
 * integrityFactor 95/95, knowledgeQuality 94, lessonAccuracy 95,
 * retrievalReliability 98 — sehingga memori yang belum pernah
 * mencatat apa pun tampak nyaris sempurna.
 *
 * SEKARANG: tiap skor = null bila tidak ada data yang benar-benar
 * mengukurnya (null = "belum ada data", bukan 0):
 * - memoryIntegrity: null bila tidak ada keputusan, atau tidak ada
 *   keputusan yang punya outcome (kedua faktornya harus terukur).
 * - knowledgeQuality: null bila tidak ada knowledge 'Validated'.
 * - lessonAccuracy: null bila belum ada lesson.
 * - retrievalReliability: null bila belum ada satu pun watchdog
 *   event (tidak ada yang pernah mengawasi retrieval). Bila ada
 *   event, rubrik tetap 98 dikurangi 4 per broken link belum selesai.
 * - overallScore: null bila salah satu komponennya null.
 */
export function calculateExecutiveMemoryScores(): MemoryScore {
  const db = getMemoryDB();

  // 1. Memory Integrity (completeness of mapping)
  // Check how many decisions have outcomes and trace lessons
  const totalDecisions = db.decision_history.length;
  let decsWithOutcomes = 0;
  let decsWithLessons = 0;

  for (const dec of db.decision_history) {
    if (dec.outcomeId) {
      decsWithOutcomes++;
      const hasLesson = db.lessons_learned.some(l => l.associatedOutcomeId === dec.outcomeId);
      if (hasLesson) decsWithLessons++;
    }
  }

  const integrityFactor1: number | null = totalDecisions > 0 ? (decsWithOutcomes / totalDecisions) * 100 : null;
  const integrityFactor2: number | null = decsWithOutcomes > 0 ? (decsWithLessons / decsWithOutcomes) * 100 : null;
  const memoryIntegrity: number | null = (integrityFactor1 !== null && integrityFactor2 !== null)
    ? Math.round(integrityFactor1 * 0.5 + integrityFactor2 * 0.5)
    : null;

  // 2. Knowledge Quality — null bila tidak ada knowledge 'Validated'
  const validatedKnowledge = db.institutional_knowledge.filter(k => k.lifecycle === 'Validated');
  const knowledgeQuality: number | null = validatedKnowledge.length > 0
    ? Math.round(validatedKnowledge.reduce((sum, curr) => sum + curr.reliabilityScore, 0) / validatedKnowledge.length)
    : null;

  // 3. Lesson Accuracy — null bila belum ada lesson
  const totalLessons = db.lessons_learned.length;
  const validatedLessons = db.lessons_learned.filter(l => l.lifecycle === 'Validated').length;
  const lessonAccuracy: number | null = totalLessons > 0 ? Math.round((validatedLessons / totalLessons) * 100) : null;

  // 4. Retrieval Reliability
  // Check for broken links as penalty — null bila belum ada satu pun
  // watchdog event (tidak ada yang pernah mengawasi retrieval).
  const brokenLinks = db.memory_watchdog_events.filter(e => e.eventType === 'BROKEN_RELATIONSHIP' && !e.resolved).length;
  const retrievalReliability: number | null = db.memory_watchdog_events.length > 0
    ? Math.max(70, 98 - brokenLinks * 4)
    : null;

  // 5. Build Overall Score — null bila salah satu komponennya null
  const overallScore: number | null = (
    memoryIntegrity !== null &&
    knowledgeQuality !== null &&
    lessonAccuracy !== null &&
    retrievalReliability !== null
  ) ? Math.round(
    memoryIntegrity * 0.25 +
    knowledgeQuality * 0.25 +
    lessonAccuracy * 0.25 +
    retrievalReliability * 0.25
  ) : null;

  const scoreRecord: MemoryScore = {
    id: `msc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    memoryIntegrity,
    knowledgeQuality,
    lessonAccuracy,
    retrievalReliability,
    overallScore
  };

  db.memory_scores.unshift(scoreRecord);
  saveMemoryDB(db);
  return scoreRecord;
}
