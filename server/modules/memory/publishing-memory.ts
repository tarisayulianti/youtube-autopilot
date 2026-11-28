import { PublishingMemoryRecord, getPublishingMemories, savePublishingMemory } from './memory-db.js';

export function recordPublishingMemory(pub: Omit<PublishingMemoryRecord, 'id'>): PublishingMemoryRecord {
  const rec: PublishingMemoryRecord = {
    id: `pub-mem-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    ...pub
  };
  savePublishingMemory(rec);
  return rec;
}

export function seedInitialPublishingMemories(): PublishingMemoryRecord[] {
  const existing = getPublishingMemories();
  if (existing.length > 0) return existing;

  const seeds: PublishingMemoryRecord[] = [
    {
      id: 'pub-mem-1',
      videoId: 'vid-801',
      title: 'Building Autonomous AI Coding Agents with Gemini 2.5',
      thumbnailUrl: '/assets/thumb-801.jpg',
      thumbnailPattern: 'High Contrast 3D Text + Tech Visual',
      category: 'Enterprise AI & Architecture',
      publishDate: new Date(Date.now() - 86400000 * 12).toISOString(),
      views: 320000,
      ctrPct: 10.2,
      retentionPct: 58.4,
      revenueUSD: 1450.00,
      rpmUSD: 18.40,
      targetAudience: 'Software Engineers, AI Architects',
      targetRegion: 'United States, EU',
      outcome: 'VIRAL'
    },
    {
      id: 'pub-mem-2',
      videoId: 'vid-802',
      title: 'Local LLM Fine-Tuning & Multi-Agent Workflows',
      thumbnailUrl: '/assets/thumb-802.jpg',
      thumbnailPattern: 'Bold Text + Neural Graph',
      category: 'Enterprise AI & Architecture',
      publishDate: new Date(Date.now() - 86400000 * 8).toISOString(),
      views: 210000,
      ctrPct: 8.8,
      retentionPct: 54.2,
      revenueUSD: 980.00,
      rpmUSD: 16.20,
      targetAudience: 'DevOps & Backend Developers',
      targetRegion: 'North America, Global',
      outcome: 'HIGH_PERFORMER'
    },
    {
      id: 'pub-mem-3',
      videoId: 'vid-803',
      title: 'Full-Stack React & Node.js Microservices Guide',
      thumbnailUrl: '/assets/thumb-803.jpg',
      thumbnailPattern: 'Code Snippet + Contrast Banner',
      category: 'Web Engineering',
      publishDate: new Date(Date.now() - 86400000 * 5).toISOString(),
      views: 140000,
      ctrPct: 7.2,
      retentionPct: 51.0,
      revenueUSD: 520.00,
      rpmUSD: 11.50,
      targetAudience: 'Full-Stack Developers',
      targetRegion: 'Global',
      outcome: 'AVERAGE'
    },
    {
      id: 'pub-mem-4',
      videoId: 'vid-804',
      title: 'Casual Indie Game Playthrough Episode 1',
      thumbnailUrl: '/assets/thumb-804.jpg',
      thumbnailPattern: 'Casual Gameplay Screenshot',
      category: 'Casual Gaming',
      publishDate: new Date(Date.now() - 86400000 * 2).toISOString(),
      views: 18000,
      ctrPct: 1.8,
      retentionPct: 24.0,
      revenueUSD: 18.50,
      rpmUSD: 0.85,
      targetAudience: 'Gamers',
      targetRegion: 'Global',
      outcome: 'UNDERPERFORMER'
    }
  ];

  seeds.forEach(s => savePublishingMemory(s));
  return seeds;
}
