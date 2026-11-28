import { Router } from 'express';
import { compileSafetyRegulatorReport } from './safety-regulator-orchestrator.js';
import { evaluateRecursionRisk } from './recursion-risk-detector.js';
import { evaluateOptimizationIntensity } from './optimization-intensity-throttler.js';
import { evaluateSystemStabilityBoundaries } from './system-stability-boundary-engine.js';
import { runSafetyWatchdogCheck } from './safety-watchdog.js';

const router = Router();

// GET /api/self-optimization/safety-regulator/report
router.get('/report', (req, res) => {
  try {
    const report = compileSafetyRegulatorReport();
    res.json({
      status: 'SAFETY_REGULATOR_ACTIVE',
      timestamp: new Date().toISOString(),
      report
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile safety regulator report', details: String(err) });
  }
});

// GET /api/self-optimization/safety-regulator/risk
router.get('/risk', (req, res) => {
  try {
    const risk = evaluateRecursionRisk();
    res.json(risk);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve recursion risk details', details: String(err) });
  }
});

// GET /api/self-optimization/safety-regulator/throttle
router.get('/throttle', (req, res) => {
  try {
    const throttle = evaluateOptimizationIntensity();
    res.json(throttle);
  } catch (err) {
    res.status(500).json({ error: 'Failed to evaluate optimization intensity throttle', details: String(err) });
  }
});

// GET /api/self-optimization/safety-regulator/boundary
router.get('/boundary', (req, res) => {
  try {
    const boundary = evaluateSystemStabilityBoundaries();
    res.json(boundary);
  } catch (err) {
    res.status(500).json({ error: 'Failed to evaluate system boundary violations', details: String(err) });
  }
});

// GET /api/self-optimization/safety-regulator/watchdog
router.get('/watchdog', (req, res) => {
  try {
    const watchdog = runSafetyWatchdogCheck();
    res.json(watchdog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve safety watchdog log', details: String(err) });
  }
});

export default router;
