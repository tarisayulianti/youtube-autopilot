import { Router } from 'express';
import { generateExecutiveOperatingReport } from './executive-operating-orchestrator.js';
import { getDailyAgenda } from './daily-operations-engine.js';
import { getExecutiveCommands } from './executive-command-engine.js';
import { getDependencyTree } from './dependency-resolution-engine.js';
import { getDepartmentWorkloads } from './executive-workload-engine.js';
import { getCadenceRoutines } from './operational-cadence-engine.js';
import { getOperatingViolations } from './executive-operating-watchdog.js';

const router = Router();

// GET /api/self-optimization/executive-operating/report
router.get('/report', (req, res) => {
  try {
    const report = generateExecutiveOperatingReport();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate comprehensive EOS operating report', details: String(err) });
  }
});

// GET /api/self-optimization/executive-operating/today
router.get('/today', (req, res) => {
  try {
    const agenda = getDailyAgenda();
    res.json(agenda.today);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve today\'s priorities', details: String(err) });
  }
});

// GET /api/self-optimization/executive-operating/agenda
router.get('/agenda', (req, res) => {
  try {
    const agenda = getDailyAgenda();
    res.json(agenda);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve agenda overview', details: String(err) });
  }
});

// GET /api/self-optimization/executive-operating/commands
router.get('/commands', (req, res) => {
  try {
    const commands = getExecutiveCommands();
    res.json(commands);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve critical command queue', details: String(err) });
  }
});

// GET /api/self-optimization/executive-operating/dependencies
router.get('/dependencies', (req, res) => {
  try {
    const tree = getDependencyTree();
    res.json(tree);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve active dependency nodes', details: String(err) });
  }
});

// GET /api/self-optimization/executive-operating/workload
router.get('/workload', (req, res) => {
  try {
    const workloads = getDepartmentWorkloads();
    res.json(workloads);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve department workloads', details: String(err) });
  }
});

// GET /api/self-optimization/executive-operating/cadence
router.get('/cadence', (req, res) => {
  try {
    const cadence = getCadenceRoutines();
    res.json(cadence);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve operational review cadences', details: String(err) });
  }
});

// GET /api/self-optimization/executive-operating/watchdog
router.get('/watchdog', (req, res) => {
  try {
    const violations = getOperatingViolations();
    res.json(violations);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve operating watchdog violations', details: String(err) });
  }
});

export default router;
