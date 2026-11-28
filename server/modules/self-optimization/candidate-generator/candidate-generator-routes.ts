import { Router } from 'express';
import { compileAllOptimizationCandidates } from './optimization-candidate-generator.js';

const router = Router();

// GET /api/self-optimization/candidate-generator/report
router.get('/report', (req, res) => {
  try {
    const cargo = compileAllOptimizationCandidates();
    res.json(cargo);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to generate meta-cognitive optimization proposal candidates',
      details: String(err)
    });
  }
});

export default router;
