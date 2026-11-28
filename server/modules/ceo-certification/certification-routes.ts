import { Router } from 'express';
import { getCertificationDB } from './certification-db.js';
import { runCertificationAudit } from './certification-engine.js';
import { analyzePerformanceRegression, getCertificationHistory } from './certification-history.js';
import { CertificationWatchdog } from './certification-watchdog.js';

const router = Router();

// GET /api/certification/report
router.get('/report', async (req, res) => {
  try {
    const db = getCertificationDB();
    
    // Trigger watchdog validation proactively to guarantee pristine state initialization
    CertificationWatchdog.triggerWatchdogAudit();

    let latest = db.ceo_certifications[0];
    if (!latest) {
      latest = runCertificationAudit('manual_audit');
    }

    const regressionAnalysis = analyzePerformanceRegression();

    res.json({
      report: latest,
      regression: regressionAnalysis,
      lastWatchdogRun: db.lastWatchdogRun
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed gathering certification reports." });
  }
});

// GET /api/certification/history
router.get('/history', async (req, res) => {
  try {
    const logs = getCertificationHistory();
    res.json(logs);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed acquiring historical logs." });
  }
});

// GET /api/certification/failures
router.get('/failures', async (req, res) => {
  try {
    const db = getCertificationDB();
    res.json(db.ceo_certification_failures || []);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed acquiring failures lists." });
  }
});

// GET /api/certification/score
router.get('/score', async (req, res) => {
  try {
    const db = getCertificationDB();
    const scores = db.ceo_certification_scores || [];
    const latest = db.ceo_certifications[0];
    
    res.json({
      latestScore: latest ? latest.overallScore : 0,
      level: latest ? latest.certificationLevel : "LEVEL 0",
      status: latest ? latest.status : "failed",
      scoresHistory: scores
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed retrieving score indexes." });
  }
});

// POST /api/certification/run
router.post('/run', async (req, res) => {
  try {
    const report = runCertificationAudit('manual_audit');
    const regressionAnalysis = analyzePerformanceRegression();
    
    res.json({
      success: true,
      report,
      regression: regressionAnalysis
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Audit run halted prematurely." });
  }
});

export default router;
