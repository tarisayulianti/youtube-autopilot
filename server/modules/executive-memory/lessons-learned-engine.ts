import { getMemoryDB, saveMemoryDB } from './memory-db.js';
import { LessonsLearned } from './memory-types.js';

export function createLessonLearned(
  title: string,
  description: string,
  associatedOutcomeId: string,
  whatWorked: string,
  whatFailed: string,
  whyItFailed: string,
  recommendedFutureBehavior: string
): LessonsLearned {
  const db = getMemoryDB();
  const id = `les-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  
  const lesson: LessonsLearned = {
    id,
    title,
    description,
    associatedOutcomeId,
    whatWorked,
    whatFailed,
    whyItFailed,
    recommendedFutureBehavior,
    lifecycle: 'Active',
    confidenceScore: 90,
    timestamp: new Date().toISOString()
  };

  db.lessons_learned.unshift(lesson);

  // Link Outcome -> Lesson
  const relId = `rel-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  db.memory_relationships.push({
    id: relId,
    sourceType: 'Outcome',
    sourceId: associatedOutcomeId,
    targetType: 'Lesson',
    targetId: id,
    relationshipLabel: 'Outcome -> Lesson',
    strengthPercent: 95
  });

  saveMemoryDB(db);
  return lesson;
}

export function validateLesson(lessonId: string, rating: number): void {
  const db = getMemoryDB();
  const idx = db.lessons_learned.findIndex(l => l.id === lessonId);
  if (idx !== -1) {
    db.lessons_learned[idx].lifecycle = 'Validated';
    db.lessons_learned[idx].confidenceScore = Math.min(100, db.lessons_learned[idx].confidenceScore + rating);
    saveMemoryDB(db);
  }
}
