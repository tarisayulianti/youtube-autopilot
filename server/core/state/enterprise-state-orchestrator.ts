/**
 * @file enterprise-state-orchestrator.ts
 * @description Coordinates transaction pipelines across the State Sync Layer components, logging operational metrics.
 */

import { StandardNormalizedEntity } from "../../connectors/normalization/entity-mapper";
import { VersionedStateSnapshot } from "./enterprise-state";
import { EnterpriseStateSync } from "./enterprise-state-sync";

export interface SyncPerformanceMetrics {
  totalSyncAttempts: number;
  successfulSyncs: number;
  failedSyncs: number;
  averageProcessingTimeMs: number;
  lastSyncTimestamp: string | null;
}

export class EnterpriseStateOrchestrator {
  private static metrics: SyncPerformanceMetrics = {
    totalSyncAttempts: 0,
    successfulSyncs: 0,
    failedSyncs: 0,
    averageProcessingTimeMs: 0,
    lastSyncTimestamp: null,
  };

  private static totalProcessingTimeMs = 0;

  /**
   * Orchestrates the complete state transition flow:
   * Telemetry Bus -> Normalized Entity -> State Validator -> State Diff Engine -> Atomic State Merge -> Version History -> EnterpriseState -> Subscribers
   */
  public static async orchestrateSync(
    entities: StandardNormalizedEntity[],
    connectorSource: string,
    changeSummary: string
  ): Promise<VersionedStateSnapshot> {
    const startTime = Date.now();
    this.metrics.totalSyncAttempts++;

    try {
      const snapshot = EnterpriseStateSync.syncEntities(entities, connectorSource, changeSummary);
      
      // Update success metrics
      this.metrics.successfulSyncs++;
      const latency = Date.now() - startTime;
      this.totalProcessingTimeMs += latency;
      this.metrics.averageProcessingTimeMs = parseFloat((this.totalProcessingTimeMs / this.metrics.successfulSyncs).toFixed(2));
      this.metrics.lastSyncTimestamp = new Date().toISOString();

      return snapshot;
    } catch (err: any) {
      this.metrics.failedSyncs++;
      console.warn(`[EnterpriseStateOrchestrator] Synchronizer pipeline failed: ${err.message}`);
      throw err;
    }
  }

  /**
   * Fetches sync layer operational execution statistics.
   */
  public static getPerformanceMetrics(): SyncPerformanceMetrics {
    return { ...this.metrics };
  }

  /**
   * Resets orchestrator operational stats.
   */
  public static resetMetrics(): void {
    this.metrics = {
      totalSyncAttempts: 0,
      successfulSyncs: 0,
      failedSyncs: 0,
      averageProcessingTimeMs: 0,
      lastSyncTimestamp: null,
    };
    this.totalProcessingTimeMs = 0;
  }
}
