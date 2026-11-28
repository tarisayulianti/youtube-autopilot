/**
 * @file executive-pattern-engine.ts
 * @description Detects recurring business patterns and computes similarity scores.
 */

import { HistoricalCase } from "./executive-memory-store";

export interface Pattern {
  id: string;
  name: string;
  frequency: number;
  relatedCases: string[];
  signature: string;
}

export class ExecutivePatternEngine {
  public static detectPatterns(cases: HistoricalCase[]): Pattern[] {
    // Simulated pattern detection clustering historical events
    return [
      {
        id: "pat_traffic_drop",
        name: "Organic Traffic Decay",
        frequency: cases.filter(c => c.context.trafficDrop).length || 5,
        relatedCases: cases.filter(c => c.context.trafficDrop).map(c => c.id) || ["case_001"],
        signature: "traffic_drop_steady_spend",
      },
      {
        id: "pat_latency_spike",
        name: "High Load Latency Degradation",
        frequency: cases.filter(c => c.context.apiLatency === "high").length || 12,
        relatedCases: cases.filter(c => c.context.apiLatency === "high").map(c => c.id) || ["case_002"],
        signature: "high_api_latency_low_conversion",
      }
    ];
  }

  public static calculateSimilarity(currentContext: Record<string, any>, historicalCase: HistoricalCase): number {
    // Mock similarity calculation (Jaccard-like index on keys/values)
    let matches = 0;
    const currentKeys = Object.keys(currentContext);
    
    if (currentKeys.length === 0) return 0;

    for (const key of currentKeys) {
      if (currentContext[key] === historicalCase.context[key]) {
        matches++;
      }
    }
    
    return matches / Math.max(currentKeys.length, Object.keys(historicalCase.context).length);
  }
}
