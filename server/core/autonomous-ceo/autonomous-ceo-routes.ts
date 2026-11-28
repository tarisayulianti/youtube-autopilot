import { Router } from "express";
import { AutonomousCeoOrchestrator } from "./autonomous-ceo-orchestrator.js";

export const autonomousCeoRoutes = Router();

autonomousCeoRoutes.get("/dashboard", (req, res) => {
  try {
    const state = AutonomousCeoOrchestrator.getDashboardState();
    res.json(state);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

autonomousCeoRoutes.post("/decision/:id/approve", (req, res) => {
  try {
    AutonomousCeoOrchestrator.approveDecision(req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

autonomousCeoRoutes.post("/decision/:id/reject", (req, res) => {
  try {
    AutonomousCeoOrchestrator.rejectDecision(req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
