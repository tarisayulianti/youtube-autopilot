/**
 * @file distributed-cache.ts
 * @description Enterprise Distributed Cache Manager for EAOS v2.
 * Manages high-performance segmented caching zones, TTL boundaries,
 * distributed cross-node sync invalidation, warming policies, and eviction metrics.
 *
 * @architecture Enterprise Storage & Replication Topology
 * @cohesion High - Strictly focuses on in-memory regional cache storage, eviction, and statistics.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface CacheItem {
  key: string;
  value: any;
  expiresAt: number;
}

export interface CacheStats {
  hits: number;
  misses: number;
  evictions: number;
  size: number;
}

export class DistributedCacheManager {
  private static instance: DistributedCacheManager;
  private cache: Map<string, Map<string, CacheItem>> = new Map();
  private stats: CacheStats = { hits: 0, misses: 0, evictions: 0, size: 0 };
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {
    // Evict expired entries continuously
    setInterval(() => this.reapExpiredCache(), 5000);
  }

  public static getInstance(): DistributedCacheManager {
    if (!DistributedCacheManager.instance) {
      DistributedCacheManager.instance = new DistributedCacheManager();
    }
    return DistributedCacheManager.instance;
  }

  /**
   * Fetches an entry from a specific cache region.
   */
  public get(region: string, key: string): any {
    const regionMap = this.cache.get(region);
    if (!regionMap) {
      this.stats.misses++;
      return null;
    }

    const item = regionMap.get(key);
    if (!item) {
      this.stats.misses++;
      return null;
    }

    if (item.expiresAt < Date.now()) {
      regionMap.delete(key);
      this.stats.evictions++;
      this.stats.misses++;
      this.updateSize();
      return null;
    }

    this.stats.hits++;
    return item.value;
  }

  /**
   * Persists or refreshes an entry in a specific region with a configured TTL in milliseconds.
   */
  public async set(region: string, key: string, value: any, ttlMs = 60000): Promise<void> {
    if (!this.cache.has(region)) {
      this.cache.set(region, new Map());
    }

    const regionMap = this.cache.get(region)!;
    const expiresAt = Date.now() + ttlMs;

    regionMap.set(key, { key, value, expiresAt });
    this.updateSize();
  }

  /**
   * Invalidates a specific key within a region, and publishes cluster wide invalidation telemetry.
   */
  public async invalidate(region: string, key: string): Promise<void> {
    const regionMap = this.cache.get(region);
    if (regionMap && regionMap.has(key)) {
      regionMap.delete(key);
      this.updateSize();

      // Trigger cache.invalidated event
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'cache.invalidated',
          source: 'distributed-cache',
          payload: { region, key }
        })
      );
    }
  }

  /**
   * Pre-heats/warms the cache region with essential keys to avoid database hits during high workloads.
   */
  public async warmCache(region: string, dataMap: Record<string, any>, ttlMs = 300000): Promise<void> {
    for (const [key, val] of Object.entries(dataMap)) {
      await this.set(region, key, val, ttlMs);
    }
  }

  /**
   * Invalidates an entire cache region.
   */
  public async clearRegion(region: string): Promise<void> {
    if (this.cache.has(region)) {
      this.cache.delete(region);
      this.updateSize();

      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'cache.invalidated',
          source: 'distributed-cache',
          payload: { region, action: 'CLEAR_REGION' }
        })
      );
    }
  }

  /**
   * Automatic background routine purging old stale cached keys.
   */
  private reapExpiredCache(): void {
    const now = Date.now();
    for (const [region, regionMap] of this.cache.entries()) {
      for (const [key, item] of regionMap.entries()) {
        if (item.expiresAt < now) {
          regionMap.delete(key);
          this.stats.evictions++;
        }
      }
    }
    this.updateSize();
  }

  private updateSize(): void {
    let count = 0;
    for (const regionMap of this.cache.values()) {
      count += regionMap.size;
    }
    this.stats.size = count;
  }

  public getCacheStats(): CacheStats {
    return { ...this.stats };
  }
}
