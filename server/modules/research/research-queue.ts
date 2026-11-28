/**
 * @file research-queue.ts
 * @description Manages priorities, task registration, and queue updates for the Research Engine pipeline.
 */

import { researchDb, ResearchQueueItem } from "./research-db";

export class ResearchQueueManager {
  /**
   * Pushes a new query search target into the processing queue
   */
  public static push(query: string, source: string, priority: "HIGH" | "MEDIUM" | "LOW" = "MEDIUM"): ResearchQueueItem {
    if (!query || query.trim() === "") {
      throw new Error("Research query must be a valid, non-empty search string.");
    }

    const newItem: ResearchQueueItem = {
      id: `q-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      query: query.trim(),
      source,
      status: "PENDING",
      priority,
      createdAt: new Date().toISOString(),
    };

    researchDb.queue.push(newItem);
    
    // Log history
    researchDb.history.push({
      id: `hist-q-${Date.now()}`,
      action: "QUEUE_PUSH",
      targetId: newItem.id,
      description: `Enqueued research query '${newItem.query}' targeting source '${source}'.`,
      timestamp: new Date().toISOString(),
    });

    return newItem;
  }

  /**
   * Grabs the next pending query based on priority (HIGH -> MEDIUM -> LOW) and chronological order
   */
  public static popPending(): ResearchQueueItem | null {
    const priorityWeight = { HIGH: 3, MEDIUM: 2, LOW: 1 };
    
    const pending = researchDb.queue
      .filter((q) => q.status === "PENDING")
      .sort((a, b) => {
        const wA = priorityWeight[a.priority];
        const wB = priorityWeight[b.priority];
        if (wA !== wB) return wB - wA; // Higher weight first
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(); // Chronological
      });

    if (pending.length === 0) return null;

    const selected = pending[0];
    selected.status = "PROCESSING";
    selected.startedAt = new Date().toISOString();
    return selected;
  }

  /**
   * Complete item state modifications
   */
  public static updateStatus(id: string, status: "COMPLETED" | "FAILED", error?: string) {
    const queueItem = researchDb.queue.find((q) => q.id === id);
    if (queueItem) {
      queueItem.status = status;
      queueItem.completedAt = new Date().toISOString();
      if (error) queueItem.error = error;

      researchDb.history.push({
        id: `hist-q-status-${Date.now()}`,
        action: `QUEUE_${status}`,
        targetId: id,
        description: `Research task '${queueItem.query}' completed with status: ${status}.`,
        timestamp: new Date().toISOString(),
      });
    }
  }

  public static getQueue(): ResearchQueueItem[] {
    return researchDb.queue;
  }
}
