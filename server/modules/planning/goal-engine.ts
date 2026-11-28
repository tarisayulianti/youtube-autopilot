/**
 * @file goal-engine.ts
 * @description Master goal engine handling hierarchical goal structure, statuses, priorities, and dependency validation.
 */

import { GoalNode, planningDb } from "./planning-db";

export class GoalEngine {
  public static createNode(node: Omit<GoalNode, "createdAt" | "updatedAt">): GoalNode {
    const fullNode: GoalNode = {
      ...node,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    planningDb.nodes.set(fullNode.id, fullNode);
    planningDb.metrics.totalGoalsCreated++;
    return fullNode;
  }

  public static getNode(id: string): GoalNode | undefined {
    return planningDb.nodes.get(id);
  }

  public static updateNode(id: string, updates: Partial<GoalNode>): GoalNode | undefined {
    const node = planningDb.nodes.get(id);
    if (!node) return undefined;

    const updated = {
      ...node,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    planningDb.nodes.set(id, updated);

    // Update parent progress recursively if applicable
    if (updates.progress !== undefined && node.parentId) {
      this.recalculateParentProgress(node.parentId);
    }

    if (updates.status === "COMPLETED") {
      planningDb.metrics.completedGoals++;
    } else if (updates.status === "FAILED") {
      planningDb.metrics.failedGoals++;
    } else if (updates.status === "REPLANNING") {
      planningDb.metrics.replannedCount++;
    }

    return updated;
  }

  public static listNodes(): GoalNode[] {
    return Array.from(planningDb.nodes.values());
  }

  public static getHierarchy(rootId?: string): GoalNode[] {
    const all = this.listNodes();
    if (!rootId) {
      // Find roots (nodes with no parents)
      return all.filter(n => !n.parentId);
    }
    return all.filter(n => n.parentId === rootId);
  }

  private static recalculateParentProgress(parentId: string): void {
    const parent = planningDb.nodes.get(parentId);
    if (!parent) return;

    const children = this.listNodes().filter(n => n.parentId === parentId);
    if (children.length === 0) return;

    const totalProgress = children.reduce((acc, child) => acc + child.progress, 0);
    const averageProgress = Math.floor(totalProgress / children.length);

    this.updateNode(parentId, { progress: averageProgress });
  }

  public static validateDependencies(id: string): boolean {
    const node = planningDb.nodes.get(id);
    if (!node) return true;

    for (const depId of node.dependencies) {
      const depNode = planningDb.nodes.get(depId);
      if (!depNode || depNode.status !== "COMPLETED") {
        return false;
      }
    }
    return true;
  }
}
export default GoalEngine;
