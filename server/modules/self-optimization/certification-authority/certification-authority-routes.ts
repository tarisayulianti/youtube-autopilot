import { Router } from 'express';
import { compileGlobalCertificationReport } from './certification-authority-orchestrator.js';
import { evaluateGlobalCertifications } from './global-certification-engine.js';
import { evaluateReadinessAuthority } from './readiness-authority-engine.js';
import { runCertificationWatchdog } from './certification-watchdog.js';

const router = Router();

// GET /api/self-optimization/certification-authority/report
router.get('/report', (req, res) => {
  try {
    const report = compileGlobalCertificationReport();
    res.json({
      status: 'CERTIFICATION_AUTHORITY_ACTIVE',
      timestamp: new Date().toISOString(),
      report
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile global certification report', details: String(err) });
  }
});

// GET /api/self-optimization/certification-authority/readiness
router.get('/readiness', (req, res) => {
  try {
    const report = compileGlobalCertificationReport();
    res.json({
      status: 'READINESS_EVALUATION_ACTIVE',
      verdict: report.readiness.verdict,
      overallScore: report.readiness.overallScore,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch global readiness status', details: String(err) });
  }
});

// GET /api/self-optimization/certification-authority/certifications
router.get('/certifications', (req, res) => {
  try {
    const certifications = evaluateGlobalCertifications();
    res.json(certifications);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve sub-category certifications', details: String(err) });
  }
});

// GET /api/self-optimization/certification-authority/watchdog
router.get('/watchdog', (req, res) => {
  try {
    const certifications = evaluateGlobalCertifications();
    const alerts = runCertificationWatchdog(certifications);
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: 'Failed to invoke certification watchdog checks', details: String(err) });
  }
});

// GET /api/self-optimization/certification-authority/category-ah
router.get('/category-ah', (req, res) => {
  try {
    const report = compileGlobalCertificationReport();
    res.json({
      category: 'Category AH',
      scorecard: report.readiness.scorecard,
      certificationDate: report.readiness.certificationDate
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch Category AH scorecard', details: String(err) });
  }
});

export default router;
