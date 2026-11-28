import { Router } from 'express';
import { performFinalCertificationSuite } from './final-certification.js';

const router = Router();

// GET /api/revenue/final-certification/report
router.get('/report', (req, res) => {
  try {
    const report = performFinalCertificationSuite();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: 'Failed gathering final L.8 certification report', details: String(err) });
  }
});

export default router;
