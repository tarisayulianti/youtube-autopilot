import { Router } from 'express';
import { evaluateProposalGovernance } from './proposal-governance-engine.js';

const router = Router();

// GET /api/self-optimization/proposal-governance/report
router.get('/report', (req, res) => {
  try {
    const reportVal = evaluateProposalGovernance();
    res.json(reportVal);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to evaluate safety and consensus metrics for Module 30D targets',
      details: String(err)
    });
  }
});

export default router;
