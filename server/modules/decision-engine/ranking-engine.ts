import { getDecisionResults, DecisionResultRecord } from './decision-db.js';

export interface RankedCandidate {
  rank: number;
  candidateId: string;
  jobId?: string;
  topic: string;
  overallScore: number;
  tier: 'EXCELLENT' | 'GOOD' | 'MODERATE' | 'WEAK';
  status: string;
  action: string;
  expectedViews: number;
  expectedCTR: number;
  expectedRevenue: number;
  selectedTitle: string;
  confidenceScore: number;
  evaluatedAt: string;
}

/**
 * RANKING ENGINE
 * Ranks all candidate results in the database and returns the top 10 candidates
 * sorted descending by composite Decision Score.
 */
export function rankCandidates(limit: number = 10): RankedCandidate[] {
  const results = getDecisionResults();

  // Sort descending by overallScore
  const sorted = [...results].sort((a, b) => (b.overallScore || 0) - (a.overallScore || 0));

  const topCandidates = sorted.slice(0, limit).map((r, index) => {
    return {
      rank: index + 1,
      candidateId: r.candidateId,
      jobId: r.jobId,
      topic: r.evaluationDetails?.scores ? (r.evaluationDetails?.topic || 'AI Topic') : (r.strategy?.selectedTitle?.winner || 'Untitled Topic'),
      overallScore: r.overallScore || 0,
      tier: r.tier || 'MODERATE',
      status: r.status || 'APPROVED',
      action: r.strategy?.action || 'Should Publish',
      expectedViews: r.prediction?.expectedViews?.expected || 25000,
      expectedCTR: r.prediction?.expectedCTR?.expected || 8.5,
      expectedRevenue: r.prediction?.expectedRevenue?.expected || 150,
      selectedTitle: r.strategy?.selectedTitle?.winner || 'High-Performance Video Title',
      confidenceScore: r.confidence?.confidenceScore || 80,
      evaluatedAt: r.evaluatedAt || new Date().toISOString()
    };
  });

  return topCandidates;
}
