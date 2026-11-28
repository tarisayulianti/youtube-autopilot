import { getMemoryDB } from '../../executive-memory/memory-db.js';

export interface MemoryAuditResult {
  revenueOutcomeCoverage: number; // 0 - 100%
  revenueLessonCoverage: number;  // 0 - 100%
  revenueKnowledgeCoverage: number; // 0 - 100%
  totalOutcomesScanned: number;
  revenueLinkedOutcomes: number;
  totalLessonsScanned: number;
  revenueLinkedLessons: number;
  totalKnowledgeNodesScanned: number;
  revenueLinkedKnowledge: number;
  detectedLearningGaps: string[];
}

export function auditRevenueMemory(): MemoryAuditResult {
  // Read real active executive memory DB
  const memoryDb = getMemoryDB();

  // Keyword check helper
  const isRevenueRelated = (text: string): boolean => {
    if (!text) return false;
    const lower = text.toLowerCase();
    return lower.includes('revenue') || 
           lower.includes('adsense') || 
           lower.includes('affiliate') || 
           lower.includes('sponsor') || 
           lower.includes('rpm') || 
           lower.includes('roi') || 
           lower.includes('payout') || 
           lower.includes('cpm') || 
           lower.includes('conversion');
  };

  // 1. Audit Outcomes
  let totalOutcomesScanned = memoryDb.decision_outcomes.length;
  let revenueLinkedOutcomes = memoryDb.decision_outcomes.filter(out => {
    const mentionsRev = isRevenueRelated(out.factualDetails) || isRevenueRelated(out.metricDiff);
    const hasRevImpact = out.revenueImpactUsd !== undefined && out.revenueImpactUsd !== 0;
    return mentionsRev || hasRevImpact;
  }).length;

  const revenueOutcomeCoverage = totalOutcomesScanned > 0 
    ? Math.round((revenueLinkedOutcomes / totalOutcomesScanned) * 100)
    : 0;

  // 2. Audit Lessons
  let totalLessonsScanned = memoryDb.lessons_learned.length;
  let revenueLinkedLessons = memoryDb.lessons_learned.filter(les => {
    return isRevenueRelated(les.title) || 
           isRevenueRelated(les.description) || 
           isRevenueRelated(les.whatWorked) || 
           isRevenueRelated(les.whatFailed);
  }).length;

  const revenueLessonCoverage = totalLessonsScanned > 0
    ? Math.round((revenueLinkedLessons / totalLessonsScanned) * 100)
    : 0;

  // 3. Audit Knowledge Nodes
  let totalKnowledgeNodesScanned = memoryDb.institutional_knowledge.length;
  let revenueLinkedKnowledge = memoryDb.institutional_knowledge.filter(node => {
    return isRevenueRelated(node.title) || 
           isRevenueRelated(node.statement) || 
           isRevenueRelated(node.category);
  }).length;

  const revenueKnowledgeCoverage = totalKnowledgeNodesScanned > 0
    ? Math.round((revenueLinkedKnowledge / totalKnowledgeNodesScanned) * 100)
    : 0;

  // 4. Trace specific gaps
  const detectedLearningGaps: string[] = [];

  const hasSponsorDependencyKnowledge = memoryDb.institutional_knowledge.some(node => 
    node.statement.toLowerCase().includes('sponsor') && node.statement.toLowerCase().includes('dependency')
  );
  if (!hasSponsorDependencyKnowledge) {
    detectedLearningGaps.push("GAP: Corporate sponsorship dependency safety limit criteria is NOT documented inside Institutional Knowledge.");
  }

  const hasRpmNicheLesson = memoryDb.lessons_learned.some(les => 
    les.description.toLowerCase().includes('rpm') || les.description.toLowerCase().includes('cpm')
  );
  if (!hasRpmNicheLesson) {
    detectedLearningGaps.push("GAP: Lessons learned contain zero reports detailing video niche CPM shifts.");
  }

  const hasAffiliateClickLossLesson = memoryDb.lessons_learned.some(les => 
    les.description.toLowerCase().includes('affiliate') && les.description.toLowerCase().includes('payout')
  );
  if (!hasAffiliateClickLossLesson) {
    detectedLearningGaps.push("GAP: Outdated affiliate links click degradation patterns are missing from our lessons learned index.");
  }

  return {
    revenueOutcomeCoverage,
    revenueLessonCoverage,
    revenueKnowledgeCoverage,
    totalOutcomesScanned,
    revenueLinkedOutcomes,
    totalLessonsScanned,
    revenueLinkedLessons,
    totalKnowledgeNodesScanned,
    revenueLinkedKnowledge,
    detectedLearningGaps
  };
}
