import { Router } from 'express';
import { compileDecisionIntelligenceReport } from './decision-intelligence-orchestrator.js';
import { generateDecisionTraces } from './decision-trace-engine.js';
import { validateBackingEvidence } from './evidence-validator-engine.js';
import { generateCognitiveExplanations } from './explainability-generation-engine.js';
import { runDecisionWatchdog } from './decision-watchdog.js';

const router = Router();

// Track override signatures in memory
let signedTraces = new Set<string>();

router.get('/report', (req, res) => {
  try {
    const report = compileDecisionIntelligenceReport();
    
    // Inject custom interactive signature details
    report.traces = report.traces.map(t => {
      if (signedTraces.has(t.traceId)) {
        return {
          ...t,
          overallStatus: 'CERTIFIED',
          nodes: t.nodes.map(n => {
            if (n.stage === 'APPROVAL') {
              return { ...n, status: 'COMPLETED', details: `${n.details} [ADDITIONAL MANUAL COGNITIVE OVERRIDE RECORDED]` };
            }
            return n;
          })
        };
      }
      return t;
    });

    res.json(report);
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile decision intelligence trace report', details: String(err) });
  }
});

router.get('/traces', (req, res) => {
  try {
    const traces = generateDecisionTraces();
    res.json(traces);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve decision traces', details: String(err) });
  }
});

router.post('/traces/:id/sign', (req, res) => {
  try {
    const { id } = req.params;
    signedTraces.add(id);
    res.json({ success: true, signedId: id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to apply cognitive override signature', details: String(err) });
  }
});

router.post('/traces/reset', (req, res) => {
  try {
    signedTraces.clear();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset cognitive override signatures', details: String(err) });
  }
});

router.get('/evidence', (req, res) => {
  try {
    const evidence = validateBackingEvidence();
    res.json(evidence);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve backing evidence', details: String(err) });
  }
});

router.get('/explanations', (req, res) => {
  try {
    const explanations = generateCognitiveExplanations();
    res.json(explanations);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve cognitive explanations', details: String(err) });
  }
});

router.get('/watchdog', (req, res) => {
  try {
    const watchdog = runDecisionWatchdog();
    res.json(watchdog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve decision watchdog diagnostics', details: String(err) });
  }
});

export default router;
