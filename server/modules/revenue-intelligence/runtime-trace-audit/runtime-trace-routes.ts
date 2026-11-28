import { Router } from 'express';
import { generateRuntimeTraceAudit } from './runtime-trace-ledger.js';

const router = Router();

// GET /api/revenue/runtime-trace/report
router.get('/report', (req, res) => {
  try {
    const report = generateRuntimeTraceAudit();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: 'Failed gathering runtime trace audit log', details: String(err) });
  }
});

// GET /api/revenue/runtime-trace/ledgers
router.get('/ledgers', (req, res) => {
  try {
    const report = generateRuntimeTraceAudit();
    res.json({
      mutations: report.allocationMutations,
      consequences: report.executionConsequences,
      feedbacks: report.realityFeedbacks,
      receipts: report.memoryReceipts
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed gathering ledgers information', details: String(err) });
  }
});

export default router;
