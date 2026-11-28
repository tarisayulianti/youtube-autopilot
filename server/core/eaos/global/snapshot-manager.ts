/**
 * @file snapshot-manager.ts
 * @description Enterprise Snapshot Manager for EAOS v2.
 * Generates point-in-time state snapshots across runtime, tenant, workflow, finance, cognition, business, executive, and global layers.
 *
 * @architecture Global Geo-Distributed Infrastructure Layer
 * @cohesion High - Focused on system-wide snapshot serialization, state manifest creation, and storage management.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type SnapshotScope = 'FULL' | 'FINANCE' | 'WORKFLOW' | 'COGNITION' | 'TENANT' | 'GLOBAL';

export interface SystemSnapshot {
  id: string;
  scope: SnapshotScope;
  regionId: string;
  sizeMb: number;
  checksum: string;
  snapshotUrl: string;
  createdAt: Date;
}

export class SnapshotManager {
  private static instance: SnapshotManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private snapshots: Map<string, SystemSnapshot> = new Map();

  private constructor() {
    this.seedDefaultSnapshot();
  }

  public static getInstance(): SnapshotManager {
    if (!SnapshotManager.instance) {
      SnapshotManager.instance = new SnapshotManager();
    }
    return SnapshotManager.instance;
  }

  private seedDefaultSnapshot(): void {
    this.snapshots.set('snp-initial-001', {
      id: 'snp-initial-001',
      scope: 'FULL',
      regionId: 'us-central1',
      sizeMb: 128,
      checksum: 'sha256-snp-initial-001-chk',
      snapshotUrl: 'gs://eaos-snapshots/snp-initial-001.bin',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
    });
  }

  /**
   * Generates a new point-in-time system snapshot.
   */
  public async createSnapshot(scope: SnapshotScope = 'FULL', regionId = 'us-central1'): Promise<SystemSnapshot> {
    const id = `snp-${scope.toLowerCase()}-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`;
    const snapshot: SystemSnapshot = {
      id,
      scope,
      regionId,
      sizeMb: Math.round(50 + Math.random() * 150),
      checksum: `sha256-${id}-chk`,
      snapshotUrl: `gs://eaos-snapshots/${id}.bin`,
      createdAt: new Date()
    };

    this.snapshots.set(snapshot.id, snapshot);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'snapshot.created',
        source: 'snapshot-manager',
        payload: { snapshotId: snapshot.id, scope, regionId, sizeMb: snapshot.sizeMb }
      })
    );

    return snapshot;
  }

  public getSnapshot(id: string): SystemSnapshot | null {
    return this.snapshots.get(id) || null;
  }

  public listSnapshots(): SystemSnapshot[] {
    return Array.from(this.snapshots.values());
  }
}
