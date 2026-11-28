/**
 * @file enterprise-state-validator.ts
 * @description Core validation rules for State Transitions inside the Enterprise State Synchronization Layer.
 */

import { EnterpriseState } from "./enterprise-state";
import { EnterpriseStateStore } from "./enterprise-state-store";

export interface StateValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class EnterpriseStateValidator {
  /**
   * Evaluates state transaction validity prior to committing.
   */
  public static validateTransition(
    currentState: EnterpriseState, 
    nextState: EnterpriseState, 
    updateTimestamp: string
  ): StateValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!nextState) {
      return { isValid: false, errors: ["Target state object is null or undefined."], warnings };
    }

    // 1. Structure Check (Schema Mismatch)
    const structuralIssues = this.verifySchemaStructure(nextState);
    errors.push(...structuralIssues.errors);

    // 2. Numerical Safety Check (NaN / Infinity)
    const safetyIssues = this.deepSafetyCheck(nextState);
    errors.push(...safetyIssues.errors);

    // 3. Stale Updates (Chronological Integrity)
    if (currentState && currentState.timestamp && updateTimestamp) {
      const currentMs = new Date(currentState.timestamp).getTime();
      const nextMs = new Date(updateTimestamp).getTime();
      
      if (!isNaN(currentMs) && !isNaN(nextMs)) {
        if (nextMs < currentMs) {
          errors.push(`Stale update: Transition timestamp (${updateTimestamp}) is chronologically older than current state (${currentState.timestamp}).`);
        }
      }
    }

    // 4. Duplicate Check
    const store = EnterpriseStateStore.getInstance();
    const nextChecksum = store.calculateChecksum(nextState);
    const history = store.getHistory();
    const isDuplicate = history.some(snap => snap.versionMetadata.checksum === nextChecksum);
    if (isDuplicate) {
      warnings.push("Identical state update: Proposed state is structurally identical to an existing snapshot.");
    }

    // 5. Negative Metrics Checks (counts, revenues, durations must be positive/non-negative)
    this.verifyNonNegativeFields(nextState, errors);

    // 6. Valid State Transition Bounds (e.g. uptime must be <= 100%, bounce rates <= 100%, conversion rates <= 100%)
    this.verifyPercentageRanges(nextState, errors);

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Verifies standard nested schemas are preserved.
   */
  private static verifySchemaStructure(state: EnterpriseState): { errors: string[] } {
    const errors: string[] = [];
    const primarySectors: (keyof EnterpriseState)[] = [
      "finance", 
      "marketing", 
      "sales", 
      "product", 
      "engineering", 
      "infrastructure", 
      "customers", 
      "growth"
    ];

    for (const sector of primarySectors) {
      if (!state[sector] || typeof state[sector] !== "object") {
        errors.push(`Schema mismatch: Missing or corrupted sector "${sector}" in target state.`);
      }
    }

    return { errors };
  }

  /**
   * Deep scans properties to flag illegal NaN or Infinity values.
   */
  private static deepSafetyCheck(obj: any, path = "state"): { errors: string[] } {
    const errors: string[] = [];

    if (obj === null || obj === undefined) {
      return { errors };
    }

    if (typeof obj === "number") {
      if (isNaN(obj)) {
        errors.push(`Numerical anomaly: Property "${path}" is NaN.`);
      } else if (!isFinite(obj)) {
        errors.push(`Numerical anomaly: Property "${path}" is Infinite.`);
      }
    } else if (typeof obj === "object") {
      for (const key of Object.keys(obj)) {
        // Skip metadata comparison fields if necessary
        if (key === "metadata" || key === "aiInsights" || key === "risks" || key === "opportunities") continue;
        const subResult = this.deepSafetyCheck(obj[key], `${path}.${key}`);
        errors.push(...subResult.errors);
      }
    }

    return { errors };
  }

  /**
   * Asserts logical numerical boundaries on fields that are mathematically non-negative.
   * Null = belum terukur, bukan pelanggaran — hanya nilai nyata yang diperiksa.
   */
  private static verifyNonNegativeFields(state: EnterpriseState, errors: string[]): void {
    const check = (value: number | null | undefined, message: string) => {
      if (value != null && value < 0) errors.push(message);
    };
    // Finance bounds
    check(state.finance?.revenue?.monthlyRecurringRevenueMRR, "Finance integrity violation: MRR cannot be negative.");
    check(state.finance?.cost?.customerAcquisitionCostCAC, "Finance integrity violation: CAC cannot be negative.");

    // Marketing channel counts
    check(state.marketing?.channels?.youtubeSubscriberCount, "Marketing integrity violation: YouTube subscriber count cannot be negative.");
    check(state.marketing?.channels?.youtubeTotalViews30d, "Marketing integrity violation: YouTube Views cannot be negative.");

    // Infrastructure metrics
    check(state.infrastructure?.availability?.apiResponseTimeAvgMs, "Infrastructure integrity violation: API response latency cannot be negative.");

    // Customer support counters
    check(state.customers?.support?.openTicketsCount, "Customer Support integrity violation: Open tickets count cannot be negative.");
  }

  /**
   * Verifies percentage domains remain inside [0, 100].
   * Null = belum terukur, bukan pelanggaran.
   */
  private static verifyPercentageRanges(state: EnterpriseState, errors: string[]): void {
    // System uptime bound [0, 100]
    const uptime = state.infrastructure?.availability?.overallSystemUptimePercent;
    if (uptime != null && (uptime < 0 || uptime > 100)) {
      errors.push(`Infrastructure value exception: Overall System Uptime (${uptime}%) is outside bounds [0-100].`);
    }

    // Bounce rate bound [0, 100]
    const bounce = state.marketing?.traffic?.averageBounceRatePercent;
    if (bounce != null && (bounce < 0 || bounce > 100)) {
      errors.push(`Marketing value exception: Traffic Bounce Rate (${bounce}%) is outside bounds [0-100].`);
    }

    // Churn rate bounds
    const churn = state.customers?.retention?.customerChurnRateMonthlyPercent;
    if (churn != null && (churn < 0 || churn > 100)) {
      errors.push(`Customer Retention exception: Churn rate (${churn}%) is outside bounds [0-100].`);
    }
  }
}
