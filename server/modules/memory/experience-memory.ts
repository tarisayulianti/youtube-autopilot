import { ExperienceMemoryRecord, getExperienceMemories, saveExperienceMemory } from './memory-db.js';

export function recordExperienceMemory(exp: Omit<ExperienceMemoryRecord, 'id' | 'timestamp'>): ExperienceMemoryRecord {
  const rec: ExperienceMemoryRecord = {
    id: `exp-mem-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...exp
  };
  saveExperienceMemory(rec);
  return rec;
}

export function seedInitialExperienceMemories(): ExperienceMemoryRecord[] {
  const existing = getExperienceMemories();
  if (existing.length > 0) return existing;

  const seeds: ExperienceMemoryRecord[] = [
    {
      id: 'exp-101',
      timestamp: new Date(Date.now() - 86400000 * 20).toISOString(),
      problem: 'High render queue bottleneck during peak production hours.',
      context: '12 videos generated simultaneously overwhelmed single GPU worker.',
      decision: 'Deploy auto-scaling GPU render pool with dynamic queue load balancing.',
      execution: 'Configured secondary worker node on Cloud Run with health checks.',
      outcome: 'Render latency reduced by 42% and zero queue timeout drops.',
      lessonLearned: 'Parallel compute workers are essential when production velocity exceeds 4 videos/day.',
      recommendation: 'Maintain minimum 2 warm worker nodes for instant render bursts.'
    },
    {
      id: 'exp-102',
      timestamp: new Date(Date.now() - 86400000 * 12).toISOString(),
      problem: 'CTR dropped from 8.2% to 4.5% on technical architecture tutorials.',
      context: 'Thumbnails relied heavily on plain text code snippets with low visual contrast.',
      decision: 'Deploy high-contrast 3D typography and face visual prompt models.',
      execution: 'Generated 4 thumbnail variants with automated A/B testing.',
      outcome: 'CTR recovered to 9.8% within 48 hours of thumbnail swap.',
      lessonLearned: 'Human face cues + bold 3-word titles outperform code screenshots in thumbnails.',
      recommendation: 'Always generate 3 visual variants with bold 24px+ contrast typography.'
    },
    {
      id: 'exp-103',
      timestamp: new Date(Date.now() - 86400000 * 7).toISOString(),
      problem: 'Low RPM on casual mobile gaming content ($0.85/1k views).',
      context: 'Audience demographic skewed young with low purchase intent.',
      decision: 'Deprecate casual gaming pipeline and reallocate compute to B2B AI Automation.',
      execution: 'Updated content strategy pipeline filters in Decision Engine.',
      outcome: 'Average channel RPM increased from $2.10 to $4.85.',
      lessonLearned: 'Niche selection impacts revenue far more than raw view counts.',
      recommendation: 'Prioritize Enterprise B2B AI topics over general entertainment.'
    }
  ];

  seeds.forEach(s => saveExperienceMemory(s));
  return seeds;
}
