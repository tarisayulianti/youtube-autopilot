import { getMemoryDB } from '../memory-db.js';

export interface LineageLink {
  decisionId: string;
  decisionName: string;
  outcomeId?: string;
  outcomeType?: string;
  lessonId?: string;
  lessonTitle?: string;
  knowledgeId?: string;
  knowledgeTitle?: string;
  isFullyCompliant: boolean;
}

export interface LineageReport {
  traceableChains: LineageLink[];
  lineageAdherenceRatio: number; // Percentage of nodes possessing historical lineages
  disconnectedNodesCount: number;
}

export function traceKnowledgeLineage(): LineageReport {
  const db = getMemoryDB();
  const traceableChains: LineageLink[] = [];
  let disconnectedNodesCount = 0;

  // Track knowledge nodes to check coverage
  const coveredKnowledgeIds = new Set<string>();

  for (const dec of db.decision_history) {
    const chain: LineageLink = {
      decisionId: dec.id,
      decisionName: dec.decisionName,
      isFullyCompliant: false
    };

    if (dec.outcomeId) {
      const outcome = db.decision_outcomes.find(o => o.id === dec.outcomeId);
      if (outcome) {
        chain.outcomeId = outcome.id;
        chain.outcomeType = outcome.outcomeType;

        // Trace to Lesson
        const lesson = db.lessons_learned.find(l => l.associatedOutcomeId === outcome.id);
        if (lesson) {
          chain.lessonId = lesson.id;
          chain.lessonTitle = lesson.title;

          // Trace to Knowledge Node via memory relationships
          const rel = db.memory_relationships.find(
            r => r.sourceType === 'Lesson' && r.sourceId === lesson.id && r.targetType === 'Knowledge'
          );

          if (rel) {
            const knowledgeNode = db.institutional_knowledge.find(k => k.id === rel.targetId);
            if (knowledgeNode) {
              chain.knowledgeId = knowledgeNode.id;
              chain.knowledgeTitle = knowledgeNode.title;
              chain.isFullyCompliant = true;
              coveredKnowledgeIds.add(knowledgeNode.id);
            }
          }
        }
      }
    }

    traceableChains.push(chain);
  }

  // Count unreferenced/disconnected knowledge nodes
  for (const k of db.institutional_knowledge) {
    if (!coveredKnowledgeIds.has(k.id)) {
      disconnectedNodesCount++;
    }
  }

  const compliantChains = traceableChains.filter(c => c.isFullyCompliant).length;
  const lineageAdherenceRatio = traceableChains.length > 0
    ? Math.round((compliantChains / traceableChains.length) * 100)
    : 100;

  return {
    traceableChains,
    lineageAdherenceRatio,
    disconnectedNodesCount
  };
}
