/**
 * @file executive-action-ledger.ts
 * @description Immutable ledger storing problem, recommendation, approval, outcome, and effectiveness.
 */

export interface LedgerEntry {
  id: string;
  timestamp: string;
  problemContext: Record<string, any>;
  recommendationId: string;
  strategyId: string;
  humanApproved: boolean;
  finalOutcome: string;
  effectivenessScore: number; // 0.0 to 1.0
}

export class ExecutiveActionLedger {
  private static entries: LedgerEntry[] = [
    {
      id: "ledg_001",
      timestamp: new Date(Date.now() - 30 * 86400000).toISOString(),
      problemContext: { trafficDrop: true },
      recommendationId: "rec_prev_1",
      strategyId: "strat_marketing_boost",
      humanApproved: true,
      finalOutcome: "Traffic recovered by 18% within 7 days.",
      effectivenessScore: 0.85,
    },
    {
      id: "ledg_002",
      timestamp: new Date(Date.now() - 15 * 86400000).toISOString(),
      problemContext: { apiLatency: "high" },
      recommendationId: "rec_prev_2",
      strategyId: "strat_scale_infra",
      humanApproved: true,
      finalOutcome: "Latency stabilized to p95 < 200ms.",
      effectivenessScore: 0.92,
    }
  ];

  public static addEntry(entry: LedgerEntry) {
    this.entries.push(entry);
  }

  public static getEntries(): LedgerEntry[] {
    return [...this.entries];
  }
}
