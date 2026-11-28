import { getMemoryDB, saveMemoryDB } from './memory-db.js';
import { MemoryScore } from './memory-types.js';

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

  const integrityFactor1 = totalDecisions > 0 ? (decsWithOutcomes / totalDecisions) * 100 : 95;
  const integrityFactor2 = decsWithOutcomes > 0 ? (decsWithLessons / decsWithOutcomes) * 100 : 95;
  const memoryIntegrity = Math.round(integrityFactor1 * 0.5 + integrityFactor2 * 0.5);

  // 2. Knowledge Quality
  const validatedKnowledge = db.institutional_knowledge.filter(k => k.lifecycle === 'Validated');
  const avgReliability = validatedKnowledge.length > 0 
    ? validatedKnowledge.reduce((sum, curr) => sum + curr.reliabilityScore, 0) / validatedKnowledge.length 
    : 94; // fallback high baseline
  const knowledgeQuality = Math.round(avgReliability);

  // 3. Lesson Accuracy
  const totalLessons = db.lessons_learned.length;
  const validatedLessons = db.lessons_learned.filter(l => l.lifecycle === 'Validated').length;
  const lessonAccuracy = totalLessons > 0 ? Math.round((validatedLessons / totalLessons) * 100) : 95;

  // 4. Retrieval Reliability
  // Check for broken links as penalty
  const brokenLinks = db.memory_watchdog_events.filter(e => e.eventType === 'BROKEN_RELATIONSHIP' && !e.resolved).length;
  const retrievalReliability = Math.max(70, 98 - brokenLinks * 4);

  // 5. Build Overall Score
  const overallScore = Math.round(
    memoryIntegrity * 0.25 +
    knowledgeQuality * 0.25 +
    lessonAccuracy * 0.25 +
    retrievalReliability * 0.25
  );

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
