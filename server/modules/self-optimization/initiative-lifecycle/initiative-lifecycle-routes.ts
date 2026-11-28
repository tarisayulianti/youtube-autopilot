import { Router } from 'express';
import { compileInitiativeLifecycleReport } from './initiative-lifecycle-orchestrator.js';
import { getLifecycleInitiativePool, LifecycleInitiative } from './initiative-registry-engine.js';
import { getTransitions, addSimulatedTransition, clearSimulatedTransitions, computeLifecycleHistory } from './lifecycle-state-engine.js';
import { analyzeTransitions } from './transition-analysis-engine.js';
import { evaluateInitiativeHealth } from './initiative-health-engine.js';
import { detectBottlenecks } from './bottleneck-detection-engine.js';
import { auditLifecycleSafety } from './lifecycle-watchdog.js';

const router = Router();

// In-memory overrides for live interactive Kanban state changes and simulations
let overriddenStages: { [key: string]: any } = {};

// GET /report
router.get('/report', (req, res) => {
  try {
    const report = compileInitiativeLifecycleReport();

    // Apply simulation overrides if any
    report.initiatives = report.initiatives.map(item => {
      if (overriddenStages[item.initiativeId]) {
        return { ...item, currentStage: overriddenStages[item.initiativeId] };
      }
      return item;
    });

    // Re-run downstream calculations with simulated overrides
    const histories = report.initiatives.map(init =>
      computeLifecycleHistory(init.initiativeId, init.currentStage)
    );

    const transitionAnalysis = analyzeTransitions(
      report.initiatives.map(i => ({ id: i.initiativeId, stage: i.currentStage })),
      report.transitions
    );

    const health = evaluateInitiativeHealth(report.initiatives, histories);
    const bottlenecks = detectBottlenecks(report.initiatives, histories);
    const watchdog = auditLifecycleSafety(report.initiatives, histories);

    // Re-run Category AO calculations
    const uniqueStages = new Set(report.initiatives.map(i => i.currentStage));
    const lifecycleCoverage = Math.round((uniqueStages.size / 10) * 100);
    const transitionIntegrity = watchdog.watchdogScore;
    const lifecycleHealth = health.averageHealthScore;
    const bottleneckDetection = Math.round((1 - bottlenecks.criticalPathCongestionRatio) * 100);
    const compliantCount = report.initiatives.filter(i => i.governanceCompliance).length;
    const governanceCompliance = Math.round((compliantCount / report.initiatives.length) * 100);

    const sum = lifecycleCoverage + transitionIntegrity + lifecycleHealth + bottleneckDetection + governanceCompliance;
    const compositeAOScore = Math.round(sum / 5);
    const verdict = compositeAOScore >= 90 ? 'APPROVED' : 'PROVISIONALLY_APPROVED';

    res.json({
      ...report,
      histories,
      transitionAnalysis,
      health,
      bottlenecks,
      watchdog,
      overallScore: compositeAOScore,
      certification: {
        scorecard: {
          lifecycleCoverage,
          transitionIntegrity,
          lifecycleHealth,
          bottleneckDetection,
          governanceCompliance,
          compositeAOScore
        },
        verdict
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile unified initiative lifecycle report', details: String(err) });
  }
});

// GET /initiatives
router.get('/initiatives', (req, res) => {
  try {
    const initiatives = getLifecycleInitiativePool().map(item => {
      if (overriddenStages[item.initiativeId]) {
        return { ...item, currentStage: overriddenStages[item.initiativeId] };
      }
      return item;
    });
    res.json(initiatives);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve initiative list', details: String(err) });
  }
});

// GET /states
router.get('/states', (req, res) => {
  try {
    const initiatives = getLifecycleInitiativePool().map(item => {
      if (overriddenStages[item.initiativeId]) {
        return { ...item, currentStage: overriddenStages[item.initiativeId] };
      }
      return item;
    });
    const histories = initiatives.map(init =>
      computeLifecycleHistory(init.initiativeId, init.currentStage)
    );
    res.json(histories);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve lifecycle states', details: String(err) });
  }
});

// GET /transitions
router.get('/transitions', (req, res) => {
  try {
    const report = compileInitiativeLifecycleReport();
    res.json(report.transitionAnalysis);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve transition analysis', details: String(err) });
  }
});

// GET /health
router.get('/health', (req, res) => {
  try {
    const initiatives = getLifecycleInitiativePool().map(item => {
      if (overriddenStages[item.initiativeId]) {
        return { ...item, currentStage: overriddenStages[item.initiativeId] };
      }
      return item;
    });
    const histories = initiatives.map(init =>
      computeLifecycleHistory(init.initiativeId, init.currentStage)
    );
    const health = evaluateInitiativeHealth(initiatives, histories);
    res.json(health);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve initiative health evaluation', details: String(err) });
  }
});

// GET /bottlenecks
router.get('/bottlenecks', (req, res) => {
  try {
    const initiatives = getLifecycleInitiativePool().map(item => {
      if (overriddenStages[item.initiativeId]) {
        return { ...item, currentStage: overriddenStages[item.initiativeId] };
      }
      return item;
    });
    const histories = initiatives.map(init =>
      computeLifecycleHistory(init.initiativeId, init.currentStage)
    );
    const bottlenecks = detectBottlenecks(initiatives, histories);
    res.json(bottlenecks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve bottleneck analytics', details: String(err) });
  }
});

// GET /watchdog
router.get('/watchdog', (req, res) => {
  try {
    const initiatives = getLifecycleInitiativePool().map(item => {
      if (overriddenStages[item.initiativeId]) {
        return { ...item, currentStage: overriddenStages[item.initiativeId] };
      }
      return item;
    });
    const histories = initiatives.map(init =>
      computeLifecycleHistory(init.initiativeId, init.currentStage)
    );
    const watchdog = auditLifecycleSafety(initiatives, histories);
    res.json(watchdog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve watchdog diagnostics', details: String(err) });
  }
});

// POST /transition (Interact with simulation)
router.post('/transition', (req, res) => {
  try {
    const { initiativeId, toStage, operator, justification } = req.body;
    
    const pool = getLifecycleInitiativePool();
    const init = pool.find(i => i.initiativeId === initiativeId);
    if (!init) {
      return res.status(404).json({ error: 'Initiative not found in master registry' });
    }

    const currentStage = overriddenStages[initiativeId] || init.currentStage;
    
    // Add real simulated transition trace to history
    addSimulatedTransition(initiativeId, currentStage, toStage, operator || 'SUPERVISOR_SIMULATOR', justification || 'Simulated state change via Executive Board controller');
    
    // Update active state cache
    overriddenStages[initiativeId] = toStage;

    res.json({ success: true, initiativeId, newStage: toStage });
  } catch (err) {
    res.status(500).json({ error: 'Failed to register transition event', details: String(err) });
  }
});

// POST /reset
router.post('/reset', (req, res) => {
  try {
    overriddenStages = {};
    clearSimulatedTransitions();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset interactive simulated states', details: String(err) });
  }
});

export default router;
