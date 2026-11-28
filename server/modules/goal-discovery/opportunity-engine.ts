/**
 * @file opportunity-engine.ts
 * @description Identifies business/content opportunities and calculates scores, impact, and urgency.
 */

import { goalDb, OpportunityNode } from "./goal-db";
import { CompetitorScanner } from "./competitor-scanner";
import { TrendEngine } from "./trend-engine";

export class OpportunityEngine {
  public static scanOpportunities(): OpportunityNode[] {
    const competitorIncidents = CompetitorScanner.scanCompetitors();
    const activeTrends = TrendEngine.getActiveTrends();
    const results: OpportunityNode[] = [];

    // 1. Process abandoned competitor niches
    competitorIncidents.forEach((incident, index) => {
      if (incident.isAbandoned && incident.marketGapScore > 70) {
        const id = `opp-comp-${index}-${Date.now()}`;
        const node: OpportunityNode = {
          id,
          title: `Capitalize on ${incident.nicheTopic} Niche`,
          description: `Detected that competitor '${incident.name}' abandoned focus in '${incident.nicheTopic}'. This leaves high-relevance intent available for acquisition.`,
          score: incident.marketGapScore,
          confidence: 90,
          impact: incident.marketGapScore > 85 ? "HIGH" : "MEDIUM",
          urgency: "HIGH",
          detectedAt: new Date().toISOString()
        };
        goalDb.opportunities.set(id, node);
        results.push(node);
      }
    });

    // 2. Process high-momentum trends
    activeTrends.forEach((trend, index) => {
      if (trend.momentumScore > 85) {
        const id = `opp-trend-${index}-${Date.now()}`;
        const node: OpportunityNode = {
          id,
          title: `Target Trend: ${trend.topic}`,
          description: `High search momentum (${trend.momentumScore}/100) detected in topic '${trend.topic}'. Expected to persist for at least ${trend.predictedDurationDays} days.`,
          score: trend.momentumScore,
          confidence: 85,
          impact: "HIGH",
          urgency: trend.momentumScore > 90 ? "HIGH" : "MEDIUM",
          detectedAt: new Date().toISOString()
        };
        goalDb.opportunities.set(id, node);
        results.push(node);
      }
    });

    goalDb.metrics.opportunitiesDetected += results.length;
    return results;
  }
}
