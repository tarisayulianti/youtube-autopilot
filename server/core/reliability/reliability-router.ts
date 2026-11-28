/**
 * @file reliability-router.ts
 * @description REST API for the Reliability Layer.
 */

import { Router, Request, Response } from "express";
import { ReliabilityReportGenerator } from "./reliability-report";
import { ReliabilityWatchdog } from "./reliability-watchdog";

const router = Router();

router.get("/health", (req: Request, res: Response) => {
  res.json({ status: "OK", service: "Enterprise Data Reliability Layer" });
});

router.get("/summary", async (req: Request, res: Response) => {
  try {
    const report = await ReliabilityReportGenerator.generateReport();
    res.json({
      overallReliabilityScore: report.overallReliabilityScore,
      timestamp: report.timestamp,
      connectorCount: report.connectors.length,
      incidentCount: report.activeIncidents.length
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/connectors", async (req: Request, res: Response) => {
  try {
    const report = await ReliabilityReportGenerator.generateReport();
    res.json(report.connectors);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/incidents", (req: Request, res: Response) => {
  try {
    const incidents = ReliabilityWatchdog.getIncidents();
    res.json(incidents);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/history", (req: Request, res: Response) => {
  // Mock historical trends
  const history = Array.from({ length: 14 }).map((_, i) => ({
    date: new Date(Date.now() - (13 - i) * 86400000).toISOString().split("T")[0],
    score: 0.85 + Math.random() * 0.14
  }));
  res.json(history);
});

router.get("/report", async (req: Request, res: Response) => {
  try {
    const report = await ReliabilityReportGenerator.generateReport();
    res.json(report);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
