/**
 * @file research-health.ts
 * @description Provides structural status checks, queue sizes, and diagnostic properties of the Research Engine.
 */

import { researchDb } from "./research-db";

export interface ResearchHealthStatus {
  healthy: boolean;
  totalDiscovered: number;
  queueSize: number;
  pendingTasks: number;
  historySize: number;
  statusMessage: string;
}

export class ResearchHealthManager {
  /**
   * Assesses current telemetry indicators
   */
  public static checkHealth(): ResearchHealthStatus {
    const queueSize = researchDb.queue.length;
    const pendingTasks = researchDb.queue.filter((q) => q.status === "PENDING" || q.status === "PROCESSING").length;
    const itemsCount = researchDb.items.size;

    let healthy = true;
    let statusMessage = "Autonomous Research Engine is healthy and active.";

    if (itemsCount === 0) {
      healthy = false;
      statusMessage = "Operational Warning: Research database index is empty.";
    }

    return {
      healthy,
      totalDiscovered: itemsCount,
      queueSize,
      pendingTasks,
      historySize: researchDb.history.length,
      statusMessage,
    };
  }
}
