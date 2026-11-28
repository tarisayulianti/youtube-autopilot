import { Router } from 'express';
import { getExperimentDB } from './experiment-db.js';
import { generateStrategicHypothesis } from './hypothesis-generator.js';
import { designExperimentFromHypothesis } from './experiment-designer.js';
import { startExperimentExecution, iterateExperimentTick } from './experiment-execution-engine.js';
import { executeImmediateKillSwitch } from './experiment-kill-switch.js';
import { promoteExperimentToMemory } from './experiment-promotion-engine.js';
import { runExperimentWatchdogAudit } from './experiment-watchdog.js';
import { calculateCategoryQMetrics } from './experiment-scorer.js';
import { compileUnifiedGovernanceReport } from './governance-audit/experiment-governance-validator.js';
import { runGovernanceWatchdogCheck } from './governance-audit/experiment-governance-watchdog.js';

const router = Router();

// GET all state
router.get('/state', (req, res) => {
  try {
    const db = getExperimentDB();
    // Recalculate Category Q metrics during fetch to stay in sync
    calculateCategoryQMetrics();
    res.json(db);
  } catch (err) {
    res.status(500).json({ error: "Failed to load experimentation state", details: String(err) });
  }
});

// GET unified governance audit report
router.get('/governance/report', (req, res) => {
  try {
    const report = compileUnifiedGovernanceReport();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: "Failed compiling governance report", details: String(err) });
  }
});

// POST to trigger governance watchdog safety audits
router.post('/governance/watchdog', (req, res) => {
  try {
    const summary = runGovernanceWatchdogCheck();
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: "Failed key governance watchdog check run", details: String(err) });
  }
});

// POST generate hypothesis
router.post('/hypothesis', (req, res) => {
  try {
    const { source } = req.body;
    const hyp = generateStrategicHypothesis(source);
    res.json({ success: true, hypothesis: hyp });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate hypothesis", details: String(err) });
  }
});

// POST design experiment
router.post('/design', (req, res) => {
  try {
    const { hypothesisId } = req.body;
    const exp = designExperimentFromHypothesis(hypothesisId);
    if (!exp) {
      return res.status(404).json({ error: "Hypothesis not found" });
    }
    res.json({ success: true, experiment: exp });
  } catch (err) {
    res.status(500).json({ error: "Failed to design experiment", details: String(err) });
  }
});

// POST start execution
router.post('/start', (req, res) => {
  try {
    const { experimentId } = req.body;
    const success = startExperimentExecution(experimentId);
    if (!success) {
      return res.status(400).json({ error: "Unable to start. Verify state is 'Proposed'" });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to start experiment", details: String(err) });
  }
});

// POST iteration tick
router.post('/tick', (req, res) => {
  try {
    const { experimentId } = req.body;
    const exp = iterateExperimentTick(experimentId);
    if (!exp) {
      return res.status(400).json({ error: "Unable to tick. Verify state is 'Running'" });
    }
    res.json({ success: true, experiment: exp });
  } catch (err) {
    res.status(500).json({ error: "Failed to tick experiment", details: String(err) });
  }
});

// POST execute kill switch
router.post('/kill', (req, res) => {
  try {
    const { experimentId, reason } = req.body;
    const success = executeImmediateKillSwitch(experimentId, reason || "Manual kill trigger from Executive Command.");
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: "Failed to kill experiment", details: String(err) });
  }
});

// POST promote successful experiments
router.post('/promote', (req, res) => {
  try {
    const { experimentId } = req.body;
    const report = promoteExperimentToMemory(experimentId);
    if (!report) {
      return res.status(404).json({ error: "Experiment not found for promotion" });
    }
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: "Failed to promote experiment", details: String(err) });
  }
});

// POST trigger watchdog check
router.post('/watchdog', (req, res) => {
  try {
    const summary = runExperimentWatchdogAudit();
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: "Failed running watchdog audit", details: String(err) });
  }
});

export default router;
