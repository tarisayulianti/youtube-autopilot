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
  // No historical reliability series is stored anywhere. Previously this
  // returned 14 days of invented scores (0.85 + Math.random() * 0.14).
  // Return the honest empty series instead of a fabricated trend.
  res.json([]);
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
