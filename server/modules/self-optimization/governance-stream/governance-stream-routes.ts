import { Router } from 'express';
import { compileGovernanceStreamReport } from './governance-stream.js';
import { detectRealtimeDrift } from './drift-realtime-detector.js';
import { summarizeGovernanceStream } from './executive-awareness-engine.js';

const router = Router();

// GET /api/self-optimization/governance-stream/live
router.get('/live', (req, res) => {
  try {
    const report = compileGovernanceStreamReport();
    res.json({
      status: 'STREAM_CONNECTED',
      frequencyMs: 5000,
      timestamp: new Date().toISOString(),
      report
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to stream live metrics', details: String(err) });
  }
});

// GET /api/self-optimization/governance-stream/snapshot
router.get('/snapshot', (req, res) => {
  try {
    const report = compileGovernanceStreamReport();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile snapshot', details: String(err) });
  }
});

// GET /api/self-optimization/governance-stream/drift
router.get('/drift', (req, res) => {
  try {
    const indicators = detectRealtimeDrift();
    res.json(indicators);
  } catch (err) {
    res.status(500).json({ error: 'Failed to analyze real-time drift', details: String(err) });
  }
});

// GET /api/self-optimization/governance-stream/alerts
router.get('/alerts', (req, res) => {
  try {
    const report = compileGovernanceStreamReport();
    const alerts = report.driftIndicators.filter(d => d.protectiveActionNeeded).map(d => ({
      metricId: d.metricId,
      metricLabel: d.metricLabel,
      severity: d.driftVerdict,
      variancePct: d.variancePct,
      recommendsRollback: d.metricId === 'VOLATILITY_THRESHOLD'
    }));
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: 'Failed to collect alerts', details: String(err) });
  }
});

// GET /api/self-optimization/governance-stream/executive-summary
router.get('/executive-summary', (req, res) => {
  try {
    const summary = summarizeGovernanceStream();
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: 'Failed to summarize stream', details: String(err) });
  }
});

// POST /api/self-optimization/governance-stream/subscription
router.post('/subscription', (req, res) => {
  try {
    const { action } = req.body || {};
    res.json({
      success: true,
      subscriptionId: `SUB-GOV-${Math.floor(Math.random() * 90000) + 10000}`,
      status: action === 'unsubscribe' ? 'INACTIVE' : 'ACTIVE',
      lastPulse: new Date().toISOString()
    });
  } catch (err) {
    res.status(550).json({ error: 'Failed to configure stream subscription', details: String(err) });
  }
});

export default router;
