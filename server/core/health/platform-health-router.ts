/**
 * @file platform-health-router.ts
 * @description Exposes GET /api/platform/production-health and module-specific health endpoints.
 */

import { Router, Request, Response } from "express";
import { getPlatformProductionHealth } from "./platform-health";
import { getRenderHealth } from "../../modules/render-engine/render-health";

const router = Router();

/**
 * GET /api/platform/production-health
 * Unified health endpoint returning status across all 16 platform subsystems.
 */
router.get("/production-health", async (req: Request, res: Response) => {
  try {
    const health = await getPlatformProductionHealth();
    return res.json(health);
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to retrieve platform production health"
    });
  }
});

/**
 * GET /api/google/health
 */
router.get("/google/health", async (req: Request, res: Response) => {
  const health = await getPlatformProductionHealth();
  return res.json({
    success: true,
    data: health.components.Google,
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /api/youtube/upload-health
 */
router.get("/youtube/upload-health", async (req: Request, res: Response) => {
  const health = await getPlatformProductionHealth();
  return res.json({
    success: true,
    data: {
      ...health.components.YouTube,
      resumableUploadSupported: true,
      chunkSizeBytes: 4194304,
      supportedMimeTypes: ["video/mp4", "video/webm", "video/quicktime"]
    },
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /api/gemini/health
 */
router.get("/gemini/health", async (req: Request, res: Response) => {
  const health = await getPlatformProductionHealth();
  return res.json({
    success: true,
    data: health.components.Gemini,
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /api/imagen/health
 */
router.get("/imagen/health", async (req: Request, res: Response) => {
  const health = await getPlatformProductionHealth();
  return res.json({
    success: true,
    data: health.components.Imagen,
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /api/voice/health
 */
router.get("/voice/health", async (req: Request, res: Response) => {
  const health = await getPlatformProductionHealth();
  return res.json({
    success: true,
    data: health.components.ElevenLabs,
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /api/render/health
 */
router.get("/render/health", (req: Request, res: Response) => {
  const health = getRenderHealth();
  return res.json({
    success: true,
    data: health,
    timestamp: new Date().toISOString()
  });
});

export default router;
