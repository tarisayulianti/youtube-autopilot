/**
 * @file graph-query.ts
 * @description Exposes fluent querying pipelines to select nodes based on structured properties and conditions.
 */

import { graphDb, GraphNode, GraphRelationship, NodeType, RelationshipType } from "./graph-db";

export interface GraphQueryFilter {
  type?: NodeType;
  minConfidence?: number;
  minFreshness?: number;
  importance?: number;
  propertyKey?: string;
  propertyValue?: any;
}

export class GraphQueryEngine {
  /**
   * Selects nodes matching structured filter criterion parameters
   */
  public static queryNodes(filter: GraphQueryFilter): GraphNode[] {
    let list = Array.from(graphDb.nodes.values());

    if (filter.type) {
      list = list.filter((n) => n.type === filter.type);
    }
    if (filter.minConfidence !== undefined) {
      list = list.filter((n) => n.confidence >= filter.minConfidence!);
    }
    if (filter.minFreshness !== undefined) {
      list = list.filter((n) => n.freshness >= filter.minFreshness!);
    }
    if (filter.importance !== undefined) {
      list = list.filter((n) => n.importance >= filter.importance!);
    }
    if (filter.propertyKey !== undefined && filter.propertyValue !== undefined) {
      list = list.filter((n) => n.properties[filter.propertyKey!] === filter.propertyValue);
    }

    return list;
  }

  /**
   * Selects relationships of specific link types matching source or target parameters
   */
  public static queryRelationships(type?: RelationshipType, sourceId?: string, targetId?: string): GraphRelationship[] {
    let list = Array.from(graphDb.relationships.values());

    if (type) {
      list = list.filter((r) => r.type === type);
    }
    if (sourceId) {
      list = list.filter((r) => r.sourceId === sourceId);
    }
    if (targetId) {
      list = list.filter((r) => r.targetId === targetId);
    }

    return list;
  }
}
