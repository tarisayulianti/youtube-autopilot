/**
 * @file graph-engine.ts
 * @description Facade orchestrating node creation, multi-hop lookups, traversals, and integrations.
 */

import { graphDb, GraphNode, GraphRelationship, NodeType, RelationshipType } from "./graph-db";
import { GraphBuilder } from "./graph-builder";
import { GraphRelationshipsManager } from "./graph-relationships";
import { GraphSearchEngine, TraversalHop } from "./graph-search";
import { GraphQueryEngine, GraphQueryFilter } from "./graph-query";
import { GraphVersioningSystem } from "./graph-versioning";
import { GraphIndexer } from "./graph-indexer";

export class GraphEngine {
  private static instance: GraphEngine;

  private constructor() {
    GraphIndexer.rebuildIndex();
  }

  public static getInstance(): GraphEngine {
    if (!GraphEngine.instance) {
      GraphEngine.instance = new GraphEngine();
    }
    return GraphEngine.instance;
  }

  /**
   * Registers a brand new node with index update
   */
  public createNode(
    type: NodeType,
    label: string,
    properties: Record<string, any> = {},
    options?: { confidence?: number; freshness?: number; importance?: number; id?: string }
  ): GraphNode {
    const node = GraphBuilder.addNode(type, label, properties, options);
    GraphIndexer.rebuildIndex();
    return node;
  }

  /**
   * Safe incremental upgrade of node values with tracking history
   */
  public updateNode(
    nodeId: string,
    updates: Partial<Omit<GraphNode, "id" | "type" | "version" | "createdAt" | "updatedAt">>
  ): GraphNode {
    const node = GraphVersioningSystem.updateNodeWithVersion(nodeId, updates);
    GraphBuilder.recalculateAggregates();
    GraphIndexer.rebuildIndex();
    return node;
  }

  /**
   * Registers a relationship link
   */
  public createRelationship(
    sourceId: string,
    targetId: string,
    type: RelationshipType,
    weight = 0.8,
    properties: Record<string, any> = {}
  ): GraphRelationship {
    return GraphRelationshipsManager.establishRelationship(sourceId, targetId, type, weight, properties);
  }

  /**
   * Removes nodes and cleans index
   */
  public deleteNode(nodeId: string): boolean {
    const success = GraphBuilder.deleteNode(nodeId);
    if (success) {
      GraphIndexer.rebuildIndex();
    }
    return success;
  }

  /**
   * Removes relation
   */
  public deleteRelationship(relationshipId: string): boolean {
    return GraphRelationshipsManager.removeRelationship(relationshipId);
  }

  /**
   * Queries nodes with exact search limits
   */
  public query(filter: GraphQueryFilter): GraphNode[] {
    return GraphQueryEngine.queryNodes(filter);
  }

  /**
   * Semantic traversal expansion matches
   */
  public semanticSearch(query: string, limit = 5): { node: GraphNode; similarity: number }[] {
    return GraphSearchEngine.semanticSearch(query, limit);
  }

  /**
   * Multi-hop sub-structure traversal
   */
  public getSubtree(nodeId: string, maxHops = 2): TraversalHop[] {
    return GraphSearchEngine.traverseSubtree(nodeId, maxHops);
  }

  /**
   * Locates shortest edge path between nodes
   */
  public findPath(sourceId: string, targetId: string, maxDepth = 4): GraphRelationship[] {
    return GraphSearchEngine.findPath(sourceId, targetId, maxDepth);
  }

  /**
   * Context prompt builder
   */
  public buildPromptContext(query: string): string {
    return GraphSearchEngine.retrieveEnrichmentContext(query);
  }

  /**
   * Rollback a node
   */
  public rollbackNode(nodeId: string, targetVersion: number): GraphNode {
    const node = GraphVersioningSystem.rollbackNode(nodeId, targetVersion);
    GraphBuilder.recalculateAggregates();
    GraphIndexer.rebuildIndex();
    return node;
  }
}

export const graphEngine = GraphEngine.getInstance();
