/**
 * @file graph-health.ts
 * @description Provides readiness diagnostics, size validation checks, and health metrics for the knowledge graph.
 */

import { graphDb, GraphMetrics } from "./graph-db";

export interface GraphHealthStatus {
  healthy: boolean;
  nodesCount: number;
  relationshipsCount: number;
  metrics: GraphMetrics;
  statusMessage: string;
}

export class GraphHealthManager {
  /**
   * Evaluates size, connectivity, and diagnostic properties to determine overall platform graph readiness
   */
  public static checkHealth(): GraphHealthStatus {
    const nodeCount = graphDb.nodes.size;
    const relCount = graphDb.relationships.size;
    const avgConf = graphDb.metrics.averageConfidence;

    let healthy = true;
    let statusMessage = "Knowledge Graph engine is fully operational.";

    if (nodeCount === 0) {
      healthy = false;
      statusMessage = "Database state is uninitialized. Node arrays are empty.";
    } else if (avgConf < 60) {
      statusMessage = "Operational Warning: Global confidence ratings are sitting low.";
    }

    return {
      healthy,
      nodesCount: nodeCount,
      relationshipsCount: relCount,
      metrics: graphDb.metrics,
      statusMessage,
    };
  }
}
