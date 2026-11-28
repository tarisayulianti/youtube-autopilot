/**
 * @file memory-manager.ts
 * @description EAOS v2 Company Brain Memory Manager.
 * Orchestrates multi-tiered enterprise memory systems (Working, Short-Term, Long-Term, Runtime, Strategic, Operational).
 *
 * @architecture Enterprise Operating System Kernel
 * @cohesion High - Dedicated to tiered state retention and memory pruning/aging.
 * @coupling Low - Communicates asynchronously via EventDispatcher.
 *
 * Purpose:
 *   Ensures the Company Brain retains a highly structured, queryable knowledge state across operational execution cycles.
 *
 * Responsibilities:
 *   - Load, store, update, recall, and forget memory segments.
 *   - Track memory aging (recency decays, access counts).
 *   - Prepare cold or aged memories for future vector compression.
 *   - Publish memory state transitions on the EventDispatcher.
 *
 * Dependencies:
 *   - event-contract.ts
 *   - event-dispatcher.ts
 *
 * Lifecycle:
 *   - Initialized at system startup. Standard DI registration in Kernel.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type MemoryCategory = 'working' | 'short_term' | 'long_term' | 'runtime' | 'strategic' | 'operational';

export interface MemorySegment {
  id: string;
  category: MemoryCategory;
  key: string;
  value: any;
  createdAt: Date;
  updatedAt: Date;
  lastAccessedAt: Date;
  accessCount: number;
  decayScore: number; // 0 (expired) to 1 (fully fresh)
  metadata: Record<string, any>;
}

export class MemoryManager {
  private static instance: MemoryManager;
  private dispatcher: EventDispatcher;
  private memoryCache: Map<string, MemorySegment> = new Map();
  private readonly agingFactor = 0.05; // Rate of decay per aging iteration

  constructor(dispatcher: EventDispatcher = EventDispatcher.getInstance()) {
    this.dispatcher = dispatcher;
    // Periodically run memory aging processes (every 60 seconds)
    setInterval(() => this.ageMemories(), 60000);
  }

  public static getInstance(): MemoryManager {
    if (!MemoryManager.instance) {
      MemoryManager.instance = new MemoryManager();
    }
    return MemoryManager.instance;
  }

  /**
   * Stores a value in a specified memory tier.
   */
  public async store(category: MemoryCategory, key: string, value: any, metadata: Record<string, any> = {}): Promise<MemorySegment> {
    const id = `mem_${category}_${key}_${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date();
    
    const segment: MemorySegment = {
      id,
      category,
      key,
      value,
      createdAt: now,
      updatedAt: now,
      lastAccessedAt: now,
      accessCount: 1,
      decayScore: 1.0,
      metadata: {
        ...metadata,
        vectorCompatible: true,
        schemaVersion: '1.0.0'
      }
    };

    this.memoryCache.set(id, segment);

    // Publish memory storage event
    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.memory.stored',
      source: 'company-brain.memory-manager',
      payload: { id, category, key, metadata }
    }));

    return segment;
  }

  /**
   * Updates an existing memory segment.
   */
  public async update(id: string, value: any): Promise<MemorySegment | null> {
    const segment = this.memoryCache.get(id);
    if (!segment) return null;

    segment.value = value;
    segment.updatedAt = new Date();
    segment.decayScore = Math.min(1.0, segment.decayScore + 0.2); // Accessing freshens the memory

    this.memoryCache.set(id, segment);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.memory.updated',
      source: 'company-brain.memory-manager',
      payload: { id, category: segment.category, key: segment.key }
    }));

    return segment;
  }

  /**
   * Recalls memory based on id or matching filters.
   */
  public recall(id: string): MemorySegment | null {
    const segment = this.memoryCache.get(id);
    if (!segment) return null;

    segment.lastAccessedAt = new Date();
    segment.accessCount++;
    segment.decayScore = Math.min(1.0, segment.decayScore + 0.1);

    return segment;
  }

  /**
   * Recalls all memories matching key and category filters.
   */
  public recallCategory(category: MemoryCategory): MemorySegment[] {
    return Array.from(this.memoryCache.values())
      .filter(s => s.category === category && s.decayScore > 0)
      .map(s => {
        s.lastAccessedAt = new Date();
        s.accessCount++;
        s.decayScore = Math.min(1.0, s.decayScore + 0.1);
        return s;
      });
  }

  /**
   * Forgets a specific memory segment.
   */
  public async forget(id: string): Promise<boolean> {
    const segment = this.memoryCache.get(id);
    if (!segment) return false;

    this.memoryCache.delete(id);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.memory.forgotten',
      source: 'company-brain.memory-manager',
      payload: { id, category: segment.category, key: segment.key }
    }));

    return true;
  }

  /**
   * Performs decay aging calculations across all active cached memories.
   */
  public ageMemories(): void {
    for (const [id, segment] of this.memoryCache.entries()) {
      // Working memory decays fast, long-term memory remains stable
      const baseDecay = segment.category === 'working' ? this.agingFactor * 3 :
                        segment.category === 'short_term' ? this.agingFactor * 1.5 :
                        segment.category === 'long_term' ? this.agingFactor * 0.1 :
                        this.agingFactor;

      segment.decayScore = Math.max(0, segment.decayScore - baseDecay);

      if (segment.decayScore <= 0.1 && segment.category !== 'long_term') {
        // Compress to long term/vector storage preparation or prune
        this.compressMemory(id, segment).catch(err => {
          console.error(`[MemoryManager] Failed memory compression for segment ${id}:`, err);
        });
      }
    }
  }

  /**
   * Compresses aged memory segments into long-term/future vector-ready buckets.
   */
  private async compressMemory(id: string, segment: MemorySegment): Promise<void> {
    if (segment.category === 'long_term') return;

    // Transition segment to long-term database storage
    segment.category = 'long_term';
    segment.decayScore = 0.8; // Restored with long-term baseline stability
    segment.metadata.compressed = true;
    segment.metadata.compressionTimestamp = new Date().toISOString();

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.memory.compressed',
      source: 'company-brain.memory-manager',
      payload: { id, key: segment.key, originalCategory: segment.category }
    }));
  }

  /**
   * Purge completely decayed items from memory
   */
  public purgeExpired(): void {
    for (const [id, segment] of this.memoryCache.entries()) {
      if (segment.decayScore <= 0) {
        this.memoryCache.delete(id);
      }
    }
  }

  /**
   * Clear memory cache
   */
  public clear(): void {
    this.memoryCache.clear();
  }
}
