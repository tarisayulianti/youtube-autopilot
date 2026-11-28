import { Router } from 'express';
import { getRevenueDB } from './revenue-db.js';
import { calculateIngestedMetrics } from './revenue-ingestion-engine.js';
import { evaluateRpmYields } from './rpm-engine.js';
import { evaluateAffiliatePerformance } from './affiliate-engine.js';
import { evaluateSponsorshipPerformance } from './sponsorship-engine.js';
import { compileForecastEngine } from './revenue-forecast-engine.js';
import { calculateRoiMetrics } from './roi-engine.js';
import { compileRevenueRisks } from './revenue-risk-engine.js';
import { evaluateCategoryRCertification } from './revenue-score.js';
import { runRevenueWatchdogScan } from './revenue-watchdog.js';
import { performAttributionAudit } from './revenue-attribution-engine.js';
import { generateRevenueOptimizations } from './revenue-optimization-engine.js';
import { performMasterGovernanceReconciliation } from './master-reconciliation/master-governance-reconciliation.js';

const router = Router();

// GET /api/revenue/report containing unified intelligence status
router.get('/report', (req, res) => {
  try {
    const db = getRevenueDB();
    const metrics = calculateIngestedMetrics();
    const certifications = evaluateCategoryRCertification();
    const activeWatchdogEvents = runRevenueWatchdogScan();
    const attribution = performAttributionAudit();
    const optimizations = generateRevenueOptimizations();

    res.json({
      timestamp: new Date().toISOString(),
      metrics,
      certifications,
      activeWatchdogEvents,
      attribution,
      optimizations
    });
  } catch (err) {
    res.status(500).json({ error: "Failed compiling revenue intelligence status report", details: String(err) });
  }
});

// GET /api/revenue/sources
router.get('/sources', (req, res) => {
  try {
    const db = getRevenueDB();
    res.json(db.sources);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch sources", details: String(err) });
  }
});

// GET /api/revenue/rpm
router.get('/rpm', (req, res) => {
  try {
    const summary = evaluateRpmYields();
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch RPM values", details: String(err) });
  }
});

// GET /api/revenue/affiliate
router.get('/affiliate', (req, res) => {
  try {
    const summary = evaluateAffiliatePerformance();
    res.json({
      metrics: summary,
      affiliates: getRevenueDB().affiliates
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch affiliate performance", details: String(err) });
  }
});

// GET /api/revenue/sponsorship
router.get('/sponsorship', (req, res) => {
  try {
    const summary = evaluateSponsorshipPerformance();
    res.json({
         metrics: summary,
         sponsorships: getRevenueDB().sponsorships
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch sponsorship performance", details: String(err) });
  }
});

// GET /api/revenue/forecast
router.get('/forecast', (req, res) => {
  try {
    const summary = compileForecastEngine();
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch forecast modeling", details: String(err) });
  }
});

// GET /api/revenue/roi
router.get('/roi', (req, res) => {
  try {
    const summary = calculateRoiMetrics();
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch ROI metrics", details: String(err) });
  }
});

// GET /api/revenue/risks
router.get('/risks', (req, res) => {
  try {
    const summary = compileRevenueRisks();
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch revenue risks", details: String(err) });
  }
});

// GET /api/revenue/scores
router.get('/scores', (req, res) => {
  try {
    const score = evaluateCategoryRCertification();
    res.json(score);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch score matrix", details: String(err) });
  }
});

// GET /api/revenue/reconciliation
router.get('/reconciliation', (req, res) => {
  try {
    const summary = performMasterGovernanceReconciliation();
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch master governance reconciliation audit", details: String(err) });
  }
});

// POST /api/revenue/run
router.post('/run', (req, res) => {
  try {
    const db = getRevenueDB();
    // Flush/re-run scans dynamically
    const watchdogLog = runRevenueWatchdogScan();
    const metrics = calculateIngestedMetrics();
    const certifications = evaluateCategoryRCertification();
    
    res.json({
      message: "Revenue intelligence simulation models triggered successfully",
      watchdogLog,
      metrics,
      certifications
    });
  } catch (err) {
    res.status(500).json({ error: "Failed executing revenue run cycles", details: String(err) });
  }
});

// Additional helpful route: POST to toggle mitigation status on a custom risk
router.post('/mitigate-risk', (req, res) => {
  try {
    const { id, isMitigated } = req.body;
    const db = getRevenueDB();
    const risk = db.risks.find(r => r.id === id);
    if (!risk) {
      res.status(404).json({ error: "Risk index not found" });
      return;
    }
    risk.isMitigated = isMitigated;
    res.json({ message: "Risk stance updated successfully", risk });
  } catch (err) {
    res.status(500).json({ error: "Failed setting risk stance", details: String(err) });
  }
});

export default router;
