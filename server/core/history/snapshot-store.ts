/**
 * @file snapshot-store.ts
 * @description Stores, retrieves, and seeds immutable EnterpriseState snapshots for historical intelligence.
 */

import crypto from "crypto";
import { EnterpriseState, VersionedStateSnapshot, StateVersionMetadata } from "../state/enterprise-state";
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
   * Seeds historical snapshots to ensure rich historical graphics and trends.
   */
  private seedHistoricalTraceIfRequired(): void {
    const baseState = EnterpriseStateManager.getCurrentState();
    
    // Seed 30 snapshots representing the trailing 30 days
    const now = new Date();
    
    for (let i = 30; i >= 1; i--) {
      const snapshotDate = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayFactor = (30 - i) / 30; // 0 to 1 progression

      // Clone base state and apply realistic historical offsets
      const seedState = JSON.parse(JSON.stringify(baseState)) as EnterpriseState;
      seedState.timestamp = snapshotDate.toISOString();
      seedState.stateId = this.generateUuid();

      // Fluctuate MRR from $1.35M to $1.45M
      const startMRR = 1350000;
      const targetMRR = baseState.finance?.revenue?.monthlyRecurringRevenueMRR || 1450000;
      seedState.finance.revenue.monthlyRecurringRevenueMRR = Math.round(startMRR + (targetMRR - startMRR) * dayFactor + (Math.random() - 0.5) * 15000);
      seedState.finance.revenue.annualRecurringRevenueARR = seedState.finance.revenue.monthlyRecurringRevenueMRR * 12;
      
      // Fluctuate gross margin slightly
      seedState.finance.profitability.grossMarginPercent = parseFloat((80.0 + dayFactor * 2.5 + (Math.random() - 0.5) * 1).toFixed(1));
      seedState.finance.profitability.runwayMonths = parseFloat((12 + dayFactor * 6).toFixed(1));

      // Fluctuate marketing / audience
      const startSubs = 20000;
      const targetSubs = baseState.marketing?.channels?.youtubeSubscriberCount || 24500;
      seedState.marketing.channels.youtubeSubscriberCount = Math.round(startSubs + (targetSubs - startSubs) * dayFactor);
      
      const startViews = 60000;
      const targetViews = baseState.marketing?.channels?.youtubeTotalViews30d || 85000;
      seedState.marketing.channels.youtubeTotalViews30d = Math.round(startViews + (targetViews - startViews) * dayFactor + (Math.random() - 0.5) * 5000);

      // Fluctuate product engagement
      seedState.product.engagement.dailyActiveUsersDAU = Math.round(15000 + dayFactor * 3500 + (Math.random() - 0.5) * 800);
      seedState.product.engagement.monthlyActiveUsersMAU = Math.round(55000 + dayFactor * 7000 + (Math.random() - 0.5) * 1500);
      seedState.product.engagement.dauToMauRatioPercent = parseFloat(((seedState.product.engagement.dailyActiveUsersDAU / seedState.product.engagement.monthlyActiveUsersMAU) * 100).toFixed(1));

      // Fluctuate infrastructure uptime
      seedState.infrastructure.availability.overallSystemUptimePercent = parseFloat((99.8 + (Math.random() * 0.19)).toFixed(3));
      seedState.infrastructure.availability.apiResponseTimeAvgMs = Math.round(140 - dayFactor * 16 + (Math.random() - 0.5) * 10);

      // Compute global health
      seedState.globalHealthScore = parseFloat(
        (
          (seedState.infrastructure.availability.overallSystemUptimePercent / 100 +
            (100 - seedState.marketing.traffic.averageBounceRatePercent) / 100 +
            (100 - seedState.customers.retention.customerChurnRateMonthlyPercent) / 100) /
          3
        ).toFixed(2)
      );

      const checksum = this.calculateChecksum(seedState);
      const versionMetadata: StateVersionMetadata = {
        stateVersion: seedState.stateId,
        timestamp: seedState.timestamp,
        connectorSource: "historical_seeder",
        changeSummary: `Automated historical state trace snapshot for day -${i}`,
        checksum,
      };

      const snapshot: VersionedStateSnapshot = {
        versionMetadata,
        state: seedState,
      };

      this.customSnapshots.push(snapshot);
    }
  }
}
