import { Router } from 'express';
import { generateCategoryTReport } from './revenue-certification-engine.js';
import { auditEconomicEndToEndLoop } from './economic-feedback-validator.js';
import { calculateRevenueInfluence } from './revenue-influence-audit.js';
import { runEconomicWatchdogV4Scans } from './economic-watchdog.js';
import { detectEconomicLoopAnomalies } from './economic-loop-detector.js';

const router = Router();

// GET /api/revenue/economic-feedback/report
router.get('/report', (req, res) => {
  try {
    const certification = generateCategoryTReport();
    const loops = auditEconomicEndToEndLoop();
    const influence = calculateRevenueInfluence();
    const watchdog = runEconomicWatchdogV4Scans();
    const anomalies = detectEconomicLoopAnomalies();

    res.json({
      timestamp: new Date().toISOString(),
      certification,
      loops,
      influence,
      watchdog,
      anomalies
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed retrieving composite feedback report', details: String(err) });
  }
});

// GET /api/revenue/economic-feedback/certification
router.get('/certification', (req, res) => {
  try {
    const certification = generateCategoryTReport();
    res.json(certification);
  } catch (err) {
    res.status(500).json({ error: 'Failed retrieving Category T certification status', details: String(err) });
  }
});

// GET /api/revenue/economic-feedback/loops
router.get('/loops', (req, res) => {
  try {
    const loops = auditEconomicEndToEndLoop();
    const anomalies = detectEconomicLoopAnomalies();
    res.json({ loops, anomalies });
  } catch (err) {
    res.status(500).json({ error: 'Failed getting loop graphs', details: String(err) });
  }
});

// GET /api/revenue/economic-feedback/influence
router.get('/influence', (req, res) => {
  try {
    const influence = calculateRevenueInfluence();
    res.json(influence);
  } catch (err) {
    res.status(500).json({ error: 'Failed retrieving influence parameters', details: String(err) });
  }
});

// GET /api/revenue/economic-feedback/watchdog
router.get('/watchdog', (req, res) => {
  try {
    const watchdog = runEconomicWatchdogV4Scans();
    res.json(watchdog);
  } catch (err) {
    res.status(500).json({ error: 'Failed getting economic watchdog status', details: String(err) });
  }
});

// POST /api/revenue/economic-feedback/run
router.post('/run', (req, res) => {
  try {
    const certification = generateCategoryTReport();
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      triggeredByAudit: true,
      activeVerdict: certification.status,
      score: certification.compositeScore
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed triggering audit run', details: String(err) });
  }
});

export default router;
