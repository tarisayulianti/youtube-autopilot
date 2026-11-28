/**
 * @file reconciliation-router.ts
 * @description REST API for the Enterprise Cross-Source Reconciliation Engine.
 */

import { Router, Request, Response } from "express";
import { ReconciliationReportGenerator } from "./reconciliation-report";
import { ReconciliationOrchestrator } from "./reconciliation-orchestrator";
import { ReconciliationHistory } from "./reconciliation-history";
import { ReconciliationWatchdog } from "./reconciliation-watchdog";

const router = Router();

router.get("/summary", async (req: Request, res: Response) => {
  try {
    const report = await ReconciliationReportGenerator.generateReport();
    res.json({
      reconciliationScore: report.reconciliationScore,
      timestamp: report.timestamp,
      rulesEvaluated: report.rulesEvaluated,
      findingCount: report.findings.length,
      alertCount: report.activeAlerts.length
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/report", async (req: Request, res: Response) => {
  try {
    const report = await ReconciliationReportGenerator.generateReport();
    res.json(report);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/findings", async (req: Request, res: Response) => {
  try {
    const cycle = await ReconciliationOrchestrator.executeCycle();
    res.json(cycle.findings);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/history", (req: Request, res: Response) => {
  try {
    res.json(ReconciliationHistory.getHistory());
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/watchdog", (req: Request, res: Response) => {
  try {
    res.json(ReconciliationWatchdog.getAlerts());
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
