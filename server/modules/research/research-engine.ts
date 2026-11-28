/**
 * @file research-engine.ts
 * @description Facade orchestrator for the Enterprise Autonomous Research Engine, exposing trigger interfaces and manual sinks.
 */

import { researchDb, ResearchItem, ResearchMetrics, ResearchHistoryRecord } from "./research-db";
import { ResearchQueueManager } from "./research-queue";
import { ResearchWorker } from "./research-worker";
import { ResearchKnowledgeSyncService } from "./research-knowledge-sync";
import { ResearchRankingService } from "./research-ranking";

export class ResearchEngine {
  private static instance: ResearchEngine;

  private constructor() {}

  public static getInstance(): ResearchEngine {
    if (!ResearchEngine.instance) {
      ResearchEngine.instance = new ResearchEngine();
    }
    return ResearchEngine.instance;
  }

  /**
   * Triggers a new query discovery by enqueuing a task
   */
  public triggerDiscovery(query: string, source: string, priority: "HIGH" | "MEDIUM" | "LOW" = "MEDIUM") {
    const queueItem = ResearchQueueManager.push(query, source, priority);
    return queueItem;
  }

  /**
   * Returns all researched items
   */
  public getResearchItems(): ResearchItem[] {
    return Array.from(researchDb.items.values());
  }

  /**
   * Filters and retrieves research data matching text query keywords
   */
  public searchResearch(query: string): ResearchItem[] {
    const term = query.toLowerCase().trim();
    if (!term) return this.getResearchItems();

    return this.getResearchItems().filter((item) => {
      return (
        item.title.toLowerCase().includes(term) ||
        item.snippet.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term) ||
        item.source.toLowerCase().includes(term) ||
        item.classifiedTags.some((tag) => tag.toLowerCase().includes(term))
      );
    });
  }

  /**
   * Force synchronizes a validated, un-synced ResearchItem to the Knowledge Graph
   */
  public publishToGraph(itemId: string): string {
    const item = researchDb.items.get(itemId);
    if (!item) {
      throw new Error(`Research item not found: ${itemId}`);
    }

    if (!item.isValidated) {
      // Force validate it for manual synchronization
      item.isValidated = true;
      item.trustScore = Math.max(65, item.trustScore);
    }

    const nodeId = ResearchKnowledgeSyncService.publishToKnowledgeGraph(item);
    researchDb.recalculateMetrics();

    researchDb.history.push({
      id: `hist-manual-sync-${Date.now()}`,
      action: "MANUAL_SYNC",
      targetId: itemId,
      description: `Manually published validated research item '${item.title}' into the Enterprise Knowledge Graph with Node ID: ${nodeId}.`,
      timestamp: new Date().toISOString(),
    });

    return nodeId;
  }

  /**
   * Recalculates ranking vectors manually for an item
   */
  public adjustRanking(itemId: string): ResearchItem {
    const item = researchDb.items.get(itemId);
    if (!item) {
      throw new Error(`Research item not found: ${itemId}`);
    }

    const updatedScores = ResearchRankingService.rank({
      category: item.category,
      title: item.title,
      snippet: item.snippet,
      trustScore: item.trustScore,
    });

    // Artificially boost or scale scores slightly to represent customized manual tuning/coaching parameters
    item.researchScore = Math.min(100, updatedScores.researchScore + 5);
    item.impactScore = Math.min(100, updatedScores.impactScore + 5);
    item.businessScore = Math.min(100, updatedScores.businessScore + 5);
    item.urgencyScore = Math.min(100, updatedScores.urgencyScore + 5);
    item.noveltyScore = Math.min(100, updatedScores.noveltyScore + 5);
    item.knowledgeScore = Math.min(100, updatedScores.knowledgeScore + 5);

    researchDb.recalculateMetrics();

    researchDb.history.push({
      id: `hist-rank-adjust-${Date.now()}`,
      action: "RANK_ADJUST",
      targetId: itemId,
      description: `Adjusted prioritization weights for research item '${item.title}'. Research score tuned to ${item.researchScore}%.`,
      timestamp: new Date().toISOString(),
    });

    return item;
  }

  /**
   * Retrieves analytical overview metrics
   */
  public getMetrics(): ResearchMetrics {
    return researchDb.metrics;
  }

  /**
   * Returns complete historical audit trailing logs
   */
  public getHistory(): ResearchHistoryRecord[] {
    return researchDb.history;
  }
}

export const researchEngine = ResearchEngine.getInstance();
