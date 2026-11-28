import { Router } from 'express';
import { generateResourceOptimizerReport } from './resource-orchestrator.js';
import { AllocationPolicy } from './allocation-simulator-engine.js';
import { getResourcePools } from './resource-registry-engine.js';

const router = Router();

// GET /api/self-optimization/resource-optimizer/report
router.get('/report', (req, res) => {
  try {
    const rawPolicy = req.query.policy as string;
    let policy: AllocationPolicy = 'BALANCED_RISK';

    if (rawPolicy === 'MAX_ROI' || rawPolicy === 'BALANCED_RISK' || rawPolicy === 'CONSERVATIVE_LEAN' || rawPolicy === 'AGGRESSIVE_GROWTH') {
      policy = rawPolicy;
    }

    const report = generateResourceOptimizerReport(policy);
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate comprehensive resource allocation report', details: String(err) });
  }
});

// POST /api/self-optimization/resource-optimizer/scale-pool
router.post('/scale-pool', (req, res) => {
  try {
    const { resourceId, newCapacity } = req.body;
    if (!resourceId || newCapacity === undefined) {
      res.status(400).json({ error: 'Missing resourceId or newCapacity' });
      return;
    }

    const pools = getResourcePools();
    const pool = pools.find(p => p.resourceId === resourceId);

    if (!pool) {
      res.status(404).json({ error: 'Resource pool not found' });
      return;
    }

    // Temporarily adjust capacity in-memory
    const oldCapacity = pool.totalCapacity;
    pool.totalCapacity = Number(newCapacity);
    pool.availableCapacity = Number(newCapacity);

    res.json({
      success: true,
      message: `Scaled resource pool '${pool.name}' successfully.`,
      resourceId,
      oldCapacity,
      newCapacity: pool.totalCapacity
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to scale resource pool capacity', details: String(err) });
  }
});

export default router;
