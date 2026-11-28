/**
 * @file goal-discovery-engine.ts
 * @description Main orchestrator for autonomous goal discovery. It continuously scans and generates strategies.
 */

import { goalDb, CandidateGoal } from "./goal-db";
import { OpportunityEngine } from "./opportunity-engine";
import { ThreatEngine } from "./threat-engine";
import { GoalGenerator } from "./goal-generator";
import { GoalPrioritizer } from "./goal-prioritizer";
import { ScenarioEngine } from "./scenario-engine";
import { FutureEngine } from "./future-engine";
import { isAutonomousEnginesEnabled } from "../../autonomous-engines";

export class GoalDiscoveryEngine {
  private static instance: GoalDiscoveryEngine;
  private intervalId: NodeJS.Timeout | null = null;

  // AUTONOMOUS ENGINES (default OFF): the constructor used to call
  // startAutonomousRoutine(), so merely IMPORTING this module (e.g. via
  // goal-routes.ts or the EAOS runtime manager) started the 10-second
  // autonomous discovery ticks. Construction now stays inert; ticks only
  // start via an explicit startAutonomousRoutine() call, which itself
  // no-ops unless AUTONOMOUS_ENGINES_ENABLED=1.
  private constructor() {}

  public static getInstance(): GoalDiscoveryEngine {
    if (!GoalDiscoveryEngine.instance) {
      GoalDiscoveryEngine.instance = new GoalDiscoveryEngine();
    }
    return GoalDiscoveryEngine.instance;
  }

  /**
   * Starts non-blocking cyclic autonomous discovery ticks
   */
  public startAutonomousRoutine() {
    if (!isAutonomousEnginesEnabled()) {
      console.log("[GoalDiscoveryEngine] Autonomous routine NOT started (autonomous engines disabled).");
      return;
    }
    if (this.intervalId) return;

    // Run discovery tick immediately on start
    this.executeDiscoveryTick();

    // 10 seconds interval ticks
    this.intervalId = setInterval(() => {
      this.executeDiscoveryTick();
    }, 10000);
  }

  public stopAutonomousRoutine() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Performs complete end-to-end continuous discovery scans
   */
  public executeDiscoveryTick() {
    try {
      // 1. Scan Opps & Threats
      OpportunityEngine.scanOpportunities();
      ThreatEngine.scanThreats();

      // 2. Generate Candidate Goals
      GoalGenerator.generateAutonomousGoals();

      // 3. Prioritize Candidates
      GoalPrioritizer.prioritizeAllCandidates();

      // 4. Update Scenarios & Forecasts
      ScenarioEngine.generateScenarios();
      FutureEngine.forecastFuture();

      goalDb.metrics.totalScansCompleted++;
      console.log(`[GoalDiscoveryEngine] Autonomous scan cycle completed successfully. Total scans: ${goalDb.metrics.totalScansCompleted}`);
    } catch (e) {
      console.error("[GoalDiscoveryEngine] Tick failed:", e);
    }
  }

  /**
   * Explicitly dispatches an approved Candidate Goal to the Planning Engine
   */
  public approveAndDispatchGoal(goalId: string): CandidateGoal | null {
    const goal = goalDb.candidates.get(goalId);
    if (!goal) return null;

    goal.status = "APPROVED";
    goalDb.candidates.set(goalId, goal);
    goalDb.metrics.discoveredGoalsApproved++;

    // Integration link: Auto-creates a top-level Mission/Goal inside Planning Engine's DB
    try {
      // We import planningDb dynamically to prevent circular dependencies if they exist
      const { planningDb } = require("../planning/planning-db");
      if (planningDb && typeof planningDb.addNode === "function") {
        planningDb.addNode({
          id: `node-${goal.id}`,
          parentId: null,
          title: goal.name,
          description: goal.description,
          level: "MISSION",
          progress: 0,
          status: "IN_PROGRESS",
          ownerAgentId: goal.ownerAgentId,
          metrics: {
            kpi: "ROI Target",
            target: goal.estimatedRoi,
            current: 0,
            unit: "multiplier"
          },
          dependencies: []
        });
        console.log(`[GoalDiscoveryEngine] Successfully dispatched Goal '${goal.name}' to Planning Engine.`);
      }
    } catch (err) {
      console.warn("[GoalDiscoveryEngine] Planning Engine connection offline or modules unresolved. Preserved local registration.", err);
    }

    return goal;
  }
}

export const goalDiscoveryEngine = GoalDiscoveryEngine.getInstance();
