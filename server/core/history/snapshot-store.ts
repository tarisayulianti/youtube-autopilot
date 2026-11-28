/**
 * @file snapshot-store.ts
 * @description Stores and retrieves immutable EnterpriseState snapshots for historical intelligence.
 * (K4 28 Nov 2026: tidak lagi men-seed riwayat palsu — lihat seedHistoricalTraceIfRequired.)
 */

import crypto from "crypto";
import { EnterpriseState, VersionedStateSnapshot } from "../state/enterprise-state";
import { EnterpriseStateManager } from "../state/enterprise-state-manager";
import { EnterpriseStateStore } from "../state/enterprise-state-store";

export class SnapshotStore {
  private static instance: SnapshotStore | null = null;
  private customSnapshots: VersionedStateSnapshot[] = [];
  private static configuredIntervalMinutes = 60; // Configurable snapshot interval

  private constructor() {
    this.seedHistoricalTraceIfRequired();
  }

  public static getInstance(): SnapshotStore {
    if (!SnapshotStore.instance) {
      SnapshotStore.instance = new SnapshotStore();
    }
    return SnapshotStore.instance;
  }

  /**
   * Retrieves all snapshots, blending actual state manager history with our seeded historical trace.
   * Sorted in reverse-chronological order (newest first).
   */
  public getAllSnapshots(): VersionedStateSnapshot[] {
    const actualHistory = EnterpriseStateManager.getHistory();
    
    // De-duplicate snapshots by version ID or timestamp
    const seenVersions = new Set<string>();
    const combined: VersionedStateSnapshot[] = [];

    // Prioritize actual user/connector snapshots
    for (const snap of actualHistory) {
      if (snap?.versionMetadata?.stateVersion) {
        seenVersions.add(snap.versionMetadata.stateVersion);
        combined.push(snap);
      }
    }

    // Blend our persistent seeded snapshots
    for (const snap of this.customSnapshots) {
      if (!seenVersions.has(snap.versionMetadata.stateVersion)) {
        seenVersions.add(snap.versionMetadata.stateVersion);
        combined.push(snap);
      }
    }

    // Sort descending (newest first)
    return combined.sort(
      (a, b) => new Date(b.versionMetadata.timestamp).getTime() - new Date(a.versionMetadata.timestamp).getTime()
    );
  }

  /**
   * Appends an immutable snapshot manually.
   */
  public addSnapshot(snapshot: VersionedStateSnapshot): void {
    const exists = this.customSnapshots.some(s => s.versionMetadata.stateVersion === snapshot.versionMetadata.stateVersion);
    if (!exists) {
      this.customSnapshots.push(snapshot);
    }
  }

  /**
   * Safe getter for configurable snapshot intervals.
   */
  public static getIntervalMinutes(): number {
    return this.configuredIntervalMinutes;
  }

  /**
   * Safe setter for configurable snapshot intervals.
   */
  public static setIntervalMinutes(mins: number): void {
    if (mins > 0) {
      this.configuredIntervalMinutes = mins;
    }
  }

  /**
   * Helper to calculate state checksums.
   */
  public calculateChecksum(state: EnterpriseState): string {
    try {
      const serialized = JSON.stringify(state, Object.keys(state).sort());
      return crypto.createHash("sha256").update(serialized).digest("hex");
    } catch {
      return String(Date.now());
    }
  }

  /**
   * Generates a failsafe UUID.
   */
  private generateUuid(): string {
    return crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /**
   * K4 (28 Nov 2026): DULU fungsi ini men-generate 30 snapshot riwayat PALSU
   * setiap kali store dibuat — MRR $1,35–1,45 jt, subs 20.000–24.500, views
   * 60.000–85.000, DAU 15.000–18.500, uptime 99,8–99,99% — lengkap dengan
   * `|| 1450000` sehingga tetap mengarang walau base state sudah di-nol-kan.
   * Riwayat palsu itu lalu dipakai forecast-engine/watchdog sebagai "data".
   * Sekarang: TIDAK ada seeding. Snapshot hanya berasal dari state nyata
   * lewat addSnapshot(); tanpa riwayat nyata, forecast mengembalikan
   * "Insufficient snapshot volume" (jujur) dan grafik riwayat kosong.
   */
  private seedHistoricalTraceIfRequired(): void {
    return;
  }
}
