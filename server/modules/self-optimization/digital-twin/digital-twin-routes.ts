import { Router } from 'express';
import { generateDigitalTwinReport } from './digital-twin-orchestrator.js';
import { getEnterpriseState } from './enterprise-state-engine.js';
import { compareScenarios } from './scenario-comparison-engine.js';
import { runSimulation, SimulationParameters } from './simulation-engine.js';
import { performImpactAnalysis } from './impact-analysis-engine.js';
import { runStressTests } from './stress-testing-engine.js';

const router = Router();

// Helper to extract simulation parameters from query
function parseParams(query: any): SimulationParameters {
  return {
    budgetAdjustmentPercent: Number(query.budgetAdjustmentPercent ?? 0),
    capacityAdjustmentFTE: Number(query.capacityAdjustmentFTE ?? 0),
    revenueShockPercent: Number(query.revenueShockPercent ?? 0),
    demandIncreasePercent: Number(query.demandIncreasePercent ?? 0),
    latencySpikeMS: Number(query.latencySpikeMS ?? 0),
    conversionRateAdjustmentPercent: Number(query.conversionRateAdjustmentPercent ?? 0)
  };
}

// GET /api/self-optimization/digital-twin/report
router.get('/report', (req, res) => {
  try {
    const report = generateDigitalTwinReport();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate digital twin report', details: String(err) });
  }
});

// GET /api/self-optimization/digital-twin/state
router.get('/state', (req, res) => {
  try {
    const state = getEnterpriseState();
    res.json(state);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve baseline digital twin state', details: String(err) });
  }
});

// GET /api/self-optimization/digital-twin/scenarios
router.get('/scenarios', (req, res) => {
  try {
    const scenarios = compareScenarios();
    res.json(scenarios);
  } catch (err) {
    res.status(500).json({ error: 'Failed to compare pre-configured digital twin scenarios', details: String(err) });
  }
});

// GET /api/self-optimization/digital-twin/simulations
router.get('/simulations', (req, res) => {
  try {
    const params = parseParams(req.query);
    const result = runSimulation(params);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to run dynamic digital twin simulation', details: String(err) });
  }
});

// GET /api/self-optimization/digital-twin/impact
router.get('/impact', (req, res) => {
  try {
    const params = parseParams(req.query);
    const forecast = performImpactAnalysis(params);
    res.json(forecast);
  } catch (err) {
    res.status(500).json({ error: 'Failed to execute impact forecasting analysis', details: String(err) });
  }
});

// GET /api/self-optimization/digital-twin/stress
router.get('/stress', (req, res) => {
  try {
    const stressTests = runStressTests();
    res.json(stressTests);
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile digital twin stress tests', details: String(err) });
  }
});

// GET /api/self-optimization/digital-twin/watchdog
router.get('/watchdog', (req, res) => {
  try {
    const params = parseParams(req.query);
    const result = runSimulation(params);
    const report = generateDigitalTwinReport(params);
    res.json(report.watchdogViolations);
  } catch (err) {
    res.status(500).json({ error: 'Failed to audit current simulation parameters via watchdog', details: String(err) });
  }
});

export default router;
