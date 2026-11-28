/**
 * @file optimization-engine.ts
 * @description Main orchestrator for the Enterprise Autonomous Optimization Intelligence Layer.
 */

import { optDb, OptimizationRecommendation, OptimizationHistoryRecord } from "./optimization-db";
import { OptimizationSimulator, SimulationResult } from "./optimization-simulator";
import { OptimizationHistory } from "./optimization-history";

export class OptimizationEngine {
  private static instance: OptimizationEngine;

  private constructor() {}

  public static getInstance(): OptimizationEngine {
    if (!OptimizationEngine.instance) {
      OptimizationEngine.instance = new OptimizationEngine();
    }
    return OptimizationEngine.instance;
  }

  /**
   * Programmatically simulates a recommendation proposal
   */
  public simulateStrategy(recId: string): SimulationResult | null {
    const rec = optDb.recommendations.get(recId);
    if (!rec) return null;

    return OptimizationSimulator.simulateRecommendation(rec);
  }

  /**
   * Approves and executes an optimization proposal
   */
  public applyRecommendation(recId: string): { success: boolean; record?: OptimizationHistoryRecord; error?: string } {
    const rec = optDb.recommendations.get(recId);
    if (!rec) {
      return { success: false, error: "Recommendation not found." };
    }

    if (rec.status === "APPLIED") {
      return { success: false, error: "Recommendation already applied." };
    }

    // 1. Simulate to verify confidence threshold first
    const sim = OptimizationSimulator.simulateRecommendation(rec);
    if (!sim.approved) {
      return {
        success: false,
        error: `No validated simulation model exists for this recommendation, so it cannot be approved on simulated confidence. Apply is blocked until a real model measures the expected outcome.`,
      };
    }

    // 2. Apply and record historical metrics
    const record = OptimizationHistory.logAppliedOptimization(rec);

    return {
      success: true,
      record,
    };
  }
}

export const optimizationEngine = OptimizationEngine.getInstance();
