/**
 * @file agent-routes.ts
 * @description REST API route definitions for managing AI agent orchestration.
 */

import { Router, Request, Response } from "express";
import { agentDb, Agent, AgentTask } from "./agent-db";
import { AgentRegistry } from "./agent-registry";
import { AgentQueue } from "./agent-queue";
import { AgentDispatcher } from "./agent-dispatcher";
import { AgentConsensus } from "./agent-consensus";
import { AgentNegotiation } from "./agent-negotiation";
import { AgentMonitor } from "./agent-monitor";

const router = Router();

// 1. Health & Telemetry
router.get("/health", (req: Request, res: Response) => {
  const telemetry = AgentMonitor.gatherTelemetry();
  res.json({ success: true, data: telemetry.health });
});

router.get("/monitor", (req: Request, res: Response) => {
  const telemetry = AgentMonitor.gatherTelemetry();
  res.json({ success: true, data: telemetry });
});

// 2. Agents Registry CRUD
router.get("/registry", (req: Request, res: Response) => {
  res.json({ success: true, data: AgentRegistry.listAgents() });
});

router.post("/registry", (req: Request, res: Response) => {
  const agentData: Agent = req.body;
  if (!agentData.agentId || !agentData.name) {
    res.status(400).json({ success: false, error: "Missing agentId or name fields." });
    return;
  }
  AgentRegistry.registerAgent(agentData);
  res.json({ success: true, data: agentData });
});

router.delete("/registry/:agentId", (req: Request, res: Response) => {
  const removed = AgentRegistry.removeAgent(req.params.agentId);
  if (!removed) {
    res.status(404).json({ success: false, error: "Agent not found in registry." });
    return;
  }
  res.json({ success: true, data: { agentId: req.params.agentId } });
});

// Controls
router.post("/registry/:agentId/pause", (req: Request, res: Response) => {
  const success = AgentRegistry.pauseAgent(req.params.agentId);
  res.json({ success });
});

router.post("/registry/:agentId/resume", (req: Request, res: Response) => {
  const success = AgentRegistry.resumeAgent(req.params.agentId);
  res.json({ success });
});

router.post("/registry/:agentId/restart", (req: Request, res: Response) => {
  const success = AgentRegistry.restartAgent(req.params.agentId);
  res.json({ success });
});

// 3. Task dispatch and Queue controls
router.get("/queue", (req: Request, res: Response) => {
  res.json({ success: true, data: AgentQueue.listQueueTasks() });
});

router.post("/dispatch", (req: Request, res: Response) => {
  const { name, description, payload, priority } = req.body;
  
  if (!name || !payload) {
    res.status(400).json({ success: false, error: "Missing task name or payload." });
    return;
  }

  const task: AgentTask = {
    taskId: `task-${Math.random().toString(36).substr(2, 9)}`,
    name,
    description: description || "",
    status: "PENDING",
    priority: priority || "MEDIUM",
    payload,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  AgentQueue.enqueueTask(task);
  res.json({ success: true, data: task });
});

// 4. Consensus & Voting API
router.get("/consensus", (req: Request, res: Response) => {
  res.json({ success: true, data: Array.from(agentDb.consensus.values()) });
});

router.post("/consensus", (req: Request, res: Response) => {
  const { topic, proposal } = req.body;
  if (!topic || !proposal) {
    res.status(400).json({ success: false, error: "Missing topic or proposal" });
    return;
  }
  const record = AgentConsensus.initiateProposal(topic, proposal);
  res.json({ success: true, data: record });
});

router.post("/consensus/:id/vote", (req: Request, res: Response) => {
  const { agentId, vote } = req.body;
  if (!agentId || !vote) {
    res.status(400).json({ success: false, error: "Missing agentId or vote ('APPROVE'/'REJECT')." });
    return;
  }
  const success = AgentConsensus.castVote(req.params.id, agentId, vote);
  res.json({ success });
});

router.post("/consensus/:id/override", (req: Request, res: Response) => {
  const { decision, comment } = req.body;
  if (!decision) {
    res.status(400).json({ success: false, error: "Missing decision parameters." });
    return;
  }
  const success = AgentConsensus.forceCEOOverride(req.params.id, decision, comment || "Approved by direct CEO decree");
  res.json({ success });
});

// 5. Negotiation API
router.get("/negotiation", (req: Request, res: Response) => {
  res.json({ success: true, data: Array.from(agentDb.negotiations.values()) });
});

router.post("/negotiation", (req: Request, res: Response) => {
  const { initiatorId, targetId, taskId, details } = req.body;
  if (!initiatorId || !targetId || !taskId) {
    res.status(400).json({ success: false, error: "Missing fields" });
    return;
  }
  const record = AgentNegotiation.proposeNegotiation(initiatorId, targetId, taskId, details || "");
  res.json({ success: true, data: record });
});

router.post("/negotiation/:id/decide", (req: Request, res: Response) => {
  const { decision, feedback } = req.body;
  const success = AgentNegotiation.decideNegotiation(req.params.id, decision, feedback || "");
  res.json({ success });
});

// 6. Metrics & History logs
router.get("/metrics", (req: Request, res: Response) => {
  res.json({ success: true, data: Array.from(agentDb.metrics.values()) });
});

router.get("/history", (req: Request, res: Response) => {
  res.json({ success: true, data: agentDb.history });
});

router.get("/messages", (req: Request, res: Response) => {
  res.json({ success: true, data: agentDb.messages });
});

export const agentRoutes = router;
export default agentRoutes;
