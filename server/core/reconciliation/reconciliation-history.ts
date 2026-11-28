/**
 * @file reconciliation-history.ts
 * @description Maintains historical reconciliation scores.
 */

export class ReconciliationHistory {
  public static getHistory(): any[] {
    // Generate simulated 14-day history
    return Array.from({ length: 14 }).map((_, i) => ({
      date: new Date(Date.now() - (13 - i) * 86400000).toISOString().split("T")[0],
      score: 0.85 + Math.random() * 0.15,
      anomalies: Math.floor(Math.random() * 3),
    }));
  }
}
