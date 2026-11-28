/**
 * SPRINT C10 — Production Release Platform
 * Express Routing and REST API Gateways
 */
import { Router, Request, Response } from "express";
import { releaseDb } from "./release-db";
import { ReleaseEngine } from "./release-engine";
import { ReleaseHealth } from "./release-health";

const router = Router();

// Standardized JSON response format:
// { "success": boolean, "data": any, "error": any }

router.get("/overview", (req: Request, res: Response) => {
  try {
    const report = releaseDb.getActiveReport();
    res.json({
      success: true,
      data: report,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message || "Internal server error" }
    });
  }
});

router.post("/validate", (req: Request, res: Response) => {
  try {
    const report = ReleaseEngine.executeSuite();
    res.json({
      success: true,
      data: report,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message || "Failed to trigger SRE validation suite" }
    });
  }
});

router.get("/history", (req: Request, res: Response) => {
  try {
    const history = releaseDb.getHistory();
    res.json({
      success: true,
      data: history,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message || "Failed to fetch audit records" }
    });
  }
});

router.get("/health", (req: Request, res: Response) => {
  try {
    const health = ReleaseHealth.getHealth();
    res.json({
      success: true,
      data: health,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message || "Failed to fetch module health status" }
    });
  }
});

export const releaseRouter = router;
