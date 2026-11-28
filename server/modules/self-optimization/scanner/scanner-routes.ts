import { Router } from 'express';
import { executeFullOptimizationScan } from './optimization-scanner.js';

const router = Router();

// GET /api/self-optimization/scanner/report
router.get('/report', (req, res) => {
  try {
    const diagnosticReport = executeFullOptimizationScan();
    res.json(diagnosticReport);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to aggregate cognitive scanner diagnostics',
      details: String(err)
    });
  }
});

export default router;
