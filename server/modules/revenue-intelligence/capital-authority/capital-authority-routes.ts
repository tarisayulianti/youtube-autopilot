import { Router } from 'express';
import { capitalAuthorityDB } from './capital-authority-db.js';
import { compileAllocationProposals, compilePortfolioMetricTraces } from './capital-allocation-adapter.js';
import { compileGovernanceTraceForProposal, executeAuthorityProposalSync } from './capital-authority-engine.js';
import { runWatchdogV3Scans } from './capital-authority-watchdog.js';
import { calculateCategorySScore } from './capital-authority-score.js';

const router = Router();

// GET /api/revenue/capital/report
router.get('/report', (req, res) => {
  try {
    const score = calculateCategorySScore();
    const proposals = compileAllocationProposals();
    const watchdog = runWatchdogV3Scans();
    const portfolioTraces = compilePortfolioMetricTraces();

    // Map each proposal to its trace
    const traces = proposals.map(p => compileGovernanceTraceForProposal(p.id));

    res.json({
      timestamp: new Date().toISOString(),
      score,
      proposals,
      watchdog,
      portfolioTraces,
      traces
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed compiling capital authority validation report', details: String(err) });
  }
});

// GET /api/revenue/capital/proposals
router.get('/proposals', (req, res) => {
  try {
    const proposals = capitalAuthorityDB.getProposals();
    res.json(proposals);
  } catch (err) {
    res.status(500).json({ error: 'Failed getting propositions', details: String(err) });
  }
});

// POST /api/revenue/capital/approve
router.post('/approve', (req, res) => {
  try {
    const { id } = req.body || {};
    if (!id) {
       res.status(400).json({ error: 'Missing proposal ID parameters.' });
       return;
    }
    const success = executeAuthorityProposalSync(id);
    res.json({ success, message: `Successfully escalated proposal ${id} to EXECUTED.` });
  } catch (err) {
    res.status(500).json({ error: 'Failed escalating validation step', details: String(err) });
  }
});

export default router;
