/**
 * @file research-routes.ts
 * @description Express Router exposing REST API endpoints for discovery triggers, query history, priority rankings, and health reports.
 */

import { Router, Request, Response } from "express";
import { researchEngine } from "./research-engine";
import { ResearchQueueManager } from "./research-queue";
import { ResearchHealthManager } from "./research-health";

const router = Router();

// 1. GET /api/research - Retrieves research items and aggregate metrics
router.get("/", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    metrics: researchEngine.getMetrics(),
    items: researchEngine.getResearchItems(),
  });
});

// 2. GET /api/research/search - Semantic query lookup matching keywords
router.get("/search", (req: Request, res: Response) => {
  const query = req.query.query as string;
  if (!query) {
    res.json(researchEngine.getResearchItems());
    return;
  }

  const results = researchEngine.searchResearch(query);
  res.json(results);
});

// 3. POST /api/research/discover - Queues and triggers a new internet crawling task
router.post("/discover", (req: Request, res: Response) => {
  const { query, source, priority } = req.body;
  if (!query || !source) {
    res.status(400).json({ error: "Query and source parameters are required fields." });
    return;
  }

  try {
    const queueItem = researchEngine.triggerDiscovery(query, source, priority);
    res.status(201).json({
      message: "Discovery crawler enqueued successfully.",
      task: queueItem,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 4. GET /api/research/history - Audit trailing history logs
router.get("/history", (req: Request, res: Response) => {
  res.json(researchEngine.getHistory());
});

// 5. POST /api/research/rank - Forces recalculation and boosting of prioritization weights
router.post("/rank", (req: Request, res: Response) => {
  const { itemId } = req.body;
  if (!itemId) {
    res.status(400).json({ error: "itemId parameter is required to adjust rank." });
    return;
  }

  try {
    const updatedItem = researchEngine.adjustRanking(itemId);
    res.json({
      message: "Ranking vectors successfully calculated and boosted.",
      item: updatedItem,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 6. POST /api/research/knowledge - Forces publishing of a validated discovery into the Knowledge Graph
router.post("/knowledge", (req: Request, res: Response) => {
  const { itemId } = req.body;
  if (!itemId) {
    res.status(400).json({ error: "itemId parameter is required to publish to graph." });
    return;
  }

  try {
    const nodeId = researchEngine.publishToGraph(itemId);
    res.json({
      message: "Discovery successfully integrated into the Enterprise Knowledge Graph.",
      nodeId,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 7. GET /api/research/health - Readiness check telemetry status
router.get("/health", (req: Request, res: Response) => {
  const health = ResearchHealthManager.checkHealth();
  res.json(health);
});

export default router;
