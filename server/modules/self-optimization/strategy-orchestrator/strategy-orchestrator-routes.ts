import { Router } from 'express';
import { compileStrategicOrchestrationReport } from './strategy-orchestrator.js';

const router = Router();

// GET /api/self-optimization/strategy-orchestrator/report
router.get('/report', (req, res) => {
  try {
    const report = compileStrategicOrchestrationReport();
    res.json(report);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to compile strategic optimization report',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/strategy-orchestrator/queue
router.get('/queue', (req, res) => {
  try {
    const report = compileStrategicOrchestrationReport();
    // Projects queue prioritized by overallPriorityScore descending
    const queue = report.aggregatedCandidates.map(candidate => {
      const priorityObj = report.priorities.find(p => p.candidateId === candidate.candidate.candidateId);
      const roiObj = report.roiMetrics.find(r => r.candidateId === candidate.candidate.candidateId);
      const readyObj = report.readinessReview.find(r => r.candidateId === candidate.candidate.candidateId);

      return {
        candidateId: candidate.candidate.candidateId,
        sourceModule: candidate.candidate.sourceModule,
        currentState: candidate.candidate.currentState,
        proposedState: candidate.candidate.proposedState,
        priority: priorityObj?.overallPriorityScore || 0,
        confidence: candidate.candidate.confidenceScore,
        expectedROI: roiObj?.expectedRoiPct || 0,
        riskAdjustedROI: roiObj?.riskAdjustedRoiPct || 0,
        paybackPeriod: roiObj?.paybackHorizon || 'N/A',
        readiness: readyObj?.overallReadiness || 'NEEDS_REVIEW'
      };
    }).sort((a, b) => b.priority - a.priority);

    res.json(queue);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to project ranked strategic queue',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/strategy-orchestrator/conflicts
router.get('/conflicts', (req, res) => {
  try {
    const report = compileStrategicOrchestrationReport();
    res.json(report.conflictsAudit);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to fetch conflict analysis registry',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/strategy-orchestrator/readiness
router.get('/readiness', (req, res) => {
  try {
    const report = compileStrategicOrchestrationReport();
    res.json(report.readinessReview);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to compile readiness matrices',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/strategy-orchestrator/certification
router.get('/certification', (req, res) => {
  try {
    const report = compileStrategicOrchestrationReport();
    res.json(report.categoryAA);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to evaluate Category AA safety certification scorecard',
      details: String(err)
    });
  }
});

export default router;
