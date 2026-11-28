import { getMemoryDB } from './memory-db.js';
import { DecisionHistory, InstitutionalKnowledge, LessonsLearned } from './memory-types.js';

export interface RetrievalResult {
  matchedDecisions: DecisionHistory[];
  matchedLessons: LessonsLearned[];
  matchedKnowledge: InstitutionalKnowledge[];
  score: number; // overall lookup precision
}

export function searchExecutiveMemory(query: string, subsystem?: string): RetrievalResult {
  const db = getMemoryDB();
  const lowercaseQuery = query.toLowerCase();

  const isMatch = (str?: string) => {
    if (!str) return false;
    return str.toLowerCase().includes(lowercaseQuery);
  };

  const matchedDecisions = db.decision_history.filter(d => {
    const termMatch = isMatch(d.decisionName) || isMatch(d.reasoning) || d.tags.some(t => isMatch(t));
    const subsystemMatch = !subsystem || d.subsystem.toLowerCase() === subsystem.toLowerCase();
    return termMatch && subsystemMatch;
  });

  const matchedLessons = db.lessons_learned.filter(l => {
    return isMatch(l.title) || isMatch(l.description) || isMatch(l.whatWorked) || isMatch(l.whatFailed) || isMatch(l.whyItFailed) || isMatch(l.recommendedFutureBehavior);
  });

  const matchedKnowledge = db.institutional_knowledge.filter(k => {
    return isMatch(k.title) || isMatch(k.statement) || isMatch(k.knowledgeKey) || isMatch(k.category);
  });

  const totalHits = matchedDecisions.length + matchedLessons.length + matchedKnowledge.length;
  const score = totalHits > 0 ? Math.min(100, 75 + totalHits * 5) : 100; // reliability of index lookup is high on clean targets

  return {
    matchedDecisions,
    matchedLessons,
    matchedKnowledge,
    score
  };
}
