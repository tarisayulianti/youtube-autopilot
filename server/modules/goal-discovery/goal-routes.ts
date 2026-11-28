/**
 * @file goal-routes.ts
 * @description Express router for C7.7 Autonomous Goal Discovery & Strategic Simulation Engine.
 */

import { Router, Request, Response } from "express";
import { goalDb } from "./goal-db";
import { GoalDiscoveryEngine } from "./goal-discovery-engine";
import { GoalHealthMonitor } from "./goal-health";
import { SimulationEngine } from "./simulation-engine";
import { DecisionSimulator } from "./decision-simulator";
import { FutureEngine } from "./future-engine";
import { ScenarioEngine } from "./scenario-engine";

const router = Router();
const engine = GoalDiscoveryEngine.getInstance();

// 1. GET /api/goals/health
router.get("/health", (req: Request, res: Response) => {
  const health = GoalHealthMonitor.calculateSystemHealth();
  res.json({
    status: "ok",
    health,
    metrics: goalDb.metrics
  });
});

// 2. POST /api/goals/discover
router.post("/discover", (req: Request, res: Response) => {
  engine.executeDiscoveryTick();
  res.json({
    message: "Autonomous discovery scan triggered manually.",
    opportunities: Array.from(goalDb.opportunities.values()),
    threats: Array.from(goalDb.threats.values())
  });
});

// 3. GET /api/goals/opportunities
router.get("/opportunities", (req: Request, res: Response) => {
  res.json(Array.from(goalDb.opportunities.values()));
});

// 4. GET /api/goals/threats
router.get("/threats", (req: Request, res: Response) => {
  res.json(Array.from(goalDb.threats.values()));
});

// 5. GET /api/goals/candidates
router.get("/candidates", (req: Request, res: Response) => {
  res.json(Array.from(goalDb.candidates.values()));
});

// 6. POST /api/goals/candidates/:id/approve
router.post("/candidates/:id/approve", (req: Request, res: Response) => {
  const { id } = req.params;
  const result = engine.approveAndDispatchGoal(id);
  if (!result) {
    res.status(404).json({ error: `Candidate goal '${id}' not found.` });
    return;
  }
  res.json({
    message: "Discovered goal approved and successfully dispatched into the Planning Engine.",
    goal: result
  });
});

// 7. POST /api/goals/simulate
router.post("/simulate", (req: Request, res: Response) => {
  const { name, estimatedRoi } = req.body;
  if (!name) {
    res.status(400).json({ error: "Goal name is required for simulation." });
    return;
  }
  const report = SimulationEngine.simulateGoal({ name, estimatedRoi: Number(estimatedRoi || 5.0) });
  res.json(report);
});

// 8. GET /api/goals/simulations
router.get("/simulations", (req: Request, res: Response) => {
  res.json(Array.from(goalDb.simulations.values()));
});

// 9. POST /api/goals/compare-strategies
router.post("/compare-strategies", (req: Request, res: Response) => {
  const { strategies } = req.body;
  if (!strategies || !Array.isArray(strategies)) {
    res.status(400).json({ error: "Array of strategy names is required." });
    return;
  }
  const ranked = DecisionSimulator.compareAndRankStrategies(strategies);
  res.json(ranked);
});

// 10. GET /api/goals/strategies
router.get("/strategies", (req: Request, res: Response) => {
  res.json(goalDb.strategies);
});

// 11. GET /api/goals/forecasts
router.get("/forecasts", (req: Request, res: Response) => {
  const data = FutureEngine.forecastFuture();
  res.json(data);
});

// 12. GET /api/goals/scenarios
router.get("/scenarios", (req: Request, res: Response) => {
  const data = ScenarioEngine.generateScenarios();
  res.json(data);
});

export default router;
