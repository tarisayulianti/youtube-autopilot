/**
 * @file cognitive-memory.ts
 * @description Enterprise Cognitive Memory Engine for EAOS v2.
 * Stores, indexes, retrieves, and maintains multiple tiers of cognitive memory (Episodic, Semantic, Procedural, Strategic, Operational).
 * Integrates importance, decay, reinforcement, and retrieval algorithms. Prepared for future Vector database integrations.
 *
 * @architecture AI Cognitive Layer
 * @cohesion High - Strictly focuses on cognitive memory life cycle, scoring, and storage.
 */

import fs from 'fs';
import path from 'path';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type MemoryType = 'EPISODIC' | 'SEMANTIC' | 'PROCEDURAL' | 'STRATEGIC' | 'OPERATIONAL';

export interface CognitiveMemoryItem {
  id: string;
  type: MemoryType;
  key: string;
  content: string;
  importanceScore: number;     // 0.0 to 1.0 (inherent priority)
  decayScore: number;          // 0.0 to 1.0 (loss rate over time)
  reinforcementScore: number;  // 0.0 to 1.0 (re-learned weight)
  retrievalScore: number;      // Calculated score during search matching
  vectorEmbedding?: number[];  // Pre-configured for future vector DB ingestion
  tags: string[];
  createdAt: string;
  lastAccessedAt: string;
  accessCount: number;
}

export class CognitiveMemory {
  private static instance: CognitiveMemory;
  private memoryFile = path.join(process.cwd(), 'data', 'cognitive_memory.json');
  private memories: Map<string, CognitiveMemoryItem> = new Map();
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {
    const parentDir = path.dirname(this.memoryFile);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    this.hydrate();
  }

  public static getInstance(): CognitiveMemory {
    if (!CognitiveMemory.instance) {
      CognitiveMemory.instance = new CognitiveMemory();
    }
    return CognitiveMemory.instance;
  }

  /**
   * Reads persistent cognitive memories into fast access cache.
   */
  private hydrate(): void {
    if (!fs.existsSync(this.memoryFile)) {
      return;
    }
    try {
      const data = fs.readFileSync(this.memoryFile, 'utf-8');
      const items: CognitiveMemoryItem[] = JSON.parse(data);
      for (const item of items) {
        this.memories.set(item.id, item);
      }
    } catch (err) {
      console.warn('[CognitiveMemory] Failed to hydrate cognitive memory:', err);
    }
  }

  /**
   * Commits the memory cache back to durable local storage.
   */
  private save(): void {
    try {
      const array = Array.from(this.memories.values());
      fs.writeFileSync(this.memoryFile, JSON.stringify(array, null, 2), 'utf-8');
    } catch (err) {
      console.error('[CognitiveMemory] Failed to write memory file:', err);
    }
  }

  /**
   * Standard memory scoring algorithm matching importance, access counts, decay profiles, and reinforcement.
   */
  private calculateRetrievalScore(item: CognitiveMemoryItem, queryTags: string[]): number {
    const matchedTags = item.tags.filter(tag => queryTags.includes(tag)).length;
    const tagMatchRatio = queryTags.length > 0 ? matchedTags / queryTags.length : 0;

    // Time difference in hours
    const ageHours = (Date.now() - new Date(item.createdAt).getTime()) / (1000 * 60 * 60);
    // Exponential decay model
    const timeDecayFactor = Math.exp(-item.decayScore * ageHours);

    // Reinforcement multiplier
    const strengthMultiplier = 1.0 + item.reinforcementScore + Math.log1p(item.accessCount);

    // Unified scoring calculation
    const baseScore = (item.importanceScore * 0.4) + (tagMatchRatio * 0.6);
    return baseScore * timeDecayFactor * strengthMultiplier;
  }

  /**
   * Dynamic dynamic memory storage with automatic event publication.
   */
  public async storeMemory(params: {
    type: MemoryType;
    key: string;
    content: string;
    importanceScore?: number;
    decayScore?: number;
    tags?: string[];
    vectorEmbedding?: number[];
  }): Promise<CognitiveMemoryItem> {
    const id = `mem_${Math.random().toString(36).substring(2, 11)}`;
    const now = new Date().toISOString();

    const item: CognitiveMemoryItem = {
      id,
      type: params.type,
      key: params.key,
      content: params.content,
      importanceScore: params.importanceScore ?? 0.5,
      decayScore: params.decayScore ?? 0.05,
      reinforcementScore: 0.0,
      retrievalScore: params.importanceScore ?? 0.5,
      vectorEmbedding: params.vectorEmbedding,
      tags: params.tags || [],
      createdAt: now,
      lastAccessedAt: now,
      accessCount: 1
    };

    this.memories.set(id, item);
    this.save();

    // Publish memory updated telemetry event
    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.memory.updated',
        source: 'cognitive-memory',
        payload: {
          action: 'STORED',
          memoryId: id,
          key: item.key,
          type: item.type
        }
      })
    );

    return item;
  }

  /**
   * Refreshes reinforcement parameters of an existing cognitive memory item.
   */
  public async reinforceMemory(id: string, factor = 0.1): Promise<CognitiveMemoryItem | null> {
    const item = this.memories.get(id);
    if (!item) return null;

    item.reinforcementScore = Math.min(1.0, item.reinforcementScore + factor);
    item.accessCount += 1;
    item.lastAccessedAt = new Date().toISOString();

    this.memories.set(id, item);
    this.save();

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.memory.updated',
        source: 'cognitive-memory',
        payload: {
          action: 'REINFORCED',
          memoryId: id,
          key: item.key,
          type: item.type,
          reinforcementScore: item.reinforcementScore
        }
      })
    );

    return item;
  }

  /**
   * Searches, matches, and ranks candidate memory cards based on contextual keywords.
   */
  public async searchMemory(type: MemoryType, queryTags: string[], limit = 5): Promise<CognitiveMemoryItem[]> {
    const list: CognitiveMemoryItem[] = [];

    for (const item of this.memories.values()) {
      if (item.type === type) {
        const retrievalScore = this.calculateRetrievalScore(item, queryTags);
        // Track the updated score temporarily in the list copy
        list.push({
          ...item,
          retrievalScore
        });
      }
    }

    // Rank from highest relevance downwards
    list.sort((a, b) => b.retrievalScore - a.retrievalScore);

    // Track accessed items to reinforce them slightly
    const topResults = list.slice(0, limit);
    for (const res of topResults) {
      await this.reinforceMemory(res.id, 0.05);
    }

    return topResults;
  }

  /**
   * Returns a complete cognitive inventory backup.
   */
  public getMemorySnapshot(): CognitiveMemoryItem[] {
    return Array.from(this.memories.values());
  }
}
