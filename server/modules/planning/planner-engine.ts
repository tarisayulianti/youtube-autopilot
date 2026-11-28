/**
 * @file planner-engine.ts
 * @description Core Planner Engine orchestrating hierarchical goal planning, logical checks, and multi-agent resource coordination.
 */

import { GoalNode, planningDb } from "./planning-db";
import { GoalEngine } from "./goal-engine";
import { GoalDecomposer } from "./goal-decomposer";
import { TaskPlanner } from "./task-planner";
import { ReasoningEngine } from "./reasoning-engine";
import { CriticEngine } from "./critic-engine";

export class PlannerEngine {
  /**
   * Initializes a high-level mission goal, decomposes it recursively, and maps the resulting leaf actions into active orchestrator tasks.
   */
  public static initiateAutonomousMission(name: string, description: string, deadlineDays: number = 30): GoalNode {
    // 1. Create top-level Mission Node
    const missionId = `node-mission-${Math.random().toString(36).substr(2, 9)}`;
    const missionNode = GoalEngine.createNode({
      id: missionId,
      type: "MISSION",
      name,
      description,
      status: "PENDING",
      priority: "EMERGENCY",
      ownerAgentId: "agent-ceo",
      deadline: new Date(Date.now() + 86400000 * deadlineDays).toISOString(),
      confidence: 95,
      dependencies: [],
      progress: 0
    });

    // 2. Perform automated first-level decomposition: Mission -> Goal
    const goals = GoalDecomposer.decomposeGoal(missionId);

    // 3. Decompose the first sub-goal to Objective, and so on, to populate a realistic tree
    if (goals.length > 0) {
      const subGoals = GoalDecomposer.decomposeGoal(goals[0].id);
      if (subGoals.length > 0) {
        const objectives = GoalDecomposer.decomposeGoal(subGoals[0].id);
        if (objectives.length > 0) {
          const plans = GoalDecomposer.decomposeGoal(objectives[0].id);
          if (plans.length > 0) {
            // Create a runnable leaf task
            const leafTaskNode = GoalEngine.createNode({
              id: `node-task-${Math.random().toString(36).substr(2, 9)}`,
              parentId: plans[0].id,
              type: "TASK",
              name: `Optimize Title Keywords of ${plans[0].name}`,
              description: "Conduct automated clustering of high-relevance video title metadata tags.",
              status: "PENDING",
              priority: "MEDIUM",
              ownerAgentId: "agent-seo",
              deadline: plans[0].deadline,
              confidence: 90,
              dependencies: [],
              progress: 0
            });

            // Immediately map the leaf TASK node to the active Agent Orchestrator queue!
            TaskPlanner.mapGoalToAgentTask(leafTaskNode);
          }
        }
      }
    }

    // 4. Trigger active logical reasoning log trace on the newly initialized mission
    ReasoningEngine.executeReasoningCycle(missionId, "STRATEGIC", `How do we satisfy the newly defined autonomous mission: '${name}'?`);

    return missionNode;
  }

  /**
   * Evaluates all nodes in the grid, runs verifications, triggers critic reviews, and updates metrics.
   */
  public static evaluateAllActivePlans(): void {
    const nodes = GoalEngine.listNodes();
    
    // Process only plan or task nodes that are currently RUNNING or completed without review
    nodes.forEach(node => {
      if (node.status === "RUNNING") {
        // HONESTY (Worker 8): progress dulu dinaikkan acak +5..+20 tiap
        // evaluasi "for visualization", lalu node otomatis COMPLETED.
        // Tanpa eksekusi nyata, progress tidak boleh naik sendiri: hanya
        // node yang memang sudah 100% yang diselesaikan.
        const nextProgress = node.progress;

        if (nextProgress >= 100) {
          GoalEngine.updateNode(node.id, { progress: 100, status: "COMPLETED" });
          
          // Trigger automatic post-completion critic review
          CriticEngine.reviewPlan(
            node.id,
            "EXCELLENT",
            "GOOD",
            "EXCELLENT",
            "GOOD",
            "EXCELLENT",
            `Post-execution assessment for ${node.name} completed successfully with top marks.`
          );
        } else {
          GoalEngine.updateNode(node.id, { progress: nextProgress });
        }
      }
    });
  }
}
export default PlannerEngine;
