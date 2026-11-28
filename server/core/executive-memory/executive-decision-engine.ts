/**
 * @file executive-decision-engine.ts
 * @description Matches current enterprise conditions against historical cases to rank recommendations.
 */

import { ExecutiveMemoryStore } from "./executive-memory-store";
import { ExecutivePatternEngine } from "./executive-pattern-engine";
import { ExecutiveConfidenceEngine } from "./executive-confidence-engine";
import { ExecutiveStrategyLibrary } from "./executive-strategy-library";

export interface DecisionRecommendation {
  id: string;
  strategyId: string;
  strategyName: string;
  confidence: number;
  reasoning: string;
  similarCaseId?: string;
}

export class ExecutiveDecisionEngine {
  public static getRecommendations(currentContext: Record<string, any>): DecisionRecommendation[] {
    const historicalCases = ExecutiveMemoryStore.getCases();
    const recommendations: DecisionRecommendation[] = [];

    // Analyze historical cases for similarity
    for (const hCase of historicalCases) {
      const similarity = ExecutivePatternEngine.calculateSimilarity(currentContext, hCase);
      
      if (similarity > 0.3) { // Threshold for relevance
        const strategy = ExecutiveStrategyLibrary.getStrategy(hCase.strategyId);
        if (strategy) {
          const confidence = ExecutiveConfidenceEngine.calculateConfidence(
            similarity, 
            strategy.successRate, 
            strategy.applicationCount
          );

          recommendations.push({
            id: `rec_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            strategyId: strategy.id,
            strategyName: strategy.name,
            confidence,
            reasoning: `Based on a ${Math.round(similarity * 100)}% match with historical case ${hCase.id}, which had a ${Math.round(strategy.successRate * 100)}% success rate over ${strategy.applicationCount} applications.`,
            similarCaseId: hCase.id,
          });
        }
      }
    }

    // Sort by highest confidence
    return recommendations.sort((a, b) => b.confidence - a.confidence);
  }
}
