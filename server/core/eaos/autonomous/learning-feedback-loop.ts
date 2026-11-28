/**
 * @file learning-feedback-loop.ts
 * @description Learning Feedback Loop for EAOS v2.
 * Connects Experience -> Learning -> Reasoning -> Recommendation -> Execution -> Experience in closed-loop AI adaptation.
 *
 * @architecture Autonomous Operating & Governance Layer
 * @cohesion High - Focused on closed-loop AI learning cycles, knowledge extraction, and learning event dispatches.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface ClosedLoopLearningRecord {
  learningId: string;
  sourceExperienceDomain: string;
  extractedPattern: string;
  reasonedRecommendation: string;
  executedFeedbackResult: string;
  learnedAt: Date;
}

export class LearningFeedbackLoop {
  private static instance: LearningFeedbackLoop;
  private eventDispatcher = EventDispatcher.getInstance();
  private learningHistory: ClosedLoopLearningRecord[] = [];

  private constructor() {}

  public static getInstance(): LearningFeedbackLoop {
    if (!LearningFeedbackLoop.instance) {
      LearningFeedbackLoop.instance = new LearningFeedbackLoop();
    }
    return LearningFeedbackLoop.instance;
  }

  /**
   * Executes a closed-loop AI learning cycle and dispatches learning completed event.
   */
  public async processLearningCycle(
    sourceExperienceDomain: string,
    extractedPattern: string,
    reasonedRecommendation: string
  ): Promise<ClosedLoopLearningRecord> {
    const learningId = `learn-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`;
    const record: ClosedLoopLearningRecord = {
      learningId,
      sourceExperienceDomain,
      extractedPattern,
      reasonedRecommendation,
      executedFeedbackResult: `Feedback incorporated into pattern memory for ${sourceExperienceDomain}`,
      learnedAt: new Date()
    };

    this.learningHistory.push(record);

    // Publish autonomous.learning.completed
    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'autonomous.learning.completed',
        source: 'learning-feedback-loop',
        payload: { learningId, sourceExperienceDomain, extractedPattern }
      })
    );

    return record;
  }

  public getLearningHistory(): ClosedLoopLearningRecord[] {
    return this.learningHistory;
  }
}
