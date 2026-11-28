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

    // HONESTY (Worker 7): JANGAN auto-generate audit karangan bila
    // koleksi kosong — audit hanya dibuat lewat POST /run yang eksplisit.
    // Koleksi yang dikosongkan tidak boleh terisi lagi sendiri.
    const latest = db.ceo_certifications[0];
    if (!latest) {
      return res.status(503).json({
        success: false,
        error: "Belum ada data sertifikasi. Jalankan audit sertifikasi secara eksplisit terlebih dahulu.",
        report: null,
        regression: analyzePerformanceRegression(),
        lastWatchdogRun: db.lastWatchdogRun
      });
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

    // HONESTY (Worker 8): konsisten dengan GET /report — saat tidak ada
    // sertifikasi tersimpan, kembalikan 503 + "Belum ada data", bukan
    // latestScore 0 / "LEVEL 0" / "failed" (dulu).
    if (!latest) {
      return res.status(503).json({
        success: false,
        error: "Belum ada data sertifikasi. Jalankan audit sertifikasi secara eksplisit terlebih dahulu.",
        latestScore: null,
        level: null,
        status: null,
        scoresHistory: scores
      });
    }

    res.json({
      latestScore: latest.overallScore,
      level: latest.certificationLevel,
      status: latest.status,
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
