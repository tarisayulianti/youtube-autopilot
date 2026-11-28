import { getMemoryDB, saveMemoryDB } from './memory-db.js';
import { DecisionHistory, DecisionOutcome, ExecutiveMemory } from './memory-types.js';

export function recordDecision(
  decisionName: string,
  reasoning: string,
  subsystem: string,
  confidence: number,
  tags: string[] = []
): DecisionHistory {
  const db = getMemoryDB();
  const id = `dec-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const newDecision: DecisionHistory = {
    id,
    decisionName,
    reasoning,
    subsystem,
    timestamp: new Date().toISOString(),
    confidence,
    tags
  };

  db.decision_history.unshift(newDecision);

  // Also create a master physical ExecutiveMemory record
  const memoryId = `mem-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const memory: ExecutiveMemory = {
    id: memoryId,
    title: `Decision record: ${decisionName}`,
    description: `Subsystem: ${subsystem}. Reasoning: ${reasoning}`,
    subsystem,
    timestamp: newDecision.timestamp,
    lifecycle: 'Active',
    evidenceStrengthScore: 80, // base initial score
    confidenceScore: confidence,
    metadata: { decisionId: id, tags }
  };

  db.executive_memories.unshift(memory);
  saveMemoryDB(db);

  return newDecision;
}

export function recordOutcome(
  decisionId: string,
  outcomeType: 'Success' | 'Failure' | 'Unexpected Result' | 'Recovery Event',
  factualDetails: string,
  revenueImpactUsd?: number,
  ctrImpactPercent?: number,
  metricDiff?: string
): DecisionOutcome {
  const db = getMemoryDB();
  const id = `out-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  
  const outcome: DecisionOutcome = {
    id,
    decisionId,
    outcomeType,
    factualDetails,
    revenueImpactUsd,
    ctrImpactPercent,
    metricDiff,
    timestamp: new Date().toISOString()
  };

  // Link the outcome back to the decision
  const decIndex = db.decision_history.findIndex(d => d.id === decisionId);
  if (decIndex !== -1) {
    db.decision_history[decIndex].outcomeId = id;
  }

  db.decision_outcomes.unshift(outcome);

  // Create an relationship connecting Decision -> Outcome
  const relId = `rel-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  db.memory_relationships.push({
    id: relId,
    sourceType: 'Decision',
    sourceId: decisionId,
    targetType: 'Outcome',
    targetId: id,
    relationshipLabel: 'Decision -> Outcome',
    strengthPercent: 95
  });

  // Re-evaluate parent memory evidence strength in light of factual outcome validation
  const parentMem = db.executive_memories.find(m => m.metadata?.decisionId === decisionId);
  if (parentMem) {
    parentMem.evidenceStrengthScore = Math.min(100, parentMem.evidenceStrengthScore + 15);
    parentMem.lifecycle = 'Validated';
  }

  saveMemoryDB(db);
  return outcome;
}
