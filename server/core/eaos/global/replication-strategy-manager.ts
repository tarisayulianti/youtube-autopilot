/**
 * @file replication-strategy-manager.ts
 * @description Enterprise Replication Strategy Manager for EAOS v2.
 * Administers replication topologies (Active-Active, Active-Passive, Primary-Replica, Multi-Master, Read Replica, Write Replica).
 *
 * @architecture Global Geo-Distributed Infrastructure Layer
 * @cohesion High - Focused on active replication strategy selection, rules definition, and target routing models.
 */

export type StrategyType =
  | 'ACTIVE_ACTIVE'
  | 'ACTIVE_PASSIVE'
  | 'PRIMARY_REPLICA'
  | 'MULTI_MASTER'
  | 'READ_REPLICA'
  | 'WRITE_REPLICA';

export interface ReplicationStrategy {
  id: string;
  type: StrategyType;
  description: string;
  syncConsistencyLevel: 'EVENTUAL' | 'STRONG' | 'READ_YOUR_WRITES';
  allowedRegions: string[];
}

export class ReplicationStrategyManager {
  private static instance: ReplicationStrategyManager;
  private strategies: Map<string, ReplicationStrategy> = new Map();
  private activeStrategyId = 'strat-active-active';

  private constructor() {
    this.seedDefaultStrategies();
  }

  public static getInstance(): ReplicationStrategyManager {
    if (!ReplicationStrategyManager.instance) {
      ReplicationStrategyManager.instance = new ReplicationStrategyManager();
    }
    return ReplicationStrategyManager.instance;
  }

  private seedDefaultStrategies(): void {
    const defaults: ReplicationStrategy[] = [
      {
        id: 'strat-active-active',
        type: 'ACTIVE_ACTIVE',
        description: 'Global Active-Active multi-region mesh with eventual consistency and vector clocks.',
        syncConsistencyLevel: 'EVENTUAL',
        allowedRegions: ['us-central1', 'europe-west1', 'asia-southeast1']
      },
      {
        id: 'strat-primary-replica',
        type: 'PRIMARY_REPLICA',
        description: 'Single Primary writer in us-central1 with asynchronous read replicas in europe and asia.',
        syncConsistencyLevel: 'READ_YOUR_WRITES',
        allowedRegions: ['us-central1', 'europe-west1', 'asia-southeast1']
      }
    ];

    for (const strat of defaults) {
      this.strategies.set(strat.id, strat);
    }
  }

  public getActiveStrategy(): ReplicationStrategy {
    return this.strategies.get(this.activeStrategyId) || Array.from(this.strategies.values())[0];
  }

  public setStrategy(strategyId: string): boolean {
    if (this.strategies.has(strategyId)) {
      this.activeStrategyId = strategyId;
      return true;
    }
    return false;
  }

  public listStrategies(): ReplicationStrategy[] {
    return Array.from(this.strategies.values());
  }
}
