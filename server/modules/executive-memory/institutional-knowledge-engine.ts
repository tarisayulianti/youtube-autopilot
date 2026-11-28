import { getMemoryDB, saveMemoryDB } from './memory-db.js';
import { InstitutionalKnowledge } from './memory-types.js';

export function synthesizeKnowledge(
  knowledgeKey: string,
  category: 'High CTR Patterns' | 'Failure Patterns' | 'Reliable Strategies' | 'Risk Signatures' | 'Governance Patterns',
  title: string,
  statement: string,
  associatedLessonIds: string[] = []
): InstitutionalKnowledge {
  const db = getMemoryDB();
  const id = `knw-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  // Check if key already exists to evolve evidenceBaseCount or update it (non-destructively)
  const existingIndex = db.institutional_knowledge.findIndex(k => k.knowledgeKey === knowledgeKey);
  
  if (existingIndex !== -1) {
    const existing = db.institutional_knowledge[existingIndex];
    existing.evidenceBaseCount += 1;
    existing.reliabilityScore = Math.min(100, existing.reliabilityScore + 2);
    existing.statement = statement; // update to reflect latest context
    existing.timestamp = new Date().toISOString();
    
    // Link Lesson -> Knowledge for each associated lesson
    for (const lId of associatedLessonIds) {
      const relId = `rel-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      db.memory_relationships.push({
        id: relId,
        sourceType: 'Lesson',
        sourceId: lId,
        targetType: 'Knowledge',
        targetId: existing.id,
        relationshipLabel: 'Lesson -> Knowledge',
        strengthPercent: 90
      });
    }

    saveMemoryDB(db);
    return existing;
  }

  const knowledge: InstitutionalKnowledge = {
    id,
    knowledgeKey,
    category,
    title,
    statement,
    evidenceBaseCount: associatedLessonIds.length || 1,
    reliabilityScore: 85,
    lifecycle: 'Active',
    timestamp: new Date().toISOString()
  };

  db.institutional_knowledge.unshift(knowledge);

  // Link Lesson -> Knowledge
  for (const lId of associatedLessonIds) {
    const relId = `rel-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    db.memory_relationships.push({
      id: relId,
      sourceType: 'Lesson',
      sourceId: lId,
      targetType: 'Knowledge',
      targetId: id,
      relationshipLabel: 'Lesson -> Knowledge',
      strengthPercent: 88
    });
  }

  saveMemoryDB(db);
  return knowledge;
}
