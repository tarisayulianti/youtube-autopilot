/**
 * @file evolution-routes.ts
 * @description Express Router exposing evolution engine configurations, history, and candidates.
 */

import { Router } from "express";
import { evolutionDb } from "./evolution-db";
import { evolutionEngine } from "./evolution-engine";
import { EvolutionSimulatorService } from "./evolution-simulator";
import { EvolutionHealthService } from "./evolution-health";
import { EvolutionHistoryService } from "./evolution-history";

const router = Router();

// GET /api/evolution
router.get("/", (req, res) => {
  res.json({
    metrics: evolutionDb.metrics,
    candidates: Array.from(evolutionDb.candidates.values()),
    simulations: Array.from(evolutionDb.simulations.values()),
    history: EvolutionHistoryService.getHistory(),
  });
});

// GET /api/evolution/candidates
router.get("/candidates", (req, res) => {
  res.json(Array.from(evolutionDb.candidates.values()));
});

// GET /api/evolution/history
router.get("/history", (req, res) => {
  res.json(EvolutionHistoryService.getHistory());
});

// GET /api/evolution/simulations
router.get("/simulations", (req, res) => {
  res.json(Array.from(evolutionDb.simulations.values()));
});

// GET /api/evolution/health
router.get("/health", (req, res) => {
  const diagnostics = EvolutionHealthService.runDiagnostics();
  res.json(diagnostics);
});

// POST /api/evolution/analyze (Trigger analysis cycle)
router.post("/analyze", async (req, res) => {
  try {
    const results = await evolutionEngine.executeCycle();
    res.json({
      success: true,
      message: "Evolution analysis cycle executed successfully.",
      results,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/evolution/simulate (Simulate a candidate)
router.post("/simulate", (req, res) => {
  const { candidateId } = req.body;
  if (!candidateId) {
    return res.status(400).json({ success: false, error: "Missing candidateId parameter." });
  }

  const sim = EvolutionSimulatorService.simulateCandidate(candidateId);
  if (!sim) {
    return res.status(404).json({ success: false, error: "Candidate not found." });
  }

  res.json({ success: true, simulation: sim });
});

// POST /api/evolution/deploy
router.post("/deploy", (req, res) => {
  const { candidateId } = req.body;
  if (!candidateId) {
    return res.status(400).json({ success: false, error: "Missing candidateId parameter." });
  }

  const result = evolutionEngine.deployCandidate(candidateId);
  if (!result.success) {
    return res.status(400).json({ success: false, errors: result.errors });
  }

  res.json({ success: true, message: "Mutation deployed successfully." });
});

// POST /api/evolution/rollback
router.post("/rollback", (req, res) => {
  const { candidateId } = req.body;
  if (!candidateId) {
    return res.status(400).json({ success: false, error: "Missing candidateId parameter." });
  }

  const result = evolutionEngine.rollbackCandidate(candidateId);
  if (!result.success) {
    return res.status(400).json({ success: false, errors: result.errors });
  }

  res.json({ success: true, message: "Mutation rolled back successfully." });
});

export default router;
