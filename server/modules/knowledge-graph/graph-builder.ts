/**
 * @file graph-builder.ts
 * @description Safe factories to construct and insert correct nodes into the knowledge graph structure.
 */

import { graphDb, GraphNode, NodeType } from "./graph-db";

export class GraphBuilder {
  /**
   * Safe factory to create and validate a new GraphNode instance
   */
  public static addNode(
    type: NodeType,
    label: string,
    properties: Record<string, any> = {},
    options?: { confidence?: number; freshness?: number; importance?: number; id?: string }
  ): GraphNode {
    if (!label || label.trim() === "") {
      throw new Error("Cannot add graph node: label is a required, non-empty field.");
    }

    const id = options?.id || `node-${type.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const node: GraphNode = {
      id,
      type,
      label,
      properties,
      confidence: options?.confidence ?? 95,
      freshness: options?.freshness ?? 100,
      importance: options?.importance ?? 75,
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    graphDb.nodes.set(id, node);
    
    // Update metric counters
    graphDb.metrics.totalNodes = graphDb.nodes.size;
    this.recalculateAggregates();

    return node;
  }

  /**
   * Force removes a node and cleans up associated dangling edges
   */
  public static deleteNode(id: string): boolean {
    const deleted = graphDb.nodes.delete(id);
    if (deleted) {
      // Remove all relationships referencing this node ID to maintain consistency
      const keysToDelete: string[] = [];
      graphDb.relationships.forEach((rel, key) => {
        if (rel.sourceId === id || rel.targetId === id) {
          keysToDelete.push(key);
        }
      });

      keysToDelete.forEach((k) => graphDb.relationships.delete(k));

      // Reset metrics
      graphDb.metrics.totalNodes = graphDb.nodes.size;
      graphDb.metrics.totalRelationships = graphDb.relationships.size;
      this.recalculateAggregates();
    }
    return deleted;
  }

  /**
   * Recalculates confidence and overall platform metrics based on node properties
   */
  public static recalculateAggregates() {
    const nodes = Array.from(graphDb.nodes.values());
    if (nodes.length === 0) return;

    const sumConfidence = nodes.reduce((sum, n) => sum + n.confidence, 0);
    const sumFreshness = nodes.reduce((sum, n) => sum + n.freshness, 0);
    const sumImportance = nodes.reduce((sum, n) => sum + n.importance, 0);

    graphDb.metrics.averageConfidence = Number((sumConfidence / nodes.length).toFixed(1));
    graphDb.metrics.knowledgeFreshness = Number((sumFreshness / nodes.length).toFixed(1));

    // Balanced compound metric formula for overall knowledge accuracy score
    const avgImportance = sumImportance / nodes.length;
    const baseScore = (graphDb.metrics.averageConfidence * 0.5) + (graphDb.metrics.knowledgeFreshness * 0.3) + (avgImportance * 0.2);
    graphDb.metrics.knowledgeScore = Number(Math.min(100, Math.max(40, baseScore)).toFixed(1));
  }
}
