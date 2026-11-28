/**
 * @file graph-runtime.ts
 * @description Background loop supervisor for structural metrics logging and knowledge score auditing.
 */

import { GraphBuilder } from "./graph-builder";
import { GraphIndexer } from "./graph-indexer";
import { graphDb } from "./graph-db";

export class GraphRuntime {
  private static intervalId: NodeJS.Timeout | null = null;

  /**
   * Initializes timer triggers for periodic knowledge score updates
   */
  public static startRuntime() {
    if (this.intervalId) return;

    this.executeRuntimeTick();

    this.intervalId = setInterval(() => {
      this.executeRuntimeTick();
    }, 15000); // 15-second tick matching engine pacing

    console.log("[GraphRuntime] Enterprise Knowledge Graph background sync runtime ACTIVE.");
  }

  /**
   * Stops the background knowledge graph runtime loop
   */
  public static stopRuntime() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log("[GraphRuntime] Enterprise Knowledge Graph background runtime STOPPED cleanly.");
    }
  }

  private static executeRuntimeTick() {
    try {
      // Re-index all searchable text blocks
      GraphIndexer.rebuildIndex();
      
      // Calculate dynamic freshness decay: slightly decrease freshness (e.g. by 0.5% every tick) and recalculate averages
      let changed = false;
      graphDb.nodes.forEach((node) => {
        if (node.freshness > 50) {
          node.freshness = Number(Math.max(50, node.freshness - 0.2).toFixed(1));
          changed = true;
        }
      });

      if (changed) {
        GraphBuilder.recalculateAggregates();
      }
    } catch (err) {
      console.error("[GraphRuntime] Error during background knowledge index tick execution:", err);
    }
  }
}
