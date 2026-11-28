import { Router } from 'express';
import { auditFeedbackLoops } from './revenue-feedback-validator.js';
import { auditCapitalAuthority } from './capital-authority-validator.js';
import { auditRevenueMemory } from './revenue-memory-audit.js';
import { auditRevenueExperiments } from './revenue-experiment-audit.js';
import { calculateRevenueGovernanceScore } from './revenue-governance-score.js';
import { scanRevenueGovernanceWatchdog } from './revenue-governance-watchdog.js';

const router = Router();

// Compile full audit status report
function compileGovernanceReport() {
  const loops = auditFeedbackLoops();
  const capital = auditCapitalAuthority();
  const memory = auditRevenueMemory();
  const experiments = auditRevenueExperiments();
  const scores = calculateRevenueGovernanceScore();
  const watchdog = scanRevenueGovernanceWatchdog();

  return {
    timestamp: new Date().toISOString(),
    scores,
    loops,
    capital,
    memory,
    experiments,
    watchdogList: watchdog
  };
}

// GET /api/revenue/governance/report
router.get('/report', (req, res) => {
  try {
    const report = compileGovernanceReport();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: 'Failed compiling full revenue governance report', details: String(err) });
  }
});

// GET /api/revenue/governance/feedback
router.get('/feedback', (req, res) => {
  try {
    const loops = auditFeedbackLoops();
    res.json(loops);
  } catch (err) {
    res.status(500).json({ error: 'Failed executing feedback loop audit', details: String(err) });
  }
});

// GET /api/revenue/governance/capital
router.get('/capital', (req, res) => {
  try {
    const capital = auditCapitalAuthority();
    res.json(capital);
  } catch (err) {
    res.status(500).json({ error: 'Failed executing capital authority audit', details: String(err) });
  }
});

// GET /api/revenue/governance/memory
router.get('/memory', (req, res) => {
  try {
    const memory = auditRevenueMemory();
    res.json(memory);
  } catch (err) {
    res.status(500).json({ error: 'Failed executing memory integration audit', details: String(err) });
  }
});

// GET /api/revenue/governance/experiments
router.get('/experiments', (req, res) => {
  try {
    const experiments = auditRevenueExperiments();
    res.json(experiments);
  } catch (err) {
    res.status(500).json({ error: 'Failed executing experiment alignment audit', details: String(err) });
  }
});

// POST /api/revenue/governance/run
router.post('/run', (req, res) => {
  try {
    // Audit run trigger (read-only verification execution)
    const report = compileGovernanceReport();
    res.json({
      success: true,
      executionTimestamp: new Date().toISOString(),
      report
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed running governance audit engine', details: String(err) });
  }
});

export default router;
