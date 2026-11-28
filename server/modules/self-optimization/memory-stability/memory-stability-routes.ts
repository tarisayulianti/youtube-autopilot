import { Router } from 'express';
import { compileMemoryStabilityReport } from './memory-stability-orchestrator.js';
import { getMemoryLockRegistry } from './memory-lock-registry.js';
import { calculateDriftImmunity } from './drift-immunity-engine.js';
import { canonizeValidatedMemories } from './memory-canonization-engine.js';

const router = Router();

// GET /api/self-optimization/memory-stability/report
router.get('/report', (req, res) => {
  try {
    const report = compileMemoryStabilityReport();
    res.json({
      status: 'MEMORY_STABILIZATION_SERVICE_ACTIVE',
      timestamp: new Date().toISOString(),
      report
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile memory stability report', details: String(err) });
  }
});

// GET /api/self-optimization/memory-stability/locks
router.get('/locks', (req, res) => {
  try {
    const locks = getMemoryLockRegistry();
    res.json(locks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve active memory lock registry', details: String(err) });
  }
});

// GET /api/self-optimization/memory-stability/drift
router.get('/drift', (req, res) => {
  try {
    const immunity = calculateDriftImmunity();
    res.json(immunity);
  } catch (err) {
    res.status(500).json({ error: 'Failed to calculate drift immunity parameters', details: String(err) });
  }
});

// GET /api/self-optimization/memory-stability/canonization
router.get('/canonization', (req, res) => {
  try {
    const canonicals = canonizeValidatedMemories();
    res.json(canonicals);
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile canonical promotion list', details: String(err) });
  }
});

// GET /api/self-optimization/memory-stability/certification
router.get('/certification', (req, res) => {
  try {
    const report = compileMemoryStabilityReport();
    res.json(report.certificationStatus);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve Category AE certificate status', details: String(err) });
  }
});

export default router;
