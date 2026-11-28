import { Router } from 'express';
import { compileMultiObjectiveReport } from './multi-objective-orchestrator.js';
import { getCompetingObjectives } from './objective-model-engine.js';
import { computeObjectiveTradeoffs } from './tradeoff-analysis-engine.js';
import { generateParetoFrontierCandidates } from './pareto-frontier-engine.js';
import { evaluateWeightScenarios } from './scenario-balancing-engine.js';
import { generateOptimizationExplanations } from './optimization-explainer-engine.js';
import { runOptimizationWatchdog } from './optimization-watchdog.js';

const router = Router();

// In-memory record of human-signed configurations for simulator advice
let mockApprovedCandidateIds = new Set<string>();

router.get('/report', (req, res) => {
  try {
    const report = compileMultiObjectiveReport();
    
    // Inject mock approval statuses
    report.paretoFrontier = report.paretoFrontier.map(c => {
      if (mockApprovedCandidateIds.has(c.candidateId)) {
        return { ...c, description: `${c.description} [RECOMMENDATION APPROVED FOR NEXT SIMULATION CYCLE]` };
      }
      return c;
    });

    res.json(report);
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile multi-objective optimization report', details: String(err) });
  }
});

router.get('/objectives', (req, res) => {
  try {
    const objectives = getCompetingObjectives();
    res.json(objectives);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch business objectives matrix', details: String(err) });
  }
});

router.get('/tradeoffs', (req, res) => {
  try {
    const tradeoffs = computeObjectiveTradeoffs();
    res.json(tradeoffs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve trade-off matrices', details: String(err) });
  }
});

router.get('/pareto', (req, res) => {
  try {
    const pareto = generateParetoFrontierCandidates().map(c => {
      if (mockApprovedCandidateIds.has(c.candidateId)) {
        return { ...c, description: `${c.description} [APPROVED]` };
      }
      return c;
    });
    res.json(pareto);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve Pareto frontier candidate sets', details: String(err) });
  }
});

router.post('/pareto/:id/approve', (req, res) => {
  try {
    const { id } = req.params;
    mockApprovedCandidateIds.add(id);
    res.json({ success: true, approvedId: id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to approve Pareto frontier candidate configuration', details: String(err) });
  }
});

router.post('/pareto/reset', (req, res) => {
  try {
    mockApprovedCandidateIds.clear();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset dynamic Pareto candidate approvals', details: String(err) });
  }
});

router.get('/scenarios', (req, res) => {
  try {
    const scenarios = evaluateWeightScenarios();
    res.json(scenarios);
  } catch (err) {
    res.status(500).json({ error: 'Failed to evaluate scenario balancing models', details: String(err) });
  }
});

router.get('/explanations', (req, res) => {
  try {
    const explanations = generateOptimizationExplanations();
    res.json(explanations);
  } catch (err) {
    res.status(500).json({ error: 'Failed to produce human-readable explanations', details: String(err) });
  }
});

router.get('/watchdog', (req, res) => {
  try {
    const watchdog = runOptimizationWatchdog();
    res.json(watchdog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch optimization watchdog report', details: String(err) });
  }
});

export default router;
