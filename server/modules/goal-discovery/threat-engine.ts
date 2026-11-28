/**
 * @file threat-engine.ts
 * @description Analyzes metrics to find operational threats (low CTR, dropping RPM, high churn) and drafts mitigation goals.
 */

import { goalDb, ThreatNode } from "./goal-db";
import { MarketScanner } from "./market-scanner";

export class ThreatEngine {
  public static scanThreats(): ThreatNode[] {
    const metrics = MarketScanner.scanActiveMetrics();
    const results: ThreatNode[] = [];

    // 1. Check if Views are declining
    if (metrics.viewsTrendWeekly < 0) {
      const id = `thr-views-${Date.now()}`;
      const node: ThreatNode = {
        id,
        title: `Weekly Views Decline Detected`,
        description: `Channel views decreased by ${Math.abs(metrics.viewsTrendWeekly)}% over the last weekly cycle. Potential retention breakdown or search visibility decay.`,
        score: Math.min(Math.abs(metrics.viewsTrendWeekly) * 10, 95),
        confidence: 92,
        impact: "HIGH",
        urgency: "HIGH",
        detectedAt: new Date().toISOString()
      };
      goalDb.threats.set(id, node);
      results.push(node);
    }

    // 2. Check low RPM
    if (metrics.currentRpm < metrics.expectedRpm) {
      const id = `thr-rpm-${Date.now()}`;
      const node: ThreatNode = {
        id,
        title: `RPM Revenue Efficiency Deviation`,
        description: `Current RPM ($${metrics.currentRpm.toFixed(2)}) is lower than targeted baseline of $${metrics.expectedRpm.toFixed(2)}. Indicates non-optimal advertiser matching.`,
        score: 75,
        confidence: 88,
        impact: "MEDIUM",
        urgency: "HIGH",
        detectedAt: new Date().toISOString()
      };
      goalDb.threats.set(id, node);
      results.push(node);
    }

    // 3. Audience retention drop off
    if (metrics.averageRetentionPercent < 45) {
      const id = `thr-retention-${Date.now()}`;
      const node: ThreatNode = {
        id,
        title: `Audience Interest Retention Decay`,
        description: `Average video retention sits at ${metrics.averageRetentionPercent}%, signifying drop-offs prior to core segments. Mitigate by altering delivery pacing.`,
        score: 82,
        confidence: 90,
        impact: "HIGH",
        urgency: "MEDIUM",
        detectedAt: new Date().toISOString()
      };
      goalDb.threats.set(id, node);
      results.push(node);
    }

    goalDb.metrics.threatsDetected += results.length;
    return results;
  }
}
