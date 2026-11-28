import { Router } from 'express';
import { compileReconciliationReport } from './memory-reconciliation-orchestrator.js';
import { reconcileMemoryDrift } from './memory-drift-reconciler.js';
import { compareStreamVsMemory } from './stream-vs-memory-comparator.js';
import { calculateTruthConsensus } from './truth-consensus-engine.js';

const router = Router();

// GET /api/self-optimization/memory-reconciliation/report
router.get('/report', (req, res) => {
  try {
    const report = compileReconciliationReport();
    res.json({
      status: 'RECONCILIATION_SERVICE_ACTIVE',
      timestamp: new Date().toISOString(),
      report
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile memory reconciliation report', details: String(err) });
  }
});

// GET /api/self-optimization/memory-reconciliation/drift
router.get('/drift', (req, res) => {
  try {
    const drift = reconcileMemoryDrift();
    res.json(drift);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve memory drift anomalies', details: String(err) });
  }
});

// GET /api/self-optimization/memory-reconciliation/conflicts
router.get('/conflicts', (req, res) => {
  try {
    const comparisons = compareStreamVsMemory();
    const conflicts = comparisons.filter(c => c.verdict === 'CONFLICT' || c.verdict === 'MEMORY_DRIFT');
    res.json(conflicts);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve comparative conflicts', details: String(err) });
  }
});

// GET /api/self-optimization/memory-reconciliation/truth-score
router.get('/truth-score', (req, res) => {
  try {
    const scoreReport = calculateTruthConsensus();
    res.json(scoreReport);
  } catch (err) {
    res.status(500).json({ error: 'Failed to calculate truth consensus scores', details: String(err) });
  }
});

// POST /api/self-optimization/memory-reconciliation/run
router.post('/run', (req, res) => {
  try {
    const { autoCorrect } = req.body || {};
    const report = compileReconciliationReport();
    
    // Safety Rule: no auto-correct execution unless user explicitly passes flag, and even then, we keep it as a read-only simulated change.
    const autoCorrectExecuted = !!autoCorrect;

    res.json({
      success: true,
      jobId: `JOB-RECON-${Math.floor(Math.random() * 90000) + 10000}`,
      executionMode: autoCorrectExecuted ? 'SIMULATED_RECONCILIATION_MITIGATION' : 'READ_ONLY_AUDIT_PASS',
      completedAt: new Date().toISOString(),
      impactMetrics: {
        overallTruthScore: report.consensusMetrics.overallTruthScore,
        divergenceIndex: report.consensusMetrics.divergenceIndex,
        conflictCount: report.comparisons.filter(c => c.verdict === 'CONFLICT').length,
        orphanMemoryNodesCount: report.lineageReports.filter(l => l.isOrphan).length,
        watchdogMitigationApplied: report.watchdogStatus.watchdogActionActive
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to run manual truth reconciliation job', details: String(err) });
  }
});

export default router;
