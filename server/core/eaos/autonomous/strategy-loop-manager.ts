/**
 * @file strategy-loop-manager.ts
 * @description Strategy Loop Manager for EAOS v2.
 * Implements long-term strategic planning cycles, aligning multi-quarter objectives with enterprise evolution roadmaps.
 *
 * @architecture Autonomous Operating & Governance Layer
 * @cohesion High - Focused on long-range strategic cycles, horizon planning, and strategy event emission.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface StrategicCycleReport {
  strategyId: string;
  horizonName: string; // e.g. 'Q3-Q4 Growth & Autonomy'
  strategicObjectivesCount: number;
  roadmapAlignmentScore: number;
  updatedAt: Date;
}

export class StrategyLoopManager {
  private static instance: StrategyLoopManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private activeStrategy: StrategicCycleReport;

  private constructor() {
    this.activeStrategy = {
      strategyId: 'strat-2026-v2',
      horizonName: 'Enterprise Autonomous Operating System v2 Full Evolution',
      strategicObjectivesCount: 12,
      roadmapAlignmentScore: 100.0,
      updatedAt: new Date()
    };
  }

  public static getInstance(): StrategyLoopManager {
    if (!StrategyLoopManager.instance) {
      StrategyLoopManager.instance = new StrategyLoopManager();
    }
    return StrategyLoopManager.instance;
  }

  /**
   * Updates enterprise strategy and dispatches strategy updated event.
   */
  public async updateStrategy(horizonName: string, objectivesCount: number): Promise<StrategicCycleReport> {
    const strategyId = `strat-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`;
    this.activeStrategy = {
      strategyId,
      horizonName,
      strategicObjectivesCount: objectivesCount,
      roadmapAlignmentScore: 99.8,
      updatedAt: new Date()
    };

    // Publish autonomous.strategy.updated
    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'autonomous.strategy.updated',
        source: 'strategy-loop-manager',
        payload: { strategyId, horizonName, strategicObjectivesCount: objectivesCount }
      })
    );

    return this.activeStrategy;
  }

  public getActiveStrategy(): StrategicCycleReport {
    return this.activeStrategy;
  }
}
