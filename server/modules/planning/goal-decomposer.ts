/**
 * @file goal-decomposer.ts
 * @description Automatically decomposes high-level goals into smaller hierarchical subgoals, plans, tasks, and actions.
 */

import { GoalNode } from "./planning-db";
import { GoalEngine } from "./goal-engine";

export class GoalDecomposer {
  /**
   * Performs recursive goal decomposition based on target goal.
   * Leverages pre-planned templates or deterministic strategies.
   */
  public static decomposeGoal(nodeId: string): GoalNode[] {
    const parentNode = GoalEngine.getNode(nodeId);
    if (!parentNode) return [];

    const generatedNodes: GoalNode[] = [];

    if (parentNode.type === "MISSION" && parentNode.name.toLowerCase().includes("revenue")) {
      // Decompose Mission -> Goal
      const ctrGoalId = `node-goal-${Math.random().toString(36).substr(2, 9)}`;
      const ctrGoal = GoalEngine.createNode({
        id: ctrGoalId,
        parentId: parentNode.id,
        type: "GOAL",
        name: "Optimize Visual Assets CTR",
        description: "Decomposed from Mission: Systematically improve overall YouTube feed click-through-rate with automated templates.",
        status: "PENDING",
        priority: "HIGH",
        ownerAgentId: "agent-strategy",
        deadline: parentNode.deadline,
        confidence: 90,
        dependencies: [],
        progress: 0
      });
      generatedNodes.push(ctrGoal);

      const audGoalId = `node-goal-${Math.random().toString(36).substr(2, 9)}`;
      const audienceGoal = GoalEngine.createNode({
        id: audGoalId,
        parentId: parentNode.id,
        type: "GOAL",
        name: "Maximize Audience Retention",
        description: "Decomposed from Mission: Leverage causal evaluation to target high-retention video lengths and visual pacing.",
        status: "PENDING",
        priority: "MEDIUM",
        ownerAgentId: "agent-business",
        deadline: parentNode.deadline,
        confidence: 85,
        dependencies: [],
        progress: 0
      });
      generatedNodes.push(audienceGoal);
    } 
    else if (parentNode.type === "GOAL" && parentNode.name.toLowerCase().includes("ctr")) {
      // Decompose Goal -> Objective
      const renderObjId = `node-obj-${Math.random().toString(36).substr(2, 9)}`;
      const renderObjective = GoalEngine.createNode({
        id: renderObjId,
        parentId: parentNode.id,
        type: "OBJECTIVE",
        name: "Generate Alternative Graphic Elements",
        description: "Decomposed from Goal: Run multi-layer automated renders using the latest image templates.",
        status: "PENDING",
        priority: "HIGH",
        ownerAgentId: "agent-thumbnail",
        deadline: parentNode.deadline,
        confidence: 92,
        dependencies: [],
        progress: 0
      });
      generatedNodes.push(renderObjective);
    }
    else if (parentNode.type === "OBJECTIVE") {
      // Decompose Objective -> Plan
      const planId = `node-plan-${Math.random().toString(36).substr(2, 9)}`;
      const abTestPlan = GoalEngine.createNode({
        id: planId,
        parentId: parentNode.id,
        type: "PLAN",
        name: "Integrate A/B Thumbnail Scoring Model",
        description: "Decomposed from Objective: Configure analytics data points to score CTR response.",
        status: "PENDING",
        priority: "MEDIUM",
        ownerAgentId: "agent-analytics",
        deadline: parentNode.deadline,
        confidence: 89,
        dependencies: [],
        progress: 0
      });
      generatedNodes.push(abTestPlan);
    }
    else if (parentNode.type === "PLAN") {
      // Decompose Plan -> Task
      const taskId = `node-task-${Math.random().toString(36).substr(2, 9)}`;
      const runExperimentTask = GoalEngine.createNode({
        id: taskId,
        parentId: parentNode.id,
        type: "TASK",
        name: "Run Contrast Gradient Evaluator Tool",
        description: "Decomposed from Plan: Compute pixel contrasts across all variants.",
        status: "PENDING",
        priority: "LOW",
        ownerAgentId: "agent-experiment",
        deadline: parentNode.deadline,
        confidence: 95,
        dependencies: [],
        progress: 0
      });
      generatedNodes.push(runExperimentTask);
    }

    // Trigger parent node status update
    GoalEngine.updateNode(parentNode.id, { status: "RUNNING" });

    return generatedNodes;
  }
}
export default GoalDecomposer;
