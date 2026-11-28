import { Router } from 'express';
import { getEconomicProposals, createEconomicProposal, advanceProposalStage } from './economic-proposal-router.js';
import { fetchAllAdmissions } from './portfolio-admission-engine.js';
import { fetchAuthorizedPackages, authorizeProposalExecution } from './governance-execution-bridge.js';
import { runWatchdogV5Scans } from './capital-execution-watchdog.js';
import { generateCategoryUReport } from './economic-consensus-validator.js';
import { performAuthorityReconciliation } from './revenue-authority-reconciliation.js';

const router = Router();

// GET /api/revenue/capital-consensus/report
router.get('/report', (req, res) => {
  try {
    const certification = generateCategoryUReport();
    const proposals = getEconomicProposals();
    const admissions = fetchAllAdmissions();
    const executions = fetchAuthorizedPackages();
    const watchdog = runWatchdogV5Scans();
    const reconciliation = performAuthorityReconciliation();

    res.json({
      timestamp: new Date().toISOString(),
      certification,
      proposals,
      admissions,
      executions,
      watchdog,
      reconciliation
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed getting aggregate capital consensus report', details: String(err) });
  }
});

// GET /api/revenue/capital-consensus/proposals
router.get('/proposals', (req, res) => {
  try {
    res.json(getEconomicProposals());
  } catch (err) {
    res.status(500).json({ error: 'Failed fetching economic proposals', details: String(err) });
  }
});

// GET /api/revenue/capital-consensus/admissions
router.get('/admissions', (req, res) => {
  try {
    res.json(fetchAllAdmissions());
  } catch (err) {
    res.status(500).json({ error: 'Failed fetching portfolio admissions', details: String(err) });
  }
});

// GET /api/revenue/capital-consensus/executions
router.get('/executions', (req, res) => {
  try {
    res.json(fetchAuthorizedPackages());
  } catch (err) {
    res.status(500).json({ error: 'Failed fetching executions list', details: String(err) });
  }
});

// GET /api/revenue/capital-consensus/watchdog
router.get('/watchdog', (req, res) => {
  try {
    res.json(runWatchdogV5Scans());
  } catch (err) {
    res.status(500).json({ error: 'Failed fetching watchdog scans', details: String(err) });
  }
});

// GET /api/revenue/capital-consensus/certification
router.get('/certification', (req, res) => {
  try {
    res.json(generateCategoryUReport());
  } catch (err) {
    res.status(500).json({ error: 'Failed generating Category U compliance audit', details: String(err) });
  }
});

// POST /api/revenue/capital-consensus/run
router.post('/run', (req, res) => {
  try {
    const { action, proposalId, title, revenuePotentialUsd, cpmTarget, requestedCapitalUsd } = req.body;

    if (action === 'submit') {
      const created = createEconomicProposal({
        title,
        revenuePotentialUsd: Number(revenuePotentialUsd),
        cpmTarget: Number(cpmTarget),
        requestedCapitalUsd: Number(requestedCapitalUsd)
      });
      return res.json({ success: true, message: 'Proposal submitted to consensus registry', data: created });
    }

    if (action === 'advance' && proposalId) {
      const advanced = advanceProposalStage(proposalId);
      if (advanced) {
        // Automatically authorize execution once admitted
        if (advanced.status === 'PORTFOLIO_ADMITTED') {
          authorizeProposalExecution(proposalId);
        }
        return res.json({ success: true, message: `Advanced proposal to ${advanced.status} status`, data: advanced });
      }
      return res.status(404).json({ error: 'Proposal ID not found' });
    }

    // Default trigger recalibration run
    const cert = generateCategoryUReport();
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      action: 'recalibrate',
      verdict: cert.status,
      score: cert.compositeScore
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed triggering consensus action step', details: String(err) });
  }
});

export default router;
