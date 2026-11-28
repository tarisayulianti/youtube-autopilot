import { KnowledgeObject, getKnowledgeMemories, saveKnowledgeObject } from './memory-db.js';
import { calculateMemoryScores } from './memory-scoring.js';

export function createKnowledgeObject(data: Omit<KnowledgeObject, 'id' | 'lastUpdated' | 'version' | 'status' | 'overallMemoryScore' | 'priorityScore'>): KnowledgeObject {
  const scores = calculateMemoryScores({
    confidenceScore: data.confidenceScore,
    reliabilityScore: data.reliabilityScore,
    freshnessScore: data.freshnessScore,
    impactScore: data.impactScore,
    frequencyScore: data.frequencyScore,
    evidenceCount: data.evidenceCount
  });

  const obj: KnowledgeObject = {
    id: `knw-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    ...data,
    priorityScore: scores.priorityScore,
    overallMemoryScore: scores.overallMemoryScore,
    lastUpdated: new Date().toISOString(),
    version: 1,
    status: 'ACTIVE'
  };

  saveKnowledgeObject(obj);
  return obj;
}

export function strengthenKnowledge(knowledgeId: string): KnowledgeObject | null {
  const all = getKnowledgeMemories();
  const existing = all.find(k => k.id === knowledgeId);
  if (!existing) return null;

  const newEvidenceCount = existing.evidenceCount + 1;
  const newConfidence = Math.min(100, existing.confidenceScore + 5);
  const newReliability = Math.min(100, existing.reliabilityScore + 4);
  const newFrequency = Math.min(100, existing.frequencyScore + 5);

  const scores = calculateMemoryScores({
    confidenceScore: newConfidence,
    reliabilityScore: newReliability,
    freshnessScore: 100,
    impactScore: existing.impactScore,
    frequencyScore: newFrequency,
    evidenceCount: newEvidenceCount
  });

  const updated: KnowledgeObject = {
    ...existing,
    evidenceCount: newEvidenceCount,
    confidenceScore: newConfidence,
    reliabilityScore: newReliability,
    freshnessScore: 100,
    frequencyScore: newFrequency,
    priorityScore: scores.priorityScore,
    overallMemoryScore: scores.overallMemoryScore,
    lastUpdated: new Date().toISOString(),
    version: existing.version + 1,
    status: 'STRENGTHENED'
  };

  saveKnowledgeObject(updated);
  return updated;
}

export function weakenKnowledge(knowledgeId: string): KnowledgeObject | null {
  const all = getKnowledgeMemories();
  const existing = all.find(k => k.id === knowledgeId);
  if (!existing) return null;

  const newConfidence = Math.max(0, existing.confidenceScore - 10);
  const newReliability = Math.max(0, existing.reliabilityScore - 8);

  const scores = calculateMemoryScores({
    confidenceScore: newConfidence,
    reliabilityScore: newReliability,
    freshnessScore: existing.freshnessScore,
    impactScore: existing.impactScore,
    frequencyScore: existing.frequencyScore,
    evidenceCount: existing.evidenceCount
  });

  const updated: KnowledgeObject = {
    ...existing,
    confidenceScore: newConfidence,
    reliabilityScore: newReliability,
    priorityScore: scores.priorityScore,
    overallMemoryScore: scores.overallMemoryScore,
    lastUpdated: new Date().toISOString(),
    version: existing.version + 1,
    status: 'WEAKENED'
  };

  saveKnowledgeObject(updated);
  return updated;
}

export function archiveKnowledge(knowledgeId: string): KnowledgeObject | null {
  const all = getKnowledgeMemories();
  const existing = all.find(k => k.id === knowledgeId);
  if (!existing) return null;

  const updated: KnowledgeObject = {
    ...existing,
    lastUpdated: new Date().toISOString(),
    version: existing.version + 1,
    status: 'ARCHIVED'
  };

  saveKnowledgeObject(updated);
  return updated;
}

export function deprecateKnowledge(knowledgeId: string): KnowledgeObject | null {
  const all = getKnowledgeMemories();
  const existing = all.find(k => k.id === knowledgeId);
  if (!existing) return null;

  const updated: KnowledgeObject = {
    ...existing,
    confidenceScore: 0,
    overallMemoryScore: 0,
    lastUpdated: new Date().toISOString(),
    version: existing.version + 1,
    status: 'DEPRECATED'
  };

  saveKnowledgeObject(updated);
  return updated;
}

export function mergeKnowledge(id1: string, id2: string): KnowledgeObject | null {
  const all = getKnowledgeMemories();
  const k1 = all.find(k => k.id === id1);
  const k2 = all.find(k => k.id === id2);
  if (!k1 || !k2) return null;

  const combinedEvidence = k1.evidenceCount + k2.evidenceCount;
  const combinedConfidence = Math.min(100, Math.round((k1.confidenceScore + k2.confidenceScore) / 2) + 5);
  const combinedReliability = Math.min(100, Math.round((k1.reliabilityScore + k2.reliabilityScore) / 2) + 5);
  const combinedImpact = Math.max(k1.impactScore, k2.impactScore);

  const merged = createKnowledgeObject({
    category: k1.category,
    title: `Merged: ${k1.title}`,
    description: `${k1.description} | Synthesis: ${k2.description}`,
    evidenceCount: combinedEvidence,
    confidenceScore: combinedConfidence,
    reliabilityScore: combinedReliability,
    freshnessScore: 100,
    impactScore: combinedImpact,
    frequencyScore: Math.max(k1.frequencyScore, k2.frequencyScore)
  });

  archiveKnowledge(k1.id);
  archiveKnowledge(k2.id);

  return merged;
}

export function seedInitialKnowledge(): KnowledgeObject[] {
  const existing = getKnowledgeMemories();
  if (existing.length > 0) return existing;

  const seedsData = [
    {
      category: 'CONTENT_PERFORMANCE',
      title: 'B2B Technical Architecture Videos Drive Highest RPM',
      description: 'Videos covering AI agent architectures, local LLMs, and enterprise coding workflows generate an average RPM of $18.40 USD and 58% average retention.',
      evidenceCount: 18,
      confidenceScore: 96,
      reliabilityScore: 94,
      freshnessScore: 98,
      impactScore: 95,
      frequencyScore: 88
    },
    {
      category: 'THUMBNAIL_OPTIMIZATION',
      title: 'Bold High-Contrast Typography & Face Models Boost CTR',
      description: 'Thumbnails with high-contrast text and warm-toned AI face visual prompts consistently outperform code-only thumbnails by +4.2% CTR.',
      evidenceCount: 24,
      confidenceScore: 92,
      reliabilityScore: 91,
      freshnessScore: 95,
      impactScore: 90,
      frequencyScore: 92
    },
    {
      category: 'COMPUTE_EFFICIENCY',
      title: 'Parallel GPU Node Scaling Eliminates Render Queue Lag',
      description: 'Running two parallel worker nodes on Cloud Run maintains 98.4% render success rate while handling up to 8 parallel 4K video renders.',
      evidenceCount: 15,
      confidenceScore: 95,
      reliabilityScore: 96,
      freshnessScore: 90,
      impactScore: 88,
      frequencyScore: 85
    },
    {
      category: 'AUDIENCE_LOYALTY',
      title: 'Developer Audience Peak Engagement is Tuesday & Thursday',
      description: 'Publishing at 14:00 UTC on Tuesdays and Thursdays yields 35% higher initial 3-hour view velocity among tech professionals in US/EU regions.',
      evidenceCount: 12,
      confidenceScore: 90,
      reliabilityScore: 89,
      freshnessScore: 92,
      impactScore: 84,
      frequencyScore: 80
    }
  ];

  seedsData.forEach(s => createKnowledgeObject(s));
  return getKnowledgeMemories();
}
