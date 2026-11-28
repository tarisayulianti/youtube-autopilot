/**
 * @file intelligence-routes.ts
 * @description Express router exposing clean REST endpoints for the Executive Intelligence Engine.
 */

import { Router, Request, Response } from "express";
import { IntelligenceOrchestrator } from "./intelligence-orchestrator";
import { EnterpriseIntelligenceCore } from "./enterprise-intelligence-core";

const router = Router();

/**
 * GET /api/intelligence/report
 * Retrieves the complete consolidated master executive report.
 */
router.get("/report", (req: Request, res: Response) => {
  try {
    const report = IntelligenceOrchestrator.compileMasterReport();
    res.json(report);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to compile consolidated executive report.", details: err.message });
  }
});

/**
 * GET /api/intelligence/trends
 * Retrieves detailed historical growth, acceleration, and volatility trends.
 */
router.get("/trends", (req: Request, res: Response) => {
  try {
    const trends = IntelligenceOrchestrator.getTrends();
    res.json(trends);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to extract operational trend analyses.", details: err.message });
  }
});

/**
 * GET /api/intelligence/risks
 * Retrieves identified financial, security, stability, and retention hazards.
 */
router.get("/risks", (req: Request, res: Response) => {
  try {
    const risks = IntelligenceOrchestrator.getRisks();
    res.json(risks);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to compile corporate hazard audits.", details: err.message });
  }
});

/**
 * GET /api/intelligence/opportunities
 * Retrieves system, asset, revenue, and content expansion opportunities.
 */
router.get("/opportunities", (req: Request, res: Response) => {
  try {
    const opportunities = IntelligenceOrchestrator.getOpportunities();
    res.json(opportunities);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to discover expansion opportunity vectors.", details: err.message });
  }
});

/**
 * GET /api/intelligence/recommendations
 * Retrieves deterministic, prioritized board actions matching active risk profiles.
 */
router.get("/recommendations", (req: Request, res: Response) => {
  try {
    const recommendations = IntelligenceOrchestrator.getRecommendations();
    res.json(recommendations);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to compile corporate board action recommendations.", details: err.message });
  }
});

/**
 * GET /api/intelligence/score
 * Retrieves multi-vector executive grades (Operational, Stability, Financial, Growth) out of 100.
 */
router.get("/score", (req: Request, res: Response) => {
  try {
    const score = IntelligenceOrchestrator.getScores();
    res.json(score);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to compute explainable executive metric grades.", details: err.message });
  }
});

/**
 * GET /api/intelligence/narrative
 * Retrieves structured textual executive reports with factual metric constraints.
 */
router.get("/narrative", (req: Request, res: Response) => {
  try {
    const narrative = IntelligenceOrchestrator.getNarrative();
    res.json(narrative);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to compile textual strategic narratives.", details: err.message });
  }
});

/**
 * GET /api/intelligence/core
 * Retrieves the complete Sprint B1 Enterprise Intelligence Core pipeline report.
 */
router.get("/core", (req: Request, res: Response) => {
  try {
    const coreReport = IntelligenceOrchestrator.getCoreIntelligencePipeline();
    res.json(coreReport);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to execute Enterprise Intelligence Core pipeline.", details: err.message });
  }
});

/**
 * GET /api/intelligence/features
 * Retrieves the Feature Engineering store snapshot, anomalies, and health score.
 */
router.get("/features", (req: Request, res: Response) => {
  try {
    const core = EnterpriseIntelligenceCore.getInstance();
    res.json(core.getFeatureReport());
  } catch (err: any) {
    res.status(500).json({ error: "Failed to extract feature engineering matrix.", details: err.message });
  }
});

/**
 * GET /api/intelligence/reasoning
 * Retrieves causal reasoning inference trees and strategic hypothesis test results.
 */
router.get("/reasoning", (req: Request, res: Response) => {
  try {
    const core = EnterpriseIntelligenceCore.getInstance();
    res.json(core.getReasoningResult());
  } catch (err: any) {
    res.status(500).json({ error: "Failed to execute causal reasoning engine.", details: err.message });
  }
});

/**
 * GET /api/intelligence/autonomous-recommendations
 * Retrieves autonomous, evidence-backed recommendations and impact matrix.
 */
router.get("/autonomous-recommendations", (req: Request, res: Response) => {
  try {
    const core = EnterpriseIntelligenceCore.getInstance();
    res.json(core.getAutonomousRecommendations());
  } catch (err: any) {
    res.status(500).json({ error: "Failed to compile autonomous recommendations.", details: err.message });
  }
});

export default router;
export { router as intelligenceRouter };
