/**
 * @file trend-engine.ts
 * @description Analyzes social, search, and seasonal trends for strategic prioritization.
 */

export interface MarketTrend {
  id: string;
  topic: string;
  category: "SEARCH" | "SEASONAL" | "AUDIENCE";
  momentumScore: number; // 0 to 100
  predictedDurationDays: number;
}

export class TrendEngine {
  public static getActiveTrends(): MarketTrend[] {
    return [
      {
        id: "tr-001",
        topic: "Autonomous Multi-Agent Goal Trees",
        category: "SEARCH",
        momentumScore: 94,
        predictedDurationDays: 120
      },
      {
        id: "tr-002",
        topic: "Summer Dev-Break seasonal RPM Dip",
        category: "SEASONAL",
        momentumScore: 75,
        predictedDurationDays: 45
      },
      {
        id: "tr-003",
        topic: "Rapid Interactive Coding Playgrounds",
        category: "AUDIENCE",
        momentumScore: 88,
        predictedDurationDays: 90
      }
    ];
  }
}
