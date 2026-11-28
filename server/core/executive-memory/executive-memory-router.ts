/**
 * @file executive-memory-router.ts
 * @description REST API for the Executive Memory & Decision Engine.
 */

import { Router, Request, Response } from "express";
import { ExecutiveMemoryStore } from "./executive-memory-store";
import { ExecutivePatternEngine } from "./executive-pattern-engine";
import { ExecutiveDecisionEngine } from "./executive-decision-engine";
import { ExecutiveStrategyLibrary } from "./executive-strategy-library";
import { ExecutiveActionLedger } from "./executive-action-ledger";
import { ExecutiveLearningEngine } from "./executive-learning-engine";
import { ExecutiveMemoryEngine } from "./executive-memory-engine";

const router = Router();

router.get("/cases", (req: Request, res: Response) => {
  res.json(ExecutiveMemoryStore.getCases());
});

router.get("/patterns", (req: Request, res: Response) => {
  res.json(ExecutivePatternEngine.detectPatterns(ExecutiveMemoryStore.getCases()));
});

router.get("/recommendations", (req: Request, res: Response) => {
  const mockContext = { trafficDrop: true, apiLatency: "high" }; // Mock context for demonstration
  res.json(ExecutiveDecisionEngine.getRecommendations(mockContext));
});

router.get("/strategies", (req: Request, res: Response) => {
  res.json(ExecutiveStrategyLibrary.getStrategies());
});

router.get("/ledger", (req: Request, res: Response) => {
  res.json(ExecutiveActionLedger.getEntries());
});

router.get("/learning", (req: Request, res: Response) => {
  res.json(ExecutiveLearningEngine.getLearningProgress());
});

router.get("/report", async (req: Request, res: Response) => {
  try {
    const report = await ExecutiveMemoryEngine.generateReport();
    res.json(report);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
