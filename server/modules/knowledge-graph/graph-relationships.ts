/**
 * @file graph-relationships.ts
 * @description Manages validation, creation, deletion, and weighing of relationship types.
 */

import { graphDb, GraphRelationship, RelationshipType } from "./graph-db";

export class GraphRelationshipsManager {
  /**
   * Adds or updates a weighted relationship between two nodes
   */
  public static establishRelationship(
    sourceId: string,
    targetId: string,
    type: RelationshipType,
    weight: number,
    properties: Record<string, any> = {}
  ): GraphRelationship {
    const sourceNode = graphDb.nodes.get(sourceId);
    const targetNode = graphDb.nodes.get(targetId);

    if (!sourceNode || !targetNode) {
      throw new Error(`Cannot establish relationship: Source (${sourceId}) or Target (${targetId}) node does not exist.`);
    }

    const relId = `rel-${sourceId}-${targetId}-${type}`;
    const existing = graphDb.relationships.get(relId);

    const rel: GraphRelationship = {
      id: relId,
      sourceId,
      targetId,
      type,
      weight: Math.max(0.0, Math.min(1.0, weight)),
      properties: { ...existing?.properties, ...properties },
      createdAt: existing ? existing.createdAt : new Date().toISOString(),
    };

    graphDb.relationships.set(relId, rel);
    
    // Update metric counters
    graphDb.metrics.totalRelationships = graphDb.relationships.size;
    this.recalculateDensity();

    return rel;
  }

  /**
   * Disconnects a relationship by its identifier
   */
  public static removeRelationship(id: string): boolean {
    const deleted = graphDb.relationships.delete(id);
    if (deleted) {
      graphDb.metrics.totalRelationships = graphDb.relationships.size;
      this.recalculateDensity();
    }
    return deleted;
  }

  /**
   * Recalculates structural graph density
   */
  private static recalculateDensity() {
    const n = graphDb.nodes.size;
    if (n <= 1) {
      graphDb.metrics.graphDensity = 0;
      return;
    }
    const maxPossibleRels = n * (n - 1);
    const actualRels = graphDb.relationships.size;
    graphDb.metrics.graphDensity = Number((actualRels / maxPossibleRels).toFixed(3));
  }
}
