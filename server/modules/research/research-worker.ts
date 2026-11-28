/**
 * @file research-worker.ts
 * @description Background worker executing multi-stage evaluation pipelines on popped queue elements.
 */

import { researchDb, ResearchItem } from "./research-db";
import { ResearchQueueManager } from "./research-queue";
import { ResearchDiscoveryService } from "./research-discovery";
import { ResearchValidatorService } from "./research-validator";
import { ResearchRankingService } from "./research-ranking";
import { ResearchDeduplicationService } from "./research-deduplication";
import { ResearchSummarizerService } from "./research-summarizer";
import { ResearchClassifierService } from "./research-classifier";
import { ResearchKnowledgeSyncService } from "./research-knowledge-sync";

export class ResearchWorker {
  /**
   * Pops and processes a single pending task in the research queue.
   */
  public static async processNextQueueItem(): Promise<boolean> {
    const task = ResearchQueueManager.popPending();
    if (!task) return false;

    try {
      console.log(`[ResearchWorker] Beginning autonomous research pipeline for query: '${task.query}'`);

      // 1. Discovery stage
      const rawCandidates = await ResearchDiscoveryService.executeDiscovery(task.query, task.source);
      if (rawCandidates.length === 0) {
        ResearchQueueManager.updateStatus(task.id, "COMPLETED");
        return true;
      }

      for (const cand of rawCandidates) {
        // 2. Deduplication check
        const isDuplicate = ResearchDeduplicationService.isDuplicate(cand.title, cand.url);

        // 3. Validation metrics
        const validation = ResearchValidatorService.validate(cand);

        // 4. Summarization
        const summary = ResearchSummarizerService.summarize(cand.title, cand.snippet);

        // 5. Classification / Tagging
        const classifiedTags = ResearchClassifierService.classify(cand.title, cand.snippet, cand.category);

        // 6. Ranking Scores
        const rankings = ResearchRankingService.rank({
          category: cand.category,
          title: cand.title,
          snippet: cand.snippet,
          trustScore: validation.trustScore,
        });

        // Assemble ResearchItem
        const itemId = `res-item-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const newItem: ResearchItem = {
          id: itemId,
          source: cand.source as any,
          category: cand.category as any,
          title: cand.title,
          url: cand.url,
          snippet: cand.snippet,
          discoveredAt: cand.discoveredAt,
          ...validation,
          isDuplicate,
          ...rankings,
          summary,
          classifiedTags,
          isPublishedToGraph: false,
        };

        // Store item
        researchDb.items.set(itemId, newItem);

        // Log history
        researchDb.history.push({
          id: `hist-res-eval-${Date.now()}`,
          action: "DISCOVER_EVALUATE",
          targetId: itemId,
          description: `Ingested research discovery: '${newItem.title}' with trust score ${newItem.trustScore}% and impact rating ${newItem.impactScore}%.`,
          timestamp: new Date().toISOString(),
        });

        // 7. Auto sync to Knowledge Graph if valid & not duplicate
        if (newItem.isValidated && !newItem.isDuplicate) {
          try {
            const nodeId = ResearchKnowledgeSyncService.publishToKnowledgeGraph(newItem);
            console.log(`[ResearchWorker] Automatically published research to Knowledge Graph. NodeID: ${nodeId}`);
          } catch (syncErr: any) {
            console.error(`[ResearchWorker] Knowledge Graph sync error: ${syncErr.message}`);
          }
        }
      }

      // Mark queue item as COMPLETED
      ResearchQueueManager.updateStatus(task.id, "COMPLETED");
      researchDb.recalculateMetrics();
      return true;
    } catch (err: any) {
      console.error(`[ResearchWorker] Autonomous Research Pipeline failed on task: ${task.id}`, err);
      ResearchQueueManager.updateStatus(task.id, "FAILED", err.message);
      return false;
    }
  }
}
