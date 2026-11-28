import { Router } from 'express';
import { compileExecutiveKPIReport } from './executive-kpi-orchestrator.js';

const router = Router();

// GET /api/self-optimization/executive-kpi/report
router.get('/report', (req, res) => {
  try {
    const report = compileExecutiveKPIReport();
    res.json({ success: true, data: report });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-optimization/executive-kpi/overview
router.get('/overview', (req, res) => {
  try {
    const report = compileExecutiveKPIReport();
    res.json({
      success: true,
      data: {
        timestamp: report.timestamp,
        overallScore: report.overallScore,
        summaries: report.summaries,
        certification: report.certification
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-optimization/executive-kpi/scorecards
router.get('/scorecards', (req, res) => {
  try {
    const report = compileExecutiveKPIReport();
    res.json({ success: true, data: report.scorecards });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-optimization/executive-kpi/trends
router.get('/trends', (req, res) => {
  try {
    const report = compileExecutiveKPIReport();
    res.json({ success: true, data: report.trends });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-optimization/executive-kpi/alerts
router.get('/alerts', (req, res) => {
  try {
    const report = compileExecutiveKPIReport();
    res.json({ success: true, data: report.alerts });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-optimization/executive-kpi/watchdog
router.get('/watchdog', (req, res) => {
  try {
    const report = compileExecutiveKPIReport();
    res.json({ success: true, data: report.watchdog });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
