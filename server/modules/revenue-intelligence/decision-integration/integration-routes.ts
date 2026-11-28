import { Router } from 'express';
import { compileStrategicSignals } from './revenue-strategic-bridge.js';
import { compilePlannerRevenueProposals } from './planner-revenue-adapter.js';
import { compileRevenueCouncilBridge } from './revenue-council-bridge.js';
import { compileRevenuePortfolioBridge } from './revenue-portfolio-bridge.js';
import { compileRevenueMemoryBridge } from './revenue-memory-bridge.js';
import { compileRevenueExperimentBridge } from './revenue-experiment-bridge.js';
import { auditClosedLoop } from './revenue-closed-loop-validator.js';
import { calculateRevenueGovernanceBrainScore } from './revenue-governance-brain-score.js';
import { scanGovernanceWatchdogV2 } from './revenue-governance-watchdog-v2.ts';

const router = Router();

function compileFullIntegrationReport() {
  const signals = compileStrategicSignals();
  const planner = compilePlannerRevenueProposals();
  const council = compileRevenueCouncilBridge();
  const portfolio = compileRevenuePortfolioBridge();
  const memory = compileRevenueMemoryBridge();
  const experiments = compileRevenueExperimentBridge();
  const loop = auditClosedLoop();
  const scores = calculateRevenueGovernanceBrainScore();
  const watchdog = scanGovernanceWatchdogV2();

  return {
    timestamp: new Date().toISOString(),
    scores,
    signals,
    planner,
    council,
    portfolio,
    memory,
    experiments,
    loop,
    watchdogList: watchdog
  };
}

// GET /api/revenue/integration/report
router.get('/report', (req, res) => {
  try {
    const report = compileFullIntegrationReport();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: 'Failed compiling integration report', details: String(err) });
  }
});

// GET /api/revenue/integration/planner
router.get('/planner', (req, res) => {
  try {
    const planner = compilePlannerRevenueProposals();
    res.json(planner);
  } catch (err) {
    res.status(500).json({ error: 'Failed parsing planner adapter proposals', details: String(err) });
  }
});

// GET /api/revenue/integration/council
router.get('/council', (req, res) => {
  try {
    const council = compileRevenueCouncilBridge();
    res.json(council);
  } catch (err) {
    res.status(500).json({ error: 'Failed compiling council delegate statistics', details: String(err) });
  }
});

// GET /api/revenue/integration/portfolio
router.get('/portfolio', (req, res) => {
  try {
    const portfolio = compileRevenuePortfolioBridge();
    res.json(portfolio);
  } catch (err) {
    res.status(500).json({ error: 'Failed compiling portfolio allocation metrics', details: String(err) });
  }
});

// GET /api/revenue/integration/memory
router.get('/memory', (req, res) => {
  try {
    const memory = compileRevenueMemoryBridge();
    res.json(memory);
  } catch (err) {
    res.status(500).json({ error: 'Failed compiling lessons learned data', details: String(err) });
  }
});

// GET /api/revenue/integration/experiments
router.get('/experiments', (req, res) => {
  try {
    const experiments = compileRevenueExperimentBridge();
    res.json(experiments);
  } catch (err) {
    res.status(500).json({ error: 'Failed compiling experiment templates', details: String(err) });
  }
});

// GET /api/revenue/integration/loop
router.get('/loop', (req, res) => {
  try {
    const loop = auditClosedLoop();
    res.json(loop);
  } catch (err) {
    res.status(500).json({ error: 'Failed operating closed loop audits', details: String(err) });
  }
});

// POST /api/revenue/integration/run
router.post('/run', (req, res) => {
  try {
    const report = compileFullIntegrationReport();
    res.json({
      success: true,
      executionTimestamp: new Date().toISOString(),
      report
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed triggering audit scanner cycle', details: String(err) });
  }
});

export default router;
