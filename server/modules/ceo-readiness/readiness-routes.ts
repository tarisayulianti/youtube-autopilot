import { Router } from 'express';
import { executeCeoReadinessAudit } from './decision-readiness-engine.js';
import { getReadinessDB } from './readiness-db.js';

const router = Router();

// GET /api/ceo-readiness/report
router.get('/report', async (req, res) => {
  try {
    const report = executeCeoReadinessAudit(false); // default to cached fast lookup
    res.json(report);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed retrieving readiness report" });
  }
});

// GET /api/ceo-readiness/history
router.get('/history', async (req, res) => {
  try {
    const db = getReadinessDB();
    res.json(db.ceo_readiness_history || []);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed retrieving history logs" });
  }
});

// GET /api/ceo-readiness/recommendations
router.get('/recommendations', async (req, res) => {
  try {
    const db = getReadinessDB();
    res.json(db.ceo_readiness_recommendations || []);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed retrieving recommendations" });
  }
});

// GET /api/ceo-readiness/failures
router.get('/failures', async (req, res) => {
  try {
    const db = getReadinessDB();
    res.json(db.ceo_readiness_failures || []);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed retrieving failures logs" });
  }
});

// POST /api/ceo-readiness/run-audit
router.post('/run-audit', async (req, res) => {
  try {
    const report = executeCeoReadinessAudit(true); // force fresh execution
    res.json(report);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Execution of system audit aborted" });
  }
});

export default router;
