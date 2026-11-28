import { Router } from 'express';
import { executeFullDriftDetectionScan } from './governance-drift-detector.js';

const router = Router();

// GET /api/self-optimization/drift-detector/report
router.get('/report', (req, res) => {
  try {
    const report = executeFullDriftDetectionScan();
    res.json(report);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to execute governance drift detection audits.',
      details: String(err)
    });
  }
});

export default router;
