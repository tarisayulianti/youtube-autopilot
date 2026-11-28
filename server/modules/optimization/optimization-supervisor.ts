/**
 * @file optimization-supervisor.ts
 * @description Supervisor overseeing the execution profiling, metrics analysis, and recommendation pipelines.
 */

import { optDb, OptimizationEvent, OptimizationState } from "./optimization-db";
import { OptimizationProfiler } from "./optimization-profiler";
import { OptimizationAnalyzer } from "./optimization-analyzer";
import { OptimizationRecommender } from "./optimization-recommender";
import { OptimizationScore } from "./optimization-score";

export class OptimizationSupervisor {
  /**
   * Evaluates the full system metrics lifecycle, scanning for bottleneck risks
   */
  public static runSupervisionCycle() {
    // 1. Discovery & Profile Phase
    this.logEvent("PROFILE", "Gathering live physical and software performance profile data.");
    const profile = OptimizationProfiler.gatherSystemProfile();

    // 2. Compute dynamic scoreboard ratings
    const updatedScores = OptimizationScore.computeScores(profile);

    // 3. Analysis Phase
    this.logEvent("ANALYZE", "Analyzing resource metrics for anomalies or congestion bottle-necks.");
    const inefficiencies = OptimizationAnalyzer.analyzeProfile(profile);

    if (inefficiencies.length > 0) {
      this.logEvent("RECOMMEND", `Flagged ${inefficiencies.length} metric anomalies. Formulating structural optimizations.`);
      
      // 4. Recommendation Phase
      const formulated = OptimizationRecommender.formulateRecommendations(inefficiencies);
      if (formulated.length > 0) {
        this.logEvent("VALIDATE", `Logged ${formulated.length} optimization suggestions for operator review.`);
      }
    } else {
      this.logEvent("MONITOR", "All subsystems operating within optimal threshold parameters.");
    }
  }

  private static logEvent(state: OptimizationState, message: string) {
    const evt: OptimizationEvent = {
      id: `opt-evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      state,
      message,
    };
    optDb.events.push(evt);
    // Keep max 100 events to manage space
    if (optDb.events.length > 100) {
      optDb.events.shift();
    }
  }
}
