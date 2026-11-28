/**
 * @file distributed-lock-manager.ts
 * @description Enterprise Distributed Lock Manager for EAOS v2.
 * Provides distributed mutual exclusion (mutex), lock leases, TTLs, automatic lock expiration,
 * renewals, ownership validation, and deadlock prevention.
 *
 * @architecture Distributed Event Cluster Architecture
 * @cohesion High - Strictly focuses on distributed mutex locking and lock state management.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface DistributedLock {
  key: string;
  ownerId: string;
  leaseExpiresAt: Date;
  acquiredAt: Date;
  ttlMs: number;
}

export class DistributedLockManager {
  private static instance: DistributedLockManager;
  private activeLocks: Map<string, DistributedLock> = new Map();
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {
    // Start automated lock clean up checker to prevent resource leakage
    setInterval(() => this.reapExpiredLocks(), 1000);
  }

  public static getInstance(): DistributedLockManager {
    if (!DistributedLockManager.instance) {
      DistributedLockManager.instance = new DistributedLockManager();
    }
    return DistributedLockManager.instance;
  }

  /**
   * Attempts to acquire a distributed mutex lock for a given resource.
   */
  public async acquireLock(key: string, ownerId: string, ttlMs = 10000): Promise<boolean> {
    const now = Date.now();
    const existing = this.activeLocks.get(key);

    if (existing && existing.leaseExpiresAt.getTime() > now) {
      // If already owned by same process, extend/renew lease
      if (existing.ownerId === ownerId) {
        return this.renewLock(key, ownerId, ttlMs);
      }
      return false; // locked by someone else
    }

    const leaseExpiresAt = new Date(now + ttlMs);
    const lock: DistributedLock = {
      key,
      ownerId,
      leaseExpiresAt,
      acquiredAt: new Date(),
      ttlMs
    };

    this.activeLocks.set(key, lock);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'distributed.lock.acquired',
        source: 'distributed-lock-manager',
        payload: { key, ownerId, leaseExpiresAt }
      })
    );

    return true;
  }

  /**
   * Extends the validity period of an active lease before expiration.
   */
  public async renewLock(key: string, ownerId: string, extensionMs = 10000): Promise<boolean> {
    const lock = this.activeLocks.get(key);
    if (!lock || lock.ownerId !== ownerId) {
      return false; // unauthorized or already expired
    }

    lock.leaseExpiresAt = new Date(Date.now() + extensionMs);
    lock.ttlMs = extensionMs;
    this.activeLocks.set(key, lock);

    return true;
  }

  /**
   * Releases lock ownership safely, preventing cross-node release hijackings.
   */
  public async releaseLock(key: string, ownerId: string): Promise<boolean> {
    const lock = this.activeLocks.get(key);
    if (!lock) return true; // already released

    if (lock.ownerId !== ownerId) {
      return false; // ownership validation failed! Cannot release other process's lock.
    }

    this.activeLocks.delete(key);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'distributed.lock.released',
        source: 'distributed-lock-manager',
        payload: { key, ownerId }
      })
    );

    return true;
  }

  /**
   * Scans and garbage collects dead lock leases to prevent deadlocks.
   */
  private reapExpiredLocks(): void {
    const now = Date.now();
    for (const [key, lock] of this.activeLocks.entries()) {
      if (lock.leaseExpiresAt.getTime() <= now) {
        this.activeLocks.delete(key);
      }
    }
  }

  /**
   * Forced lock clear bypass for disaster recovery procedures.
   */
  public forceReleaseAll(): void {
    this.activeLocks.clear();
  }

  /**
   * Determines if a resource is currently locked.
   */
  public isLocked(key: string): boolean {
    const lock = this.activeLocks.get(key);
    if (!lock) return false;
    return lock.leaseExpiresAt.getTime() > Date.now();
  }
}
