import { Router } from 'express';
import { compileStrategicRoadmapReport } from './strategic-roadmap-orchestrator.js';
import { generateStrategicHorizons } from './strategic-horizon-planner.js';
import { generateMilestoneChains } from './milestone-generation-engine.js';
import { mapInitiativeDependencies } from './initiative-dependency-mapper.js';
import { detectRoadmapConflicts } from './roadmap-conflict-detector.js';

const router = Router();

// GET /api/self-optimization/strategic-roadmap/report
router.get('/report', (req, res) => {
  try {
    const report = compileStrategicRoadmapReport();
    res.json({
      status: 'STRATEGIC_ROADMAP_ACTIVE',
      timestamp: new Date().toISOString(),
      report
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile strategic roadmap report', details: String(err) });
  }
});

// GET /api/self-optimization/strategic-roadmap/horizons
router.get('/horizons', (req, res) => {
  try {
    const horizons = generateStrategicHorizons();
    res.json(horizons);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve strategic horizons', details: String(err) });
  }
});

// GET /api/self-optimization/strategic-roadmap/milestones
router.get('/milestones', (req, res) => {
  try {
    const milestones = generateMilestoneChains();
    res.json(milestones);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve milestone chains', details: String(err) });
  }
});

// GET /api/self-optimization/strategic-roadmap/dependencies
router.get('/dependencies', (req, res) => {
  try {
    const dependencies = mapInitiativeDependencies();
    res.json(dependencies);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve initiative dependencies', details: String(err) });
  }
});

// GET /api/self-optimization/strategic-roadmap/conflicts
router.get('/conflicts', (req, res) => {
  try {
    const conflicts = detectRoadmapConflicts();
    res.json(conflicts);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve roadmap conflicts', details: String(err) });
  }
});

// GET /api/self-optimization/strategic-roadmap/certification
router.get('/certification', (req, res) => {
  try {
    const report = compileStrategicRoadmapReport();
    res.json({
      category: 'Category AI',
      scorecard: report.certification.scorecard,
      verdict: report.certification.verdict,
      timestamp: report.timestamp
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve Category AI certification scorecard', details: String(err) });
  }
});

export default router;
