import { Router } from 'express';
import { compileMetaLearningReport } from './meta-learning-engine.js';

const router = Router();

// GET /api/self-optimization/meta-learning/report
router.get('/report', (req, res) => {
  try {
    const reportData = compileMetaLearningReport();
    res.json(reportData);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to compile self-optimization meta-learning patterns and evolution weights',
      details: String(err)
    });
  }
});

export default router;
