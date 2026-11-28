/**
 * @file optimization-routes.ts
 * @description Express router exposing the optimization endpoints.
 */

import { Router, Request, Response } from "express";
import { optDb } from "./optimization-db";
import { OptimizationHealth } from "./optimization-health";
import { OptimizationEngine } from "./optimization-engine";
import { OptimizationPredictor } from "./optimization-predictor";

const router = Router();
const engine = OptimizationEngine.getInstance();

// 1. GET /api/optimization/health
router.get("/health", (req: Request, res: Response) => {
  const health = OptimizationHealth.getHealthDiagnostics();
  res.json({
    status: "ok",
    health,
  });
});

// 2. GET /api/optimization/profile
router.get("/profile", (req: Request, res: Response) => {
  res.json({
    profiles: optDb.profiles,
    latestProfile: optDb.profiles[optDb.profiles.length - 1] || null,
  });
});

// 3. GET /api/optimization/recommendations
router.get("/recommendations", (req: Request, res: Response) => {
  const list = Array.from(optDb.recommendations.values());
  res.json(list);
});

// 4. GET /api/optimization/history
router.get("/history", (req: Request, res: Response) => {
  res.json(optDb.history);
});

// 5. GET /api/optimization/metrics
router.get("/metrics", (req: Request, res: Response) => {
  res.json(optDb.metrics);
});

// 6. GET /api/optimization/simulations
router.get("/simulations", (req: Request, res: Response) => {
  const list = Array.from(optDb.recommendations.values());
  const simulations = list.map((rec) => {
    return engine.simulateStrategy(rec.id);
  }).filter(Boolean);
  res.json(simulations);
});

// 7. GET /api/optimization/predictions
router.get("/predictions", (req: Request, res: Response) => {
  const predictions = OptimizationPredictor.forecastRisks();
  res.json(predictions);
});

// 8. GET /api/optimization/events
router.get("/events", (req: Request, res: Response) => {
  res.json(optDb.events);
});

// 9. POST /api/optimization/apply
router.post("/apply", (req: Request, res: Response) => {
  const { recommendationId } = req.body;
  if (!recommendationId) {
    res.status(400).json({ error: "recommendationId is required in the body." });
    return;
  }

  const result = engine.applyRecommendation(recommendationId);
  if (result.success) {
    res.json({
      message: "Optimization recommendation applied successfully.",
      record: result.record,
    });
  } else {
    res.status(400).json({
      error: result.error || "Failed to apply optimization recommendation.",
    });
  }
});

// 10. POST /api/optimization/simulate
router.post("/simulate", (req: Request, res: Response) => {
  const { recommendationId } = req.body;
  if (!recommendationId) {
    res.status(400).json({ error: "recommendationId is required in the body." });
    return;
  }

  const result = engine.simulateStrategy(recommendationId);
  if (result) {
    res.json(result);
  } else {
    res.status(404).json({ error: "Recommendation not found for simulation." });
  }
});

export default router;
