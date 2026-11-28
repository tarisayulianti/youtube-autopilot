import { DecisionMemoryRecord, getDecisionMemories, saveDecisionMemory } from './memory-db.js';

export function recordDecisionMemory(decision: Omit<DecisionMemoryRecord, 'id' | 'timestamp'>): DecisionMemoryRecord {
  const rec: DecisionMemoryRecord = {
    id: `dec-mem-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...decision
  };
  saveDecisionMemory(rec);
  return rec;
}

export function seedInitialDecisionMemories(): DecisionMemoryRecord[] {
  const existing = getDecisionMemories();
  if (existing.length > 0) return existing;

  const seeds: DecisionMemoryRecord[] = [
    {
      id: 'dec-mem-101',
      decisionId: 'dec-901',
      timestamp: new Date(Date.now() - 86400000 * 14).toISOString(),
      category: 'CONTENT_STRATEGY',
      title: 'Pivot to B2B Enterprise AI Coding Tutorials',
      reason: 'B2B developer audience exhibits 3.8x higher RPM ($18.40) vs consumer gaming.',
      expectedResult: '+40% monthly revenue growth and higher viewer retention.',
      actualResult: '+52% monthly revenue growth within 10 days.',
      accuracyPct: 96.0,
      confidencePct: 94.0,
      finalStatus: 'SUCCESSFUL'
    },
    {
      id: 'dec-mem-102',
      decisionId: 'dec-902',
      timestamp: new Date(Date.now() - 86400000 * 10).toISOString(),
      category: 'COMPUTE_ALLOCATION',
      title: 'Authorize GPU Node Scale-Up for 4K Rendering',
      reason: 'Render queue load reached 82% threshold causing publishing latency.',
      expectedResult: 'Reduce video rendering pipeline time by 40%.',
      actualResult: 'Render time dropped from 25 min to 14.5 min (-42%).',
      accuracyPct: 98.0,
      confidencePct: 92.0,
      finalStatus: 'SUCCESSFUL'
    },
    {
      id: 'dec-mem-103',
      decisionId: 'dec-903',
      timestamp: new Date(Date.now() - 86400000 * 5).toISOString(),
      category: 'PUBLISHING_CADENCE',
      title: 'Increase Long-form Upload Cadence from 3x to 5x Weekly',
      reason: 'Audience loyalty score at 89/100; algorithm pushing technical deep-dives.',
      expectedResult: '+25% total weekly view volume.',
      actualResult: '+31% view volume without retention drop.',
      accuracyPct: 95.0,
      confidencePct: 91.0,
      finalStatus: 'SUCCESSFUL'
    },
    {
      id: 'dec-mem-104',
      decisionId: 'dec-904',
      timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      category: 'EXPERIMENT',
      title: 'Publish Casual Indie Game Episode 1',
      reason: 'Explore potential gaming demographic diversification.',
      expectedResult: 'Moderate view growth with new subscriber acquisition.',
      actualResult: 'Underperformed with 1.2% CTR and $0.85 RPM.',
      accuracyPct: 22.0,
      confidencePct: 60.0,
      finalStatus: 'FAILED'
    }
  ];

  seeds.forEach(s => saveDecisionMemory(s));
  return seeds;
}
