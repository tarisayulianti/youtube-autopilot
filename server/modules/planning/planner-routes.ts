/**
 * @file planner-routes.ts
 * @description REST API route definitions for managing autonomous goal planning, reasoning, reflection, and criticism.
 */

import { Router, Request, Response } from "express";
import { planningDb } from "./planning-db";
import { GoalEngine } from "./goal-engine";
import { GoalDecomposer } from "./goal-decomposer";
import { TaskPlanner } from "./task-planner";
import { ReasoningEngine } from "./reasoning-engine";
import { CausalEngine } from "./causal-engine";
import { ToolSelector } from "./tool-selector";
import { VerificationEngine } from "./verification-engine";
import { ReflectionEngine } from "./reflection-engine";
import { CriticEngine } from "./critic-engine";
import { PlannerMemory } from "./planner-memory";
import { PlannerEngine } from "./planner-engine";
import { PlannerHealth } from "./planner-health";

const router = Router();

// 1. Health & Core Metrics
router.get("/health", (req: Request, res: Response) => {
  const health = PlannerHealth.calculateHealth();
  res.json({ success: true, data: health });
});

router.get("/metrics", (req: Request, res: Response) => {
  res.json({ success: true, data: planningDb.metrics });
});

// 2. Goal Management
router.get("/goals", (req: Request, res: Response) => {
  res.json({ success: true, data: GoalEngine.listNodes() });
});

router.post("/goals", (req: Request, res: Response) => {
  const { parentId, type, name, description, priority, ownerAgentId, deadline, confidence, dependencies } = req.body;
  if (!type || !name || !ownerAgentId) {
    res.status(400).json({ success: false, error: "Missing required fields: type, name, ownerAgentId." });
    return;
  }

  const node = GoalEngine.createNode({
    id: `node-${type.toLowerCase()}-${Math.random().toString(36).substr(2, 9)}`,
    parentId,
    type,
    name,
    description: description || "",
    status: "PENDING",
    priority: priority || "MEDIUM",
    ownerAgentId,
    deadline: deadline || new Date(Date.now() + 86400000 * 7).toISOString(),
    confidence: confidence || 85,
    dependencies: dependencies || [],
    progress: 0
  });

  res.json({ success: true, data: node });
});

router.post("/goals/:id/decompose", (req: Request, res: Response) => {
  const newNodes = GoalDecomposer.decomposeGoal(req.params.id);
  res.json({ success: true, data: newNodes });
});

router.post("/goals/:id/dispatch", (req: Request, res: Response) => {
  const node = GoalEngine.getNode(req.params.id);
  if (!node) {
    res.status(404).json({ success: false, error: "Goal Node not found." });
    return;
  }
  const task = TaskPlanner.mapGoalToAgentTask(node);
  if (!task) {
    res.status(400).json({ success: false, error: "Only leaf TASK nodes can be dispatched to Orchestrator." });
    return;
  }
  res.json({ success: true, data: task });
});

// 3. Reasoning Chain Controls
router.get("/reasoning", (req: Request, res: Response) => {
  res.json({ success: true, data: Array.from(planningDb.chains.values()) });
});

router.post("/reasoning", (req: Request, res: Response) => {
  const { goalId, mode, topic } = req.body;
  if (!goalId || !mode || !topic) {
    res.status(400).json({ success: false, error: "Missing parameters: goalId, mode, topic." });
    return;
  }
  const step = ReasoningEngine.executeReasoningCycle(goalId, mode, topic);
  res.json({ success: true, data: step });
});

// 4. Causal Analysis Endpoints
router.get("/causal", (req: Request, res: Response) => {
  res.json({ success: true, data: CausalEngine.getCausalGraph() });
});

router.post("/causal", (req: Request, res: Response) => {
  const { cause, effect, probability, description } = req.body;
  if (!cause || !effect || probability === undefined) {
    res.status(400).json({ success: false, error: "Missing parameters: cause, effect, probability." });
    return;
  }
  const link = CausalEngine.addCausalLink(cause, effect, parseFloat(probability), description || "");
  res.json({ success: true, data: link });
});

// 5. Tool Selection
router.get("/tools", (req: Request, res: Response) => {
  res.json({ success: true, data: ToolSelector.listAllTools() });
});

router.post("/tools/select", (req: Request, res: Response) => {
  const { capability, maxLatencyMs, maxCostUsd } = req.body;
  if (!capability) {
    res.status(400).json({ success: false, error: "Missing capability string." });
    return;
  }
  const tool = ToolSelector.selectBestTool(capability, { maxLatencyMs, maxCostUsd });
  res.json({ success: true, data: tool });
});

// 6. Verification Records
router.get("/verification", (req: Request, res: Response) => {
  res.json({ success: true, data: VerificationEngine.listReports() });
});

router.post("/verification", (req: Request, res: Response) => {
  const { taskId, outcomeData, targetConfidence } = req.body;
  if (!taskId) {
    res.status(400).json({ success: false, error: "Missing taskId." });
    return;
  }
  const report = VerificationEngine.verifyExecution(taskId, outcomeData, targetConfidence);
  res.json({ success: true, data: report });
});

// 7. Reflection Records
router.get("/reflection", (req: Request, res: Response) => {
  res.json({ success: true, data: ReflectionEngine.listReflections() });
});

router.post("/reflection", (req: Request, res: Response) => {
  const { taskId, expected, actual, difference, lessons, improvements } = req.body;
  if (!taskId || !expected || !actual) {
    res.status(400).json({ success: false, error: "Missing expected or actual metrics." });
    return;
  }
  const report = ReflectionEngine.reflectOnExecution(taskId, expected, actual, difference || "", lessons || [], improvements || []);
  res.json({ success: true, data: report });
});

// 8. Critic Independent Evaluation
router.get("/critic", (req: Request, res: Response) => {
  res.json({ success: true, data: CriticEngine.listCriticReports() });
});

router.post("/critic", (req: Request, res: Response) => {
  const { planId, decisionQuality, reasoningQuality, planQuality, executionQuality, resultQuality, feedback } = req.body;
  if (!planId || !decisionQuality || !reasoningQuality || !planQuality || !executionQuality || !resultQuality) {
    res.status(400).json({ success: false, error: "Missing grading metrics." });
    return;
  }
  const report = CriticEngine.reviewPlan(planId, decisionQuality, reasoningQuality, planQuality, executionQuality, resultQuality, feedback || "");
  res.json({ success: true, data: report });
});

// 9. Planner Memory Ledger
router.get("/memory", (req: Request, res: Response) => {
  res.json({ success: true, data: PlannerMemory.listRecords() });
});

// 10. Autonomous Planner Master Engine
router.post("/mission", (req: Request, res: Response) => {
  const { name, description, deadlineDays } = req.body;
  if (!name || !description) {
    res.status(400).json({ success: false, error: "Missing mission name or description." });
    return;
  }
  const node = PlannerEngine.initiateAutonomousMission(name, description, deadlineDays || 30);
  res.json({ success: true, data: node });
});

export const plannerRoutes = router;
export default plannerRoutes;
