/**
 * @file optimization-recommender.ts
 * @description Formulates concrete, actionable recommendations based on anomalies and bottle-necks.
 */

import { optDb, OptimizationRecommendation } from "./optimization-db";
import { AnalyzedInefficiency } from "./optimization-analyzer";

export class OptimizationRecommender {
  /**
   * Translates flagged inefficiencies into complete Optimization Recommendation options
   */
  public static formulateRecommendations(findings: AnalyzedInefficiency[]): OptimizationRecommendation[] {
    const freshRecommendations: OptimizationRecommendation[] = [];

    findings.forEach((finding) => {
      // Check if recommendation already exists for this subsystem and metric to avoid duplicates
      const isDuplicate = Array.from(optDb.recommendations.values()).some(
        (rec) => rec.targetSubsystem === finding.subsystem && rec.metricImpacted === finding.metric && rec.status === "PENDING"
      );

      if (!isDuplicate) {
        const id = `opt-rec-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        let proposedSolution = "Perform system balance check.";
        // Custom recommendations based on subsystem types (solution text only;
        // expected gains / latency reductions are NOT guessed anymore).
        if (finding.subsystem === "Gemini Orchestration Pipeline") {
          proposedSolution = "Warm-start API pooling with dynamic token context optimization.";
        } else if (finding.subsystem === "Execution Priority Queue") {
          proposedSolution = "Activate urgent scheduler-balancing throttle and shift to Emergency Override queues.";
        } else if (finding.subsystem === "Core Container Scheduler") {
          proposedSolution = "Allocate execution threads dynamically to low-load physical executors.";
        } else if (finding.subsystem === "FFmpeg Rendering Engine") {
          proposedSolution = "Distribute frame processing horizontally via cloud-transcoder chunk segments.";
        }
        // HONESTY (K4): expected gains / latency reductions were hardcoded
        // per-subsystem guesses (25/35/18/40%, 450/180/20/1200ms) and
        // confidence was random 85-94. All are unknown until measured.
        const gain: number | null = null;
        const latReduction: number | null = null;

        const newRec: OptimizationRecommendation = {
          id,
          targetSubsystem: finding.subsystem,
          metricImpacted: finding.metric,
          problemDetected: finding.description,
          proposedSolution,
          expectedGainPercent: gain,
          expectedLatencyReductionMs: latReduction,
          expectedRiskScore: finding.urgency === "HIGH" ? 30 : finding.urgency === "MEDIUM" ? 15 : 5,
          confidenceScore: null, // no validated simulation model (was random 85-94)
          status: "PENDING",
          createdAt: new Date().toISOString(),
        };

        optDb.recommendations.set(id, newRec);
        freshRecommendations.push(newRec);
      }
    });

    return freshRecommendations;
  }
}
