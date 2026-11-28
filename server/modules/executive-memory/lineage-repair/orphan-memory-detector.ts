import { getMemoryDB } from '../memory-db.js';

export interface OrphanReport {
  orphanDecisions: { id: string; name: string; reason: string }[];
  orphanOutcomes: { id: string; decisionId: string; reason: string }[];
  orphanLessons: { id: string; title: string; outcomeId: string; reason: string }[];
  orphanKnowledgeNodes: { id: string; title: string; reason: string }[];
  brokenRelationships: { id: string; label: string; issue: string }[];
  brokenLineageChains: { rootDecisionId: string; rootDecisionName: string; brokenAt: string; description: string }[];
}

export function detectOrphanMemories(): OrphanReport {
  const db = getMemoryDB();
  const orphanDecisions: { id: string; name: string; reason: string }[] = [];
  const orphanOutcomes: { id: string; decisionId: string; reason: string }[] = [];
  const orphanLessons: { id: string; title: string; outcomeId: string; reason: string }[] = [];
  const orphanKnowledgeNodes: { id: string; title: string; reason: string }[] = [];
  const brokenRelationships: { id: string; label: string; issue: string }[] = [];
  const brokenLineageChains: { rootDecisionId: string; rootDecisionName: string; brokenAt: string; description: string }[] = [];

  const decisionsMap = new Map(db.decision_history.map(d => [d.id, d]));
  const outcomesMap = new Map(db.decision_outcomes.map(o => [o.id, o]));
  const lessonsMap = new Map(db.lessons_learned.map(l => [l.id, l]));
  const knowledgeMap = new Map(db.institutional_knowledge.map(k => [k.id, k]));

  // 1. Detect Orphan Decisions
  for (const dec of db.decision_history) {
    if (dec.outcomeId && !outcomesMap.has(dec.outcomeId)) {
      orphanDecisions.push({
        id: dec.id,
        name: dec.decisionName,
        reason: `References missing outcome: ${dec.outcomeId}`
      });
    } else if (!dec.outcomeId) {
      // Check if subsequent outcomes link back to this decision, resolving potential orphanhood
      const matchingOutcome = db.decision_outcomes.find(o => o.decisionId === dec.id);
      if (!matchingOutcome) {
        // Abandoned decision with no outcomes
        orphanDecisions.push({
          id: dec.id,
          name: dec.decisionName,
          reason: `No outcome mapped or linked to this decision`
        });
      }
    }
  }

  // 2. Detect Orphan Outcomes
  for (const outcome of db.decision_outcomes) {
    if (!decisionsMap.has(outcome.decisionId)) {
      orphanOutcomes.push({
        id: outcome.id,
        decisionId: outcome.decisionId,
        reason: `Belongs to missing parent decision ID: ${outcome.decisionId}`
      });
    }
  }

  // 3. Detect Orphan Lessons
  for (const lesson of db.lessons_learned) {
    if (!outcomesMap.has(lesson.associatedOutcomeId)) {
      orphanLessons.push({
        id: lesson.id,
        title: lesson.title,
        outcomeId: lesson.associatedOutcomeId,
        reason: `References non-existent outcome ID: ${lesson.associatedOutcomeId}`
      });
    }
  }

  // 4. Detect Orphan Knowledge Nodes (Knowledge statements that don't have relationships with lessons)
  const connectedKnowledgeIds = new Set<string>();
  for (const rel of db.memory_relationships) {
    if (rel.sourceType === 'Knowledge') connectedKnowledgeIds.add(rel.sourceId);
    if (rel.targetType === 'Knowledge') connectedKnowledgeIds.add(rel.targetId);
  }

  for (const knw of db.institutional_knowledge) {
    if (!connectedKnowledgeIds.has(knw.id)) {
      orphanKnowledgeNodes.push({
        id: knw.id,
        title: knw.title || knw.statement,
        reason: `Disconnected Node: Knowledge node has zero defined links to lessons or outcomes`
      });
    }
  }

  // 5. Detect Broken Relationships (relationship elements with missing entities)
  for (const rel of db.memory_relationships) {
    let sourceExists = false;
    let targetExists = false;

    if (rel.sourceType === 'Decision') sourceExists = decisionsMap.has(rel.sourceId);
    else if (rel.sourceType === 'Outcome') sourceExists = outcomesMap.has(rel.sourceId);
    else if (rel.sourceType === 'Lesson') sourceExists = lessonsMap.has(rel.sourceId);
    else if (rel.sourceType === 'Knowledge') sourceExists = knowledgeMap.has(rel.sourceId);

    if (rel.targetType === 'Decision') targetExists = decisionsMap.has(rel.targetId);
    else if (rel.targetType === 'Outcome') targetExists = outcomesMap.has(rel.targetId);
    else if (rel.targetType === 'Lesson') targetExists = lessonsMap.has(rel.targetId);
    else if (rel.targetType === 'Knowledge') targetExists = knowledgeMap.has(rel.targetId);

    if (!sourceExists || !targetExists) {
      brokenRelationships.push({
        id: rel.id,
        label: rel.relationshipLabel,
        issue: `Broken Link: Source (${rel.sourceType} ${rel.sourceId} - Exists: ${sourceExists}) -> Target (${rel.targetType} ${rel.targetId} - Exists: ${targetExists})`
      });
    }
  }

  // 6. Detect Broken Lineage Chains
  // A complete lineage chain: Decision -> Outcome -> Lesson -> Knowledge Node.
  for (const dec of db.decision_history) {
    const outcome = db.decision_outcomes.find(o => o.decisionId === dec.id || dec.outcomeId === o.id);
    if (!outcome) {
      brokenLineageChains.push({
        rootDecisionId: dec.id,
        rootDecisionName: dec.decisionName,
        brokenAt: 'Outcome',
        description: `Decision has no outcome established.`
      });
      continue;
    }

    const lesson = db.lessons_learned.find(l => l.associatedOutcomeId === outcome.id);
    if (!lesson) {
      brokenLineageChains.push({
        rootDecisionId: dec.id,
        rootDecisionName: dec.decisionName,
        brokenAt: 'Lesson',
        description: `Outcome '${outcome.outcomeType}' mapped, but no retrospective Lesson exists.`
      });
      continue;
    }

    // Check if a relationship to key knowledge node exists
    const hasKnowledgeRelation = db.memory_relationships.some(
      r => r.sourceId === lesson.id && r.sourceType === 'Lesson' && r.targetType === 'Knowledge'
    );
    if (!hasKnowledgeRelation) {
      brokenLineageChains.push({
        rootDecisionId: dec.id,
        rootDecisionName: dec.decisionName,
        brokenAt: 'Knowledge',
        description: `Lesson parsed successfully, but lacks synthesis pathway links to an Institutional Knowledge node.`
      });
    }
  }

  return {
    orphanDecisions,
    orphanOutcomes,
    orphanLessons,
    orphanKnowledgeNodes,
    brokenRelationships,
    brokenLineageChains
  };
}
