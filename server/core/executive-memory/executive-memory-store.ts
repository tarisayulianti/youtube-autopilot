/**
 * @file executive-memory-store.ts
 * @description Immutable storage of past executive decisions, pattern indexing, and historical retrieval.
 */

export interface HistoricalCase {
  id: string;
  timestamp: string;
  context: Record<string, any>;
  strategyId: string;
  outcomeScore: number; // 0.0 to 1.0
}

export class ExecutiveMemoryStore {
  private static cases: HistoricalCase[] = [];

  public static addCase(historicalCase: HistoricalCase) {
    this.cases.push(historicalCase);
  }

  public static getCases(): HistoricalCase[] {
    if (this.cases.length === 0) {
      // Seed with some mock data
      return [
        {
          id: "case_001",
          timestamp: new Date(Date.now() - 30 * 86400000).toISOString(),
          context: { trafficDrop: true, marketingSpend: "stable" },
          strategyId: "strat_marketing_boost",
          outcomeScore: 0.85,
        },
        {
          id: "case_002",
          timestamp: new Date(Date.now() - 15 * 86400000).toISOString(),
          context: { apiLatency: "high", conversionRate: "dropping" },
          strategyId: "strat_scale_infra",
          outcomeScore: 0.92,
        }
      ];
    }
    return [...this.cases];
  }
}
