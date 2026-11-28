/**
 * @file brain-routes.ts
 * @description Exposes REST API routes for the Single Company Brain.
 */

import { Router } from "express";
import { brainDb } from "./brain-db";
import { companyBrainEngine } from "./brain-engine";
import { BrainContextService } from "./brain-context";
import { BrainReasoningService } from "./brain-reasoning";
import { BrainMemoryService } from "./brain-memory";
import { BrainHealthService } from "./brain-health";

const router = Router();

// GET /api/brain
router.get("/", (req, res) => {
  res.json({
    context: BrainContextService.getContext(),
    reasoning: BrainReasoningService.getReasoningChain(),
    memories: BrainMemoryService.getMemories(),
    logs: brainDb.logs,
    health: BrainHealthService.getBrainHealth(),
  });
});

// GET /api/brain/context
router.get("/context", (req, res) => {
  res.json(BrainContextService.getContext());
});

// GET /api/brain/status
router.get("/status", (req, res) => {
  res.json({
    status: "SYNCHRONIZED",
    health: BrainHealthService.getBrainHealth(),
  });
});

// GET /api/brain/reasoning
router.get("/reasoning", (req, res) => {
  res.json(BrainReasoningService.getReasoningChain());
});

// GET /api/brain/strategy
router.get("/strategy", (req, res) => {
  const context = BrainContextService.getContext();
  res.json({
    currentStrategy: context.currentStrategy,
    currentMission: context.currentMission,
    currentGoal: context.currentGoal,
  });
});

// GET /api/brain/health
router.get("/health", (req, res) => {
  res.json(BrainHealthService.getBrainHealth());
});

// POST /api/brain/cycle (Trigger cognitive cycle manually)
router.post("/cycle", async (req, res) => {
  try {
    const results = await companyBrainEngine.executeCognitiveCycle();
    res.json({
      success: true,
      message: "Supreme cognitive cycle executed.",
      results,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/brain/thought (Add custom executive directive)
router.post("/thought", (req, res) => {
  const { thought, confidence } = req.body;
  if (!thought) {
    return res.status(400).json({ success: false, error: "Missing 'thought' parameter." });
  }

  const node = BrainReasoningService.addThought(thought, confidence || 99);
  res.json({ success: true, thought: node });
});

export default router;
