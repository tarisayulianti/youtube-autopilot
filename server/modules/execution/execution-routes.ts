/**
 * @file execution-routes.ts
 * @description Express routes for C7.8 Autonomous Execution Intelligence.
 */

import { Router, Request, Response } from "express";
import { execDb, DispatchStrategy } from "./execution-db";
import { ExecutionEngine } from "./execution-engine";
import { ExecutionHealth } from "./execution-health";
import { ExecutionPriority } from "./execution-priority";

const router = Router();
const engine = ExecutionEngine.getInstance();

// 1. GET /api/execution/health
router.get("/health", (req: Request, res: Response) => {
  const health = ExecutionHealth.fetchHealthDiagnostics();
  res.json({
    status: "ok",
    health,
  });
});

// 2. GET /api/execution/runtime
router.get("/runtime", (req: Request, res: Response) => {
  const sessions = Array.from(execDb.sessions.values());
  res.json(sessions);
});

// 3. GET /api/execution/metrics
router.get("/metrics", (req: Request, res: Response) => {
  res.json(execDb.metrics);
});

// 4. GET /api/execution/queue
router.get("/queue", (req: Request, res: Response) => {
  res.json({
    queue: execDb.queue,
    totalQueued: execDb.queue.length,
  });
});

// 5. GET /api/execution/recovery
router.get("/recovery", (req: Request, res: Response) => {
  const recoveryEvents = execDb.events.filter(
    (e) => e.state === "RECOVERING" || e.state === "RETRYING" || e.state === "REPLANNING"
  );
  res.json(recoveryEvents);
});

// 6. GET /api/execution/events
router.get("/events", (req: Request, res: Response) => {
  res.json(execDb.events);
});

// 7. GET /api/execution/history
router.get("/history", (req: Request, res: Response) => {
  const sessions = Array.from(execDb.sessions.values());
  const finished = sessions.filter((s) => s.state === "COMPLETED" || s.state === "FAILED" || s.state === "CANCELLED");
  res.json(finished);
});

// 8. GET /api/execution/eta
router.get("/eta", (req: Request, res: Response) => {
  const sessions = Array.from(execDb.sessions.values());
  const activeEtas = sessions
    .filter((s) => s.state === "RUNNING" || s.state === "QUEUED")
    .map((s) => ({
      sessionId: s.id,
      state: s.state,
      eta: s.eta,
      estimatedRuntimeMs: s.estimatedRuntimeMs,
    }));
  res.json(activeEtas);
});

// 9. POST /api/execution/submit
router.post("/submit", (req: Request, res: Response) => {
  const { goalId, planId, workflowId, strategy } = req.body;
  if (!goalId || !planId || !workflowId) {
    res.status(400).json({ error: "goalId, planId, and workflowId are required." });
    return;
  }

  const selectedStrategy = (strategy || "Capability Match") as DispatchStrategy;
  const sess = engine.submitPlanForExecution(goalId, planId, workflowId, selectedStrategy);
  res.json({
    message: "Plan submitted for autonomous execution.",
    session: sess,
  });
});

// 10. POST /api/execution/cancel/:id
router.post("/cancel/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const sess = execDb.sessions.get(id);
  if (!sess) {
    res.status(404).json({ error: `Execution session '${id}' not found.` });
    return;
  }
  engine.cancelSession(id);
  res.json({
    message: `Session '${id}' successfully cancelled and rolled back.`,
    session: execDb.sessions.get(id),
  });
});

export default router;
