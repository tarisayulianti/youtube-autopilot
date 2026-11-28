/**
 * @file execution-score-manager.ts
 * @description Execution Score Manager for EAOS v2.
 * Computes composite execution quality, operational efficiency, system stability, and autonomous reliability scores.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on quality metric aggregation, composite execution scoring, and score update event publishing.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface ExecutionScoreCard {
  executionId: string;
  qualityScore: number; // 0-100
  efficiencyScore: number; // 0-100
  stabilityScore: number; // 0-100
  reliabilityScore: number; // 0-100
  compositeScore: number; // 0-100
  evaluatedAt: Date;
}

export class ExecutionScoreManager {
  private static instance: ExecutionScoreManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private scores: Map<string, ExecutionScoreCard> = new Map();

  private constructor() {}

  public static getInstance(): ExecutionScoreManager {
    if (!ExecutionScoreManager.instance) {
      ExecutionScoreManager.instance = new ExecutionScoreManager();
    }
    return ExecutionScoreManager.instance;
  }

  /**
   * Computes composite score card for an autonomous execution.
   */
  public async computeScore(
    executionId: string,
    quality = 98,
    efficiency = 95,
    stability = 99,
    reliability = 97
  ): Promise<ExecutionScoreCard> {
    const compositeScore = Math.round((quality + efficiency + stability + reliability) / 4);

    const scoreCard: ExecutionScoreCard = {
      executionId,
      qualityScore: quality,
      efficiencyScore: efficiency,
      stabilityScore: stability,
      reliabilityScore: reliability,
      compositeScore,
      evaluatedAt: new Date()
    };

    this.scores.set(executionId, scoreCard);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'execution.score.updated',
        source: 'execution-score-manager',
        payload: { executionId, compositeScore, quality, efficiency }
      })
    );

    return scoreCard;
  }

  public getScore(executionId: string): ExecutionScoreCard | null {
    return this.scores.get(executionId) || null;
  }
}
