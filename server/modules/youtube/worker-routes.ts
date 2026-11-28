import { Router, Request, Response } from 'express';
import { getWorkerHealth } from './worker.js';

const router = Router();

// GET /api/publishing/worker - Retrieve current background worker status and performance metrics
router.get('/', (req: Request, res: Response) => {
  try {
    const health = getWorkerHealth();
    res.json({
      success: true,
      worker: health
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Unable to retrieve background worker metrics.'
    });
  }
});

export default router;
