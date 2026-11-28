import { getMemoryDB } from '../../executive-memory/memory-db.js';

export interface MemoryImpactResult {
  hasOrphans: boolean;
  brokenLineageCount: number;
  orphanIds: string[];
  totalExperimentNodes: number;
  score: number;
  details: string[];
}

export function auditMemoryImpact(): MemoryImpactResult {
  const memDb = getMemoryDB();
  const details: string[] = [];
  const orphanIds: string[] = [];
  let brokenLineageCount = 0;

  // Track all experiment-related IDs in executive memory to verify trace linkages
  const decisionIds = new Set(memDb.decision_history.map(d => d.id));
  const outcomeIds = new Set(memDb.decision_outcomes.map(o => o.id));
  const lessonIds = new Set(memDb.lessons_learned.map(l => l.id));
  const knowledgeIds = new Set(memDb.institutional_knowledge.map(k => k.id));

  let totalExperimentNodes = 0;

  // Let's audit active links
  memDb.decision_history.forEach(dec => {
    if (dec.id.includes('-exp-')) {
      totalExperimentNodes++;
      // A decision should point to an outcome
      if (dec.outcomeId && !outcomeIds.has(dec.outcomeId)) {
        brokenLineageCount++;
        orphanIds.push(dec.id);
        details.push(`Memory Trace Link Error: Decision [${dec.id}] links to non-existent Outcome [${dec.outcomeId}].`);
      }
    }
  });

  memDb.decision_outcomes.forEach(out => {
    if (out.id.includes('-exp-')) {
      totalExperimentNodes++;
      // An outcome should have a back-reference or a forward lesson relationship
      if (out.decisionId && !decisionIds.has(out.decisionId)) {
        brokenLineageCount++;
        orphanIds.push(out.id);
        details.push(`Memory Trace Link Error: Outcome [${out.id}] points to non-existent Decision [${out.decisionId}].`);
      }
    }
  });

  // Verify memory relationship table mappings to ensure zero orphans
  let unlinkedRelationships = 0;
  memDb.memory_relationships.forEach(rel => {
    if (rel.id.includes('-exp-')) {
      totalExperimentNodes++;
      let sourceFound = false;
      let targetFound = false;

      if (rel.sourceType === 'Decision') sourceFound = decisionIds.has(rel.sourceId);
      if (rel.sourceType === 'Outcome') sourceFound = outcomeIds.has(rel.sourceId);
      if (rel.sourceType === 'Lesson') sourceFound = lessonIds.has(rel.sourceId);
      if (rel.sourceType === 'Knowledge') sourceFound = knowledgeIds.has(rel.sourceId);

      if (rel.targetType === 'Decision') targetFound = decisionIds.has(rel.targetId);
      if (rel.targetType === 'Outcome') targetFound = outcomeIds.has(rel.targetId);
      if (rel.targetType === 'Lesson') targetFound = lessonIds.has(rel.targetId);
      if (rel.targetType === 'Knowledge') targetFound = knowledgeIds.has(rel.targetId);

      if (!sourceFound || !targetFound) {
        unlinkedRelationships++;
        brokenLineageCount++;
        details.push(`Relationship Trace Error: Link '${rel.id}' points between missing entities: Source [${rel.sourceId}: ${sourceFound}], Target [${rel.targetId}: ${targetFound}].`);
      }
    }
  });

  const hasOrphans = brokenLineageCount > 0;
  const score = Math.max(0, 100 - (brokenLineageCount * 10));

  if (!hasOrphans) {
    details.push("Memory trace audits complete: Zero orphan nodes or memory alignment gaps detected in the Executive Memory Layer.");
  } else {
    details.push(`Detected ${brokenLineageCount} memory lineage anomalies across promoted experimental learning streams.`);
  }

  return {
    hasOrphans,
    brokenLineageCount,
    orphanIds,
    totalExperimentNodes,
    score,
    details
  };
}
