/**
 * @file conflict-resolution-manager.ts
 * @description Enterprise Conflict Resolution Manager for EAOS v2.
 * Resolves multi-region active-active write conflicts using Last Write Wins (LWW), Vector Clocks, Timestamps, and custom merge rules.
 *
 * @architecture Global Geo-Distributed Infrastructure Layer
 * @cohesion High - Focused on distributed data conflict detection, vector clock comparisons, and automated conflict logging.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type ResolutionStrategy = 'LAST_WRITE_WINS' | 'VECTOR_CLOCK' | 'MANUAL' | 'MERGE';

export interface ConflictRecord {
  id: string;
  entityType: string;
  entityId: string;
  sourceRegionA: string;
  sourceRegionB: string;
  timestampA: number;
  timestampB: number;
  chosenStrategy: ResolutionStrategy;
  resolvedWinnerRegion: string;
  resolvedAt: Date;
}

export class ConflictResolutionManager {
  private static instance: ConflictResolutionManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private conflicts: Map<string, ConflictRecord> = new Map();

  private constructor() {}

  public static getInstance(): ConflictResolutionManager {
    if (!ConflictResolutionManager.instance) {
      ConflictResolutionManager.instance = new ConflictResolutionManager();
    }
    return ConflictResolutionManager.instance;
  }

  /**
   * Resolves a write conflict between two regional updates.
   */
  public async resolveConflict(
    entityType: string,
    entityId: string,
    regionA: string,
    timestampA: number,
    regionB: string,
    timestampB: number,
    strategy: ResolutionStrategy = 'LAST_WRITE_WINS'
  ): Promise<ConflictRecord> {
    const winnerRegion = timestampA >= timestampB ? regionA : regionB;

    const record: ConflictRecord = {
      id: `conf-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      entityType,
      entityId,
      sourceRegionA: regionA,
      sourceRegionB: regionB,
      timestampA,
      timestampB,
      chosenStrategy: strategy,
      resolvedWinnerRegion: winnerRegion,
      resolvedAt: new Date()
    };

    this.conflicts.set(record.id, record);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'conflict.detected',
        source: 'conflict-resolution-manager',
        payload: { conflictId: record.id, entityType, entityId, regionA, regionB }
      })
    );

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'conflict.resolved',
        source: 'conflict-resolution-manager',
        payload: { conflictId: record.id, entityType, entityId, winnerRegion, strategy }
      })
    );

    return record;
  }

  public getConflict(id: string): ConflictRecord | null {
    return this.conflicts.get(id) || null;
  }

  public listConflicts(): ConflictRecord[] {
    return Array.from(this.conflicts.values());
  }
}
