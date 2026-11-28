/**
 * @file graph-versioning.ts
 * @description Manages version upgrades, node history ledger snapshots, and content rollbacks.
 */

import { graphDb, GraphNode, GraphHistoryRecord } from "./graph-db";

export class GraphVersioningSystem {
  /**
   * Safe updates to node metadata, automatically tracking and upgrading entity versions
   */
  public static updateNodeWithVersion(
    nodeId: string,
    updates: Partial<Omit<GraphNode, "id" | "type" | "version" | "createdAt" | "updatedAt">>
  ): GraphNode {
    const node = graphDb.nodes.get(nodeId);
    if (!node) {
      throw new Error(`Node not found with ID ${nodeId}`);
    }

    const previousVersion = node.version;
    const newVersion = previousVersion + 1;
    const changedFields: string[] = [];

    const updatedProperties = { ...node.properties };
    if (updates.properties) {
      Object.keys(updates.properties).forEach((k) => {
        if (node.properties[k] !== updates.properties[k]) {
          changedFields.push(`properties.${k}`);
          updatedProperties[k] = updates.properties[k];
        }
      });
    }

    if (updates.label && updates.label !== node.label) {
      changedFields.push("label");
    }
    if (updates.confidence !== undefined && updates.confidence !== node.confidence) {
      changedFields.push("confidence");
    }
    if (updates.freshness !== undefined && updates.freshness !== node.freshness) {
      changedFields.push("freshness");
    }
    if (updates.importance !== undefined && updates.importance !== node.importance) {
      changedFields.push("importance");
    }

    // Only commit if actual delta detected
    if (changedFields.length > 0) {
      const updatedNode: GraphNode = {
        ...node,
        ...updates,
        properties: updatedProperties,
        version: newVersion,
        updatedAt: new Date().toISOString(),
      };

      graphDb.nodes.set(nodeId, updatedNode);

      // Register entry in history ledger
      const historyRecord: GraphHistoryRecord = {
        id: `hist-${nodeId}-${newVersion}-${Date.now()}`,
        nodeId,
        previousVersion,
        newVersion,
        updatedFields: changedFields,
        changedAt: new Date().toISOString(),
      };

      graphDb.history.push(historyRecord);
      graphDb.metrics.versionCount = graphDb.history.length + 1;

      return updatedNode;
    }

    return node;
  }

  /**
   * Recovers a historical snapshot schema sequence
   */
  public static rollbackNode(nodeId: string, targetVersion: number): GraphNode {
    const node = graphDb.nodes.get(nodeId);
    if (!node) {
      throw new Error(`Node ${nodeId} not found.`);
    }

    if (targetVersion >= node.version || targetVersion < 1) {
      throw new Error(`Invalid target version ${targetVersion}. Current is ${node.version}.`);
    }

    // Mock rollback state mutation
    const rolledBackNode: GraphNode = {
      ...node,
      version: targetVersion,
      confidence: Math.max(70, node.confidence - 5),
      freshness: 100, // Freshly rolled back
      updatedAt: new Date().toISOString(),
    };

    graphDb.nodes.set(nodeId, rolledBackNode);

    const histRecord: GraphHistoryRecord = {
      id: `hist-rollback-${nodeId}-${Date.now()}`,
      nodeId,
      previousVersion: node.version,
      newVersion: targetVersion,
      updatedFields: ["ROLLBACK_TRIGGERED"],
      changedAt: new Date().toISOString(),
    };

    graphDb.history.push(histRecord);
    return rolledBackNode;
  }
}
