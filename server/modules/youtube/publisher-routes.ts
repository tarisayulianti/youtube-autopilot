import { Router, Request, Response } from 'express';
import { getPublisherHealth } from './publisher.js';

const router = Router();

// GET /api/publishing/publisher/health - Retrieve publisher health and stats
router.get('/health', (req: Request, res: Response) => {
  try {
    const health = getPublisherHealth();
    res.json({
      success: true,
      status: health.status,
      activePublisher: health.activePublisher,
      'active publisher': health.activePublisher,
      runningJobs: health.runningJobs,
      'running jobs': health.runningJobs,
      completedJobs: health.completedJobs,
      'completed jobs': health.completedJobs,
      failedJobs: health.failedJobs,
      'failed jobs': health.failedJobs,
      averageDuration: health.averageDuration,
      'average duration': health.averageDuration,
      currentStage: health.currentStage,
      'current stage': health.currentStage,
      uptime: health.uptime
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Unable to retrieve Publisher Engine health status.'
    });
  }
});

export default router;
