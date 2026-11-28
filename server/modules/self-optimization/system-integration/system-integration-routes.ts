import { Router } from 'express';
import { compileSystemIntegrationReport } from './system-integration-orchestrator.js';
import { buildModuleDependencyGraph } from './module-graph-builder.js';
import { computeSystemHealthIndex } from './system-health-index-engine.js';
import { evaluateIntegrationConsistency } from './integration-consistency-engine.js';
import { runWatchdogAnomalyScan } from './integration-watchdog.js';

const router = Router();

// GET /api/self-optimization/system-integration/report
router.get('/report', (req, res) => {
  try {
    const report = compileSystemIntegrationReport();
    res.json({
      status: 'SYSTEM_INTEGRATION_ONLINE',
      timestamp: new Date().toISOString(),
      report
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile system integration report', details: String(err) });
  }
});

// GET /api/self-optimization/system-integration/graph
router.get('/graph', (req, res) => {
  try {
    const graph = buildModuleDependencyGraph();
    res.json(graph);
  } catch (err) {
    res.status(500).json({ error: 'Failed to construct system dependency graph', details: String(err) });
  }
});

// GET /api/self-optimization/system-integration/health
router.get('/health', (req, res) => {
  try {
    const health = computeSystemHealthIndex();
    res.json(health);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve system health index', details: String(err) });
  }
});

// GET /api/self-optimization/system-integration/consistency
router.get('/consistency', (req, res) => {
  try {
    const consistency = evaluateIntegrationConsistency();
    res.json(consistency);
  } catch (err) {
    res.status(500).json({ error: 'Failed to evaluate contract consistency', details: String(err) });
  }
});

// GET /api/self-optimization/system-integration/watchdog
router.get('/watchdog', (req, res) => {
  try {
    const watchdog = runWatchdogAnomalyScan();
    res.json(watchdog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to execute watchdog scan', details: String(err) });
  }
});

export default router;
