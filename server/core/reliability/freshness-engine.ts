/**
 * @file freshness-engine.ts
 * @description Calculates data freshness scores and identifies stale connectors.
 */

export class FreshnessEngine {
  public static calculate(lastSyncTime: string | null, expectedIntervalMs: number): number {
    if (!lastSyncTime) return 0;
    
    const lastSync = new Date(lastSyncTime).getTime();
    const now = Date.now();
    const age = now - lastSync;
    
    if (age <= expectedIntervalMs) {
      return 1.0;
    }
    
    // Decay linearly, reach 0 at 3x expected interval
    const score = 1.0 - ((age - expectedIntervalMs) / (expectedIntervalMs * 2));
    return Math.max(0, score);
  }
}
