import { getKnowledgeBase, saveKnowledgeItem, KnowledgeItem } from './learning-db.js';

/**
 * KNOWLEDGE ENGINE
 * Manages persistent, versioned knowledge items extracted from real platform learning loops.
 */
export function getKnowledgeBaseSummary(): {
  totalItems: number;
  byCategory: Record<string, number>;
  topConfidenceItems: KnowledgeItem[];
} {
  const items = getKnowledgeBase();

  const byCategory: Record<string, number> = {};
  for (const item of items) {
    byCategory[item.category] = (byCategory[item.category] || 0) + 1;
  }

  const topConfidenceItems = [...items].sort((a, b) => b.confidence - a.confidence).slice(0, 5);

  return {
    totalItems: items.length,
    byCategory,
    topConfidenceItems
  };
}

export function appendNewKnowledge(
  category: KnowledgeItem['category'],
  title: string,
  insight: string,
  confidence: number,
  source: string
): KnowledgeItem {
  const existing = getKnowledgeBase();
  const nextId = `kn-${existing.length + 1}`;

  const newItem: KnowledgeItem = {
    id: nextId,
    category,
    title,
    insight,
    confidence: Math.max(0, Math.min(100, confidence)),
    frequency: 1,
    source,
    version: 1,
    updatedAt: new Date().toISOString()
  };

  saveKnowledgeItem(newItem);
  console.log(`[KNOWLEDGE ENGINE] Appended new knowledge item: ${newItem.title} (${category})`);
  return newItem;
}
