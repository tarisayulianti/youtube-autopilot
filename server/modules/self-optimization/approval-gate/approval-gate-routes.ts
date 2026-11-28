import { Router } from 'express';
import { compileApprovalGateReport } from './executive-approval-gate.js';

const router = Router();

// GET /api/self-optimization/approval-gate/report
router.get('/report', (req, res) => {
  try {
    const report = compileApprovalGateReport();
    res.json(report);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to compile self-optimization approval gate reports',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/approval-gate/authorizations
router.get('/authorizations', (req, res) => {
  try {
    const report = compileApprovalGateReport();
    res.json(report.ledger);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to access active authorizations indices',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/approval-gate/signatures
router.get('/signatures', (req, res) => {
  try {
    const report = compileApprovalGateReport();
    res.json(report.signatures);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to query governance signatures records',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/approval-gate/watchdog
router.get('/watchdog', (req, res) => {
  try {
    const report = compileApprovalGateReport();
    res.json(report.watchdog);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to audit gate watchdog incident report',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/approval-gate/certification
router.get('/certification', (req, res) => {
  try {
    const report = compileApprovalGateReport();
    res.json(report.categoryAD);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to isolate Category AD strategic authorization compliance standards',
      details: String(err)
    });
  }
});

export default router;
