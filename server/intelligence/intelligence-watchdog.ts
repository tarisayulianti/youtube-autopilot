/**
 * @file intelligence-watchdog.ts
 * @description Audits intelligence engine reasoning results to eliminate logical contradictions, cognitive drift, or invalid scores.
 */

import { EnterpriseStateManager } from "../core/state/enterprise-state-manager";
import { ExecutiveScores } from "./executive-score-engine";
import { RiskFactor } from "./risk-engine";
import { OpportunityFactor } from "./opportunity-engine";

export interface WatchdogAuditResult {
  passed: boolean;
  confidenceScore: number; // 0 - 100 rating
  contradictions: string[];
  anomalies: string[];
  auditTimestamp: string;
}

export class IntelligenceWatchdog {
  /**
   * Runs logical audit over active engine outputs.
   */
  public static auditReasoning(
    scores: ExecutiveScores,
    risks: RiskFactor[],
    opportunities: OpportunityFactor[]
  ): WatchdogAuditResult {
    const state = EnterpriseStateManager.getCurrentState();
    const contradictions: string[] = [];
    const anomalies: string[] = [];
    let deductionPoints = 0;

    // NULLABLE: uptime null = belum terukur, BUKAN 0%. Cek kontradiksi
    // stabilitas & degradasi hanya jalan bila uptime terukur — kalau
    // tidak, keduanya menuduh sistem "degraded" dari nol data.
    const uptime = state.infrastructure?.availability?.overallSystemUptimePercent ?? null;
    const runRate = state.finance?.revenue?.monthlyRecurringRevenueMRR ?? 0;

    // 1. Check Contradiction: High Stability Score but Low System Uptime
    // NULLABLE: stabilityScore null = skor tak dapat dihitung, bukan skor
    // rendah — cek kontradiksi hanya jalan bila skornya ada.
    if (uptime != null && scores.stabilityScore != null && scores.stabilityScore > 85 && uptime < 99.5) {
      contradictions.push(`Stability score is highly rated (${scores.stabilityScore}/100) but core uptime is beneath safety targets (${uptime}%).`);
      deductionPoints += 15;
    }

    // 2. Check Contradiction: Cost Reduction recommended but cloud waste is negligible
    const cloudWaste = state.infrastructure?.cost?.idleResourceWastedSpendUSD || 0;
    const hasCloudWasteRec = opportunities.some(o => o.id === "opp-ops-01");
    if (cloudWaste === 0 && hasCloudWasteRec) {
      contradictions.push("Reclaiming cloud waste is marked as an active opportunity but recorded idle spend is $0.");
      deductionPoints += 10;
    }

    // 3. Check Anomaly: Negative or out of bounds financial values
    if (runRate < 0) {
      anomalies.push(`Anomalous negative run rate metrics detected: MRR is $${runRate}.`);
      deductionPoints += 25;
    }

    // 4. Check Anomaly: Zero active risks in a degraded system
    if (uptime != null && uptime < 98.0 && !risks.some(r => r.category === "STABILITY" && r.severity === "CRITICAL")) {
      anomalies.push("System availability is degraded, but no critical stability risks were registered.");
      deductionPoints += 15;
    }

    const confidenceScore = Math.max(0, 100 - deductionPoints);
    const passed = confidenceScore >= 75 && contradictions.length === 0;

    return {
      passed,
      confidenceScore,
      contradictions,
      anomalies,
      auditTimestamp: new Date().toISOString()
    };
  }
}
