/**
 * @file task-planner.ts
 * @description Translates hierarchical Planning/Goal Nodes into actionable agent tasks for the Agent Orchestrator.
 */

import { GoalNode } from "./planning-db";
import { agentDb, AgentTask } from "../agent-orchestrator/agent-db";
import { AgentQueue } from "../agent-orchestrator/agent-queue";
import { GoalEngine } from "./goal-engine";

export class TaskPlanner {
  /**
   * Transforms a low-level GoalNode (type TASK, SUBTASK or ACTION) into an operational AgentTask inside the Agent Orchestrator.
   */
  public static mapGoalToAgentTask(node: GoalNode): AgentTask | undefined {
    if (node.type !== "TASK" && node.type !== "SUBTASK" && node.type !== "ACTION") {
      return undefined;
    }

    const taskId = `task-plan-${node.id}`;
    
    // Map capabilities depending on parent hierarchy or name
    let requiredCapabilities: string[] = ["VIDEO_TRANSCRIPTION"];
    if (node.name.toLowerCase().includes("seo") || node.name.toLowerCase().includes("keyword")) {
      requiredCapabilities = ["SEO_OPTIMIZATION"];
    } else if (node.name.toLowerCase().includes("thumbnail") || node.name.toLowerCase().includes("image") || node.name.toLowerCase().includes("contrast")) {
      requiredCapabilities = ["THUMBNAIL_ARBITRATION"];
    } else if (node.name.toLowerCase().includes("voice") || node.name.toLowerCase().includes("audio")) {
      requiredCapabilities = ["VOICE_SYNTHESIS"];
    }

    const taskPayload: AgentTask = {
      taskId,
      name: node.name,
      description: node.description,
      status: "PENDING",
      priority: node.priority,
      payload: {
        requiredCapabilities,
        data: {
          planningNodeId: node.id,
          confidenceTarget: node.confidence
        }
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Push into Agent Orchestrator's db & queue
    agentDb.tasks.set(taskId, taskPayload);
    AgentQueue.enqueueTask(taskPayload);

    // Update node status to RUNNING
    GoalEngine.updateNode(node.id, { status: "RUNNING" });

    return taskPayload;
  }
}
export default TaskPlanner;
