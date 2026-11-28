/**
 * @file storage-topology-manager.ts
 * @description Enterprise Storage Topology Manager for EAOS v2.
 * Oversees data storage read/write routing configurations, replication policies,
 * multi-provider execution routes, disaster recovery routing, and backup storage failovers.
 *
 * @architecture Enterprise Storage & Replication Topology
 * @cohesion High - Focused on abstract data persistence routing and provider prioritization.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type StorageProviderType = 'JSON' | 'FIRESTORE' | 'POSTGRES' | 'FUTURE_MOCK';

export interface StorageRouteConfig {
  primaryProvider: StorageProviderType;
  failoverProvider: StorageProviderType;
  replicationSync: 'SYNC' | 'ASYNC';
  enableReadSplitting: boolean;
}

export class StorageTopologyManager {
  private static instance: StorageTopologyManager;
  private config: StorageRouteConfig = {
    primaryProvider: 'JSON', // Defaults to local JSON sync storage
    failoverProvider: 'FIRESTORE',
    replicationSync: 'ASYNC',
    enableReadSplitting: true
  };

  private activeProviders: Set<StorageProviderType> = new Set(['JSON', 'FIRESTORE', 'POSTGRES']);
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {}

  public static getInstance(): StorageTopologyManager {
    if (!StorageTopologyManager.instance) {
      StorageTopologyManager.instance = new StorageTopologyManager();
    }
    return StorageTopologyManager.instance;
  }

  /**
   * Returns the appropriate active provider for storage write operations.
   */
  public routeWrite(): StorageProviderType {
    if (this.activeProviders.has(this.config.primaryProvider)) {
      return this.config.primaryProvider;
    }
    // Failover to secondary backup provider if primary is offline
    if (this.activeProviders.has(this.config.failoverProvider)) {
      return this.config.failoverProvider;
    }
    return 'JSON'; // Safe fallback
  }

  /**
   * Returns the appropriate provider for reading data (supporting load splitting).
   */
  public routeRead(): StorageProviderType {
    if (this.config.enableReadSplitting && this.activeProviders.has('POSTGRES')) {
      return 'POSTGRES'; // Read from replica postgres high scale cluster
    }
    return this.routeWrite();
  }

  /**
   * Simulated status check indicating database provider down events.
   */
  public async simulateProviderOutage(provider: StorageProviderType): Promise<void> {
    if (this.activeProviders.has(provider)) {
      this.activeProviders.delete(provider);
      
      // Publish failover event
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'cluster.failover.started',
          source: 'storage-topology-manager',
          payload: { failedProvider: provider, nextRoute: this.routeWrite() }
        })
      );

      // Finalize failover
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'cluster.failover.completed',
          source: 'storage-topology-manager',
          payload: { recoveredRoute: this.routeWrite() }
        })
      );
    }
  }

  /**
   * Restores a previously failed storage provider.
   */
  public restoreProvider(provider: StorageProviderType): void {
    this.activeProviders.add(provider);
  }

  /**
   * Updates routing and configuration schemas dynamically.
   */
  public updateTopologyConfig(newConfig: Partial<StorageRouteConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  public getTopologyConfig(): StorageRouteConfig {
    return { ...this.config };
  }

  public getActiveProviders(): StorageProviderType[] {
    return Array.from(this.activeProviders);
  }
}
