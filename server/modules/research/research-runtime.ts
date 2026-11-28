/**
 * @file research-runtime.ts
 * @description Background loop driving scheduled discovery triggers and processing queue elements periodically.
 */

import { ResearchWorker } from "./research-worker";
import { ResearchQueueManager } from "./research-queue";

export class ResearchRuntime {
  private static intervalId: NodeJS.Timeout | null = null;
  private static crawlSimulationCounter = 0;

  private static SIMULATED_SEARCH_QUERIES = [
    "YouTube monetization policy revisions 2026",
    "High-performing competitor channels in AI news niche",
    "Google Trends: video content creator audience retention",
    "OpenAI GPT-5 video capabilities developer reviews",
    "Creator Shorts retention and CTR optimization trends",
    "Algorithm updates: YouTube recommendation signals",
  ];

  /**
   * Initializes background queue workers and crawler simulations
   */
  public static startRuntime() {
    if (this.intervalId) return;

    this.executeRuntimeTick();

    this.intervalId = setInterval(() => {
      this.executeRuntimeTick();
    }, 10000); // 10-second sweep loop

    console.log("[ResearchRuntime] Enterprise Autonomous Research Engine background sync worker ACTIVE.");
  }

  /**
   * Clears background loop
   */
  public static stopRuntime() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log("[ResearchRuntime] Enterprise Autonomous Research Engine worker stopped cleanly.");
    }
  }

  private static async executeRuntimeTick() {
    try {
      // 1. Process any pending item in the queue
      const processed = await ResearchWorker.processNextQueueItem();
      
      // 2. If queue is empty, simulate periodic active internet scraping
      if (!processed) {
        this.crawlSimulationCounter++;
        // Trigger a crawler search every 6 sweeps (60 seconds)
        if (this.crawlSimulationCounter >= 6) {
          this.crawlSimulationCounter = 0;
          const randomQuery = this.SIMULATED_SEARCH_QUERIES[Math.floor(Math.random() * this.SIMULATED_SEARCH_QUERIES.length)];
          const randomSources = ["Google Search", "YouTube", "Google Trends", "News", "Blogs"];
          const source = randomSources[Math.floor(Math.random() * randomSources.length)];

          ResearchQueueManager.push(randomQuery, source, "LOW");
        }
      }
    } catch (err) {
      console.error("[ResearchRuntime] Error in active queue processor sweep:", err);
    }
  }
}
