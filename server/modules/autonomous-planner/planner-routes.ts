import { Router } from "express";
import { getPlannerDB, savePlannerDB } from "./planner-db";
import { executeStrategicPlanningPipeline } from "./planner-watchdog";
import { createGoal } from "./goal-engine";

const plannerRouter = Router();

// GET /api/planner/goals - Returns active objective lists
plannerRouter.get("/goals", (req, res) => {
  try {
    const db = getPlannerDB();
    res.json({ success: true, goals: db.planner_goals });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/planner/goals - Adds a new active objective
plannerRouter.post("/goals", (req, res) => {
  try {
    const { type, targetValue, currentValue, unit, priority, targetDate } = req.body;
    if (!type || !targetValue || !unit || !priority) {
      return res.status(400).json({ success: false, error: "Missing required goal parameters." });
    }
    const newGoal = createGoal({
      type,
      targetValue: parseFloat(targetValue),
      currentValue: currentValue ? parseFloat(currentValue) : 0,
      unit,
      priority,
      targetDate: targetDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    });
    res.json({ success: true, goal: newGoal });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/planner/opportunities - Returns detected opportunities
plannerRouter.get("/opportunities", (req, res) => {
  try {
    const db = getPlannerDB();
    res.json({ success: true, opportunities: db.planner_opportunities });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/planner/strategies - Returns active strategies
plannerRouter.get("/strategies", (req, res) => {
  try {
    const db = getPlannerDB();
    res.json({ success: true, strategies: db.planner_strategies });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/planner/roadmaps - Returns multi-timeline roadmaps
plannerRouter.get("/roadmaps", (req, res) => {
  try {
    const db = getPlannerDB();
    // Consolidate both timelines
    res.json({ success: true, roadmaps: db.planner_roadmaps, history: db.planner_history, events: db.replanning_events });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/planner/scores - Returns scores tracking list
plannerRouter.get("/scores", (req, res) => {
  try {
    const db = getPlannerDB();
    res.json({ success: true, scores: db.planner_scores });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/planner/run - Runs the entire strategic planning pipeline asynchronously
plannerRouter.post("/run", async (req, res) => {
  try {
    const results = await executeStrategicPlanningPipeline();
    res.json({
      success: true,
      message: "Autonomous Strategic Planning cycle executed successfully! Sensed environments, derived opportunities, compiled themes, and established roadmaps.",
      results
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default plannerRouter;
