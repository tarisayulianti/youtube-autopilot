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
  // K4 — null: snapshot ini hanya catatan in-memory, tidak ada file yang
  // benar-benar ditulis/dihitung ukurannya. DULU: sizeMb random 50–200,
  // checksum palsu `sha256-<id>-chk`, URL gs:// palsu.
  sizeMb: number | null;
  checksum: string | null;
  snapshotUrl: string | null;
  createdAt: Date;
}

export class SnapshotManager {
  private static instance: SnapshotManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private snapshots: Map<string, SystemSnapshot> = new Map();

  private constructor() {
    // K4 — DULU: seed snapshot palsu 'snp-initial-001' (sizeMb 128,
    // checksum palsu, URL gs:// palsu, dibuat "24 jam lalu") langsung ada
    // begitu manager dibuat. Sekarang: mulai kosong; hanya snapshot yang
    // benar-benar dibuat lewat createSnapshot() yang tercatat.
  }

  public static getInstance(): SnapshotManager {
    if (!SnapshotManager.instance) {
      SnapshotManager.instance = new SnapshotManager();
    }
    return SnapshotManager.instance;
  }

  /**
   * Generates a new point-in-time system snapshot.
   * K4 — sizeMb/checksum/snapshotUrl null: tidak ada file snapshot yang
   * benar-benar ditulis ke storage, jadi tidak ada ukuran/checksum/URL
   * yang bisa dilaporkan jujur.
   */
  public async createSnapshot(scope: SnapshotScope = 'FULL', regionId = 'us-central1'): Promise<SystemSnapshot> {
    const id = `snp-${scope.toLowerCase()}-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`;
    const snapshot: SystemSnapshot = {
      id,
      scope,
      regionId,
      sizeMb: null,
      checksum: null,
      snapshotUrl: null,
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
