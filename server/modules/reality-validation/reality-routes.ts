import { Router } from 'express';
import { getRealityDB } from './reality-db.js';
import { runRealityValidationAudit } from './reality-engine.js';
import { RealityWatchdog } from './reality-watchdog.js';
import { registerPrediction } from './prediction-tracker.js';

const router = Router();

// GET /api/reality/report
router.get('/report', async (req, res) => {
  try {
    const db = getRealityDB();
    
    // Proactively trigger watchdog audit (tidak lagi men-seed data).
    RealityWatchdog.runWatchdogAudit();

    let latest = db.reality_audits[0];
    if (!latest) {
      latest = runRealityValidationAudit();
    }

    res.json({
      success: true,
      report: latest,
      lastWatchdogRun: db.lastWatchdogRun
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed reading reality report records." });
  }
});

// GET /api/reality/drift
router.get('/drift', async (req, res) => {
  try {
    const db = getRealityDB();
    res.json(db.drift_events || []);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed retrieving drift telemetry indexes." });
  }
});

// GET /api/reality/validations
router.get('/validations', async (req, res) => {
  try {
    const db = getRealityDB();
    res.json(db.prediction_validations || []);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed retrieving prediction validation checklists." });
  }
});

// GET /api/reality/accuracy
router.get('/accuracy', async (req, res) => {
  try {
    const db = getRealityDB();
    const latest = db.reality_audits[0];
    res.json({
      // null = belum ada audit/validasi nyata (bukan 0 karangan).
      accuracyScore: latest ? latest.realityAccuracyScore : null,
      confidenceScore: latest ? latest.realityConfidenceScore : null,
      reliabilityScore: latest ? latest.realityReliabilityScore : null,
      overallIndex: latest ? latest.overallRealityIndex : null,
      validationsCount: db.prediction_validations.length
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed acquiring validation accuracy meters." });
  }
});

// GET /api/reality/calibrations
router.get('/calibrations', async (req, res) => {
  try {
    const db = getRealityDB();
    res.json(db.calibration_history || []);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed retrieving auto recalibration logs." });
  }
});

// POST /api/reality/run
router.post('/run', async (req, res) => {
  try {
    const auditReport = runRealityValidationAudit();
    res.json({
      success: true,
      report: auditReport
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Reality verification pass halted prematurely." });
  }
});

// POST /api/reality/mock-prediction
router.post('/mock-prediction', async (req, res) => {
  try {
    const { source, ctr, retention, watchTime, subs, views, confidence } = req.body || {};
    const pred = registerPrediction(
      source || 'Learning Brain',
      Number(ctr || 6.5),
      Number(retention || 50),
      Number(watchTime || 100),
      Number(subs || 10),
      Number(views || 1000),
      Number(confidence || 85)
    );
    res.json({ success: true, prediction: pred });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed submitting manual test prediction." });
  }
});

export default router;
