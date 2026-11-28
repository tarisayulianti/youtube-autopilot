import { Router } from 'express';
import { compileM23OutcomeValidationReport } from './outcome-validation-orchestrator.js';
import { compileOutcomeValidationReport as compileM5Report } from './outcome-validation-engine.js';
import { getKPIComparisons } from './prediction-vs-outcome-engine.js';
import { calculateForecastErrors } from './forecast-error-engine.js';
import { evaluateRecommendationEffectiveness } from './recommendation-effectiveness-engine.js';
import { validateROIPerformance } from './roi-validation-engine.js';
import { measureConfidenceCalibration } from './confidence-calibration-engine.js';
import { runOutcomeValidationWatchdog } from './outcome-validation-watchdog.js';

const router = Router();

// GET /api/self-optimization/outcome-validation/report
router.get('/report', (req, res) => {
  try {
    const report = compileM23OutcomeValidationReport();
    const m5Report = compileM5Report();
    res.json({
      status: 'OUTCOME_VALIDATION_ACTIVE',
      timestamp: new Date().toISOString(),
      report,   // Phase M.23 Core
      m5Report  // Phase M.5 Compatibility
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile outcome validation report', details: String(err) });
  }
});

// GET /api/self-optimization/outcome-validation/outcomes
router.get('/outcomes', (req, res) => {
  try {
    const outcomes = getKPIComparisons();
    res.json(outcomes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve prediction vs outcome comparisons', details: String(err) });
  }
});

// GET /api/self-optimization/outcome-validation/forecast-errors
router.get('/forecast-errors', (req, res) => {
  try {
    const errors = calculateForecastErrors();
    res.json(errors);
  } catch (err) {
    res.status(500).json({ error: 'Failed to calculate forecast errors', details: String(err) });
  }
});

// GET /api/self-optimization/outcome-validation/recommendations
router.get('/recommendations', (req, res) => {
  try {
    const recommendations = evaluateRecommendationEffectiveness();
    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ error: 'Failed to evaluate recommendations', details: String(err) });
  }
});

// GET /api/self-optimization/outcome-validation/roi
router.get('/roi', (req, res) => {
  try {
    const roi = validateROIPerformance();
    res.json(roi);
  } catch (err) {
    res.status(500).json({ error: 'Failed to validate ROI performance', details: String(err) });
  }
});

// GET /api/self-optimization/outcome-validation/confidence
router.get('/confidence', (req, res) => {
  try {
    const confidence = measureConfidenceCalibration();
    res.json(confidence);
  } catch (err) {
    res.status(500).json({ error: 'Failed to measure confidence calibration', details: String(err) });
  }
});

// GET /api/self-optimization/outcome-validation/watchdog
router.get('/watchdog', (req, res) => {
  try {
    const watchdog = runOutcomeValidationWatchdog();
    res.json(watchdog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to run outcome validation watchdog', details: String(err) });
  }
});

export default router;
