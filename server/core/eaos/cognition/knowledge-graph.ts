/**
 * @file knowledge-graph.ts
 * @description Enterprise Knowledge Graph Engine for EAOS v2.
 * Manages semantic nodes, multi-relationship edges, and inference paths.
 * Supports depth/breadth first traversals, transitiveness inferences, and prepared for future Neo4j graph schemas.
 *
 * @architecture AI Cognitive Layer
 * @cohesion High - Strictly focuses on entity relations, schema models, and graph queries.
 */

export interface GraphNode {
  id: string;
  label: string;
  type: 'AGENT' | 'WORKFLOW' | 'TENANT' | 'RESOURCE' | 'METRIC' | 'RULE';
  properties: Record<string, any>;
}

export interface GraphEdge {
  sourceId: string;
  targetId: string;
  relationship: 'MANAGES' | 'DEPENDS_ON' | 'EXECUTES' | 'TRIGGERS' | 'BELONGS_TO' | 'CONSTRAINS';
  properties: Record<string, any>;
}

export class KnowledgeGraph {
  private static instance: KnowledgeGraph;
  private nodes: Map<string, GraphNode> = new Map();
  private edges: GraphEdge[] = [];

  private constructor() {}

  public static getInstance(): KnowledgeGraph {
    if (!KnowledgeGraph.instance) {
      KnowledgeGraph.instance = new KnowledgeGraph();
    }
    return KnowledgeGraph.instance;
  }

  /**
   * Clears the graph representation (useful for testing cycles).
   */
  public clear(): void {
    this.nodes.clear();
    this.edges = [];
  }

  /**
   * Adds or merges a semantic node in the corporate graph directory.
   */
  public addNode(node: GraphNode): void {
    const existing = this.nodes.get(node.id);
    if (existing) {
      existing.properties = { ...existing.properties, ...node.properties };
      existing.label = node.label;
    } else {
      this.nodes.set(node.id, { ...node });
    }
  }

  /**
   * Returns a node by ID.
   */
  public getNode(id: string): GraphNode | null {
    return this.nodes.get(id) || null;
  }

  /**
   * Adds a directed relationship edge. Prevents duplicate definitions.
   */
  public addEdge(edge: GraphEdge): void {
    const duplicate = this.edges.find(
      e => e.sourceId === edge.sourceId && e.targetId === edge.targetId && e.relationship === edge.relationship
    );
    if (!duplicate) {
      this.edges.push({ ...edge });
    }
  }

  /**
   * BFS Traversal to locate connected operational clusters.
   */
  public traverse(startId: string, maxDepth = 3): GraphNode[] {
    const visited = new Set<string>();
    const queue: Array<{ id: string; depth: number }> = [{ id: startId, depth: 0 }];
    const results: GraphNode[] = [];

    while (queue.length > 0) {
      const { id, depth } = queue.shift()!;
      if (visited.has(id)) continue;

      visited.add(id);
      const node = this.nodes.get(id);
      if (node) {
        results.push(node);
      }

      if (depth < maxDepth) {
        const neighbors = this.edges
          .filter(e => e.sourceId === id)
          .map(e => e.targetId);

        for (const neighbor of neighbors) {
          if (!visited.has(neighbor)) {
            queue.push({ id: neighbor, depth: depth + 1 });
          }
        }
      }
    }

    return results;
  }

  /**
   * Performs transitive deduction inference (e.g. If A depends on B, and B depends on C, then A depends on C).
   */
  public inferDependencies(startId: string): string[] {
    const dependentIds: string[] = [];
    const visited = new Set<string>();

    const dfs = (currentId: string) => {
      visited.add(currentId);
      const targets = this.edges
        .filter(e => e.sourceId === currentId && e.relationship === 'DEPENDS_ON')
        .map(e => e.targetId);

      for (const t of targets) {
        if (!dependentIds.includes(t)) {
          dependentIds.push(t);
        }
        if (!visited.has(t)) {
          dfs(t);
        }
      }
    };

    dfs(startId);
    return dependentIds;
  }

  /**
   * Compiles Neo4j cypher query string equivalents for active visualization dashboards.
   */
  public generateNeo4jCypher(): string {
    const cypherLines: string[] = [];

    // Node declarations
    for (const node of this.nodes.values()) {
      const propsStr = Object.entries(node.properties)
        .map(([k, v]) => `${k}: ${typeof v === 'string' ? `"${v}"` : v}`)
        .join(', ');
      cypherLines.push(`CREATE (:${node.type} {id: "${node.id}", label: "${node.label}"${propsStr ? `, ${propsStr}` : ''}})`);
    }

    // Edge declarations
    for (const edge of this.edges) {
      cypherLines.push(
        `MATCH (a {id: "${edge.sourceId}"}), (b {id: "${edge.targetId}"}) CREATE (a)-[:${edge.relationship}]->(b)`
      );
    }

    return cypherLines.join('\n');
  }
}
