import { Router } from 'express';
import { compileExecutiveRecommendationReport } from './executive-recommendation-engine.js';

const router = Router();

// GET /api/self-optimization/recommendations/report
router.get('/report', (req, res) => {
  try {
    const report = compileExecutiveRecommendationReport();
    res.json(report);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to compile synthesis executive recommendation report',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/recommendations/rankings
router.get('/rankings', (req, res) => {
  try {
    const report = compileExecutiveRecommendationReport();
    res.json(report.rankings);
  } catch (err) {
    res.status(550).json({
      error: 'Failed to query strategic recommendation rankings',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/recommendations/verdicts
router.get('/verdicts', (req, res) => {
  try {
    const report = compileExecutiveRecommendationReport();
    res.json(report.verdicts);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to query decision synthesis verdicts',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/recommendations/risks
router.get('/risks', (req, res) => {
  try {
    const report = compileExecutiveRecommendationReport();
    res.json(report.risks);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to isolate compliance risk briefs',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/recommendations/certification
router.get('/certification', (req, res) => {
  try {
    const report = compileExecutiveRecommendationReport();
    res.json(report.categoryAC);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to compute Category AC strategic compliance certification metrics',
      details: String(err)
    });
  }
});

export default router;
