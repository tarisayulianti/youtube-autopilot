import { Router } from 'express';
import { buildCompleteSimulationReport } from './simulation-orchestrator.js';
import { compileExecutionTrace } from './execution-trace-generator.js';
import { calculatePerformanceScores } from './performance-score-engine.js';
import { detectPipelineBottlenecks } from './bottleneck-detector.js';

const router = Router();

// GET /api/self-optimization/execution-simulator/report
router.get('/report', (req, res) => {
  try {
    const report = buildCompleteSimulationReport();
    res.json({
      status: 'SIMULATOR_PIPELINE_ACTIVE',
      timestamp: new Date().toISOString(),
      report
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile execution simulation report', details: String(err) });
  }
});

// GET /api/self-optimization/execution-simulator/run
router.get('/run', (req, res) => {
  try {
    const report = buildCompleteSimulationReport();
    res.json({
      status: 'EXECUTION_SIMULATION_SUCCESS',
      runTimestamp: new Date().toISOString(),
      stepsRunCount: report.steps.length,
      successPercent: 100
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to trigger simulated run', details: String(err) });
  }
});

// GET /api/self-optimization/execution-simulator/trace
router.get('/trace', (req, res) => {
  try {
    const trace = compileExecutionTrace();
    res.json(trace);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve simulation trace map', details: String(err) });
  }
});

// GET /api/self-optimization/execution-simulator/performance
router.get('/performance', (req, res) => {
  try {
    const performance = calculatePerformanceScores();
    res.json(performance);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve pipeline performance metrics', details: String(err) });
  }
});

// GET /api/self-optimization/execution-simulator/bottlenecks
router.get('/bottlenecks', (req, res) => {
  try {
    const bottlenecks = detectPipelineBottlenecks();
    res.json(bottlenecks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to analyze bottlenecks', details: String(err) });
  }
});

export default router;
