/**
 * @file graph-search.ts
 * @description Supports semantic search, relationship traversal, multi-hop pathfinding, and context retrieval.
 */

import { graphDb, GraphNode, GraphRelationship } from "./graph-db";
import { GraphEmbeddingsEngine } from "./graph-embeddings";

export interface TraversalHop {
  node: GraphNode;
  relationship: GraphRelationship | null;
  hopIndex: number;
}

export class GraphSearchEngine {
  /**
   * Semantic similarity lookup utilizing coordinate matching vectors
   */
  public static semanticSearch(query: string, limit = 5): { node: GraphNode; similarity: number }[] {
    const nodes = Array.from(graphDb.nodes.values());
    const results = nodes.map((node) => {
      const matchText = `${node.label} ${node.type} ${JSON.stringify(node.properties)}`;
      const sim = GraphEmbeddingsEngine.calculateCosineSimilarity(query, matchText);
      return { node, similarity: sim };
    });

    return results
      .filter((r) => r.similarity > 0.15)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);
  }

  /**
   * Traverses outwards from a source node to gather connected neighbors up to a maximum number of hops
   */
  public static traverseSubtree(startNodeId: string, maxHops = 2): TraversalHop[] {
    const visited = new Set<string>();
    const results: TraversalHop[] = [];
    const queue: { id: string; relationship: GraphRelationship | null; currentHop: number }[] = [];

    const startNode = graphDb.nodes.get(startNodeId);
    if (!startNode) return [];

    queue.push({ id: startNodeId, relationship: null, currentHop: 0 });

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current.id)) continue;

      visited.add(current.id);
      const node = graphDb.nodes.get(current.id);

      if (node) {
        results.push({
          node,
          relationship: current.relationship,
          hopIndex: current.currentHop,
        });

        if (current.currentHop < maxHops) {
          // Find outward relationships
          graphDb.relationships.forEach((rel) => {
            if (rel.sourceId === current.id && !visited.has(rel.targetId)) {
              queue.push({
                id: rel.targetId,
                relationship: rel,
                currentHop: current.currentHop + 1,
              });
            } else if (rel.targetId === current.id && !visited.has(rel.sourceId)) {
              queue.push({
                id: rel.sourceId,
                relationship: rel,
                currentHop: current.currentHop + 1,
              });
            }
          });
        }
      }
    }

    return results;
  }

  /**
   * Multi-hop pathfinder locating step links between two target nodes
   */
  public static findPath(sourceId: string, targetId: string, maxDepth = 4): GraphRelationship[] {
    const visited = new Set<string>();
    const parentMap = new Map<string, { rel: GraphRelationship; parentId: string }>();
    const queue: string[] = [sourceId];

    visited.add(sourceId);

    let found = false;

    while (queue.length > 0 && !found) {
      const curr = queue.shift()!;
      if (curr === targetId) {
        found = true;
        break;
      }

      // Find connections
      graphDb.relationships.forEach((rel) => {
        if (rel.sourceId === curr && !visited.has(rel.targetId)) {
          visited.add(rel.targetId);
          parentMap.set(rel.targetId, { rel, parentId: curr });
          queue.push(rel.targetId);
        }
      });
    }

    if (!found) return [];

    // Reconstruct route
    const route: GraphRelationship[] = [];
    let trackId = targetId;

    while (trackId !== sourceId) {
      const step = parentMap.get(trackId);
      if (!step) break;
      route.unshift(step.rel);
      trackId = step.parentId;
    }

    return route;
  }

  /**
   * Retrieves context blocks for a given keyword context query to enrich prompt assembly
   */
  public static retrieveEnrichmentContext(query: string): string {
    const relevant = this.semanticSearch(query, 3);
    if (relevant.length === 0) return "No relevant knowledge-graph matches found.";

    return relevant
      .map(({ node, similarity }) => {
        return `[Knowledge Node: ${node.type}] ${node.label} (Similarity: ${similarity}) properties: ${JSON.stringify(node.properties)}`;
      })
      .join("\n");
  }
}
