import { getMemoryDB } from '../memory-db.js';

export interface KnowledgeReliabilityMetrics {
  averageReliability: number;
  unvalidatedNodesCount: number;
  strongEvidenceRatio: number; // % of nodes with evidence base score >= 10 or linked to valid lessons
  decayedKeyCount: number;
  overallReliabilityScore: number;
}

export function auditKnowledgeReliability(): KnowledgeReliabilityMetrics {
  const db = getMemoryDB();
  const totalKnowledge = db.institutional_knowledge.length;

  if (totalKnowledge === 0) {
    return {
      averageReliability: 100,
      unvalidatedNodesCount: 0,
      strongEvidenceRatio: 100,
      decayedKeyCount: 0,
      overallReliabilityScore: 100
    };
  }

  // 1. Average Reliability
  const averageReliability = Math.round(
    db.institutional_knowledge.reduce((sum, k) => sum + k.reliabilityScore, 0) / totalKnowledge
  );

  // 2. Unvalidated index
  const unvalidatedNodesCount = db.institutional_knowledge.filter(k => k.lifecycle !== 'Validated').length;

  // 3. Evidence support strength
  const strongEvidenceNodes = db.institutional_knowledge.filter(k => {
    // Check if evidence baseline is strong or linked through multiple lessons
    const linkedLessons = db.memory_relationships.filter(
      r => r.targetType === 'Knowledge' && r.targetId === k.id && r.sourceType === 'Lesson'
    ).length;
    return k.evidenceBaseCount >= 10 || linkedLessons >= 1;
  }).length;
  const strongEvidenceRatio = Math.round((strongEvidenceNodes / totalKnowledge) * 100);

  // 4. Decayed knowledge nodes
  let decayedKeyCount = 0;
  const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
  for (const k of db.institutional_knowledge) {
    const age = Date.now() - new Date(k.timestamp).getTime();
    if (age > THIRTY_DAYS_MS && k.lifecycle !== 'Validated') {
      decayedKeyCount++;
    }
  }

  // overall consolidation formula
  const baseScore = averageReliability * 0.5 + strongEvidenceRatio * 0.5;
  const penalty = (unvalidatedNodesCount * 2) + (decayedKeyCount * 3);
  const overallReliabilityScore = Math.max(0, Math.min(100, Math.round(baseScore - penalty)));

  return {
    averageReliability,
    unvalidatedNodesCount,
    strongEvidenceRatio,
    decayedKeyCount,
    overallReliabilityScore
  };
}
