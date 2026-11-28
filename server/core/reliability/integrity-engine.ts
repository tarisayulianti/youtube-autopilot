/**
 * @file integrity-engine.ts
 * @description Checks data payload integrity, clock drift, and replay detection.
 */

export class IntegrityEngine {
  public static calculate(
    clockDriftMs: number, 
    duplicateCount: number, 
    schemaVersionMismatch: boolean
  ): number {
    let score = 1.0;
    
    // Penalty for clock drift
    if (Math.abs(clockDriftMs) > 1000) score -= 0.1;
    if (Math.abs(clockDriftMs) > 5000) score -= 0.2;
    
    // Penalty for duplicates
    if (duplicateCount > 0) score -= Math.min(0.3, duplicateCount * 0.05);
    
    // Schema mismatch is a severe integrity penalty
    if (schemaVersionMismatch) score -= 0.5;
    
    return Math.max(0, score);
  }
  
  public static calculateClockDrift(payloadTimestamp: string): number {
    const payloadTime = new Date(payloadTimestamp).getTime();
    return Date.now() - payloadTime;
  }
}
