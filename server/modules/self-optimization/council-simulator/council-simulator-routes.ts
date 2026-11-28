import { Router } from 'express';
import { compileCouncilSimulationReport } from './council-simulator.js';

const router = Router();

// GET /api/self-optimization/council-simulator/report
router.get('/report', (req, res) => {
  try {
    const report = compileCouncilSimulationReport();
    res.json(report);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to compile council deliberation simulation report',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/council-simulator/packages
router.get('/packages', (req, res) => {
  try {
    const report = compileCouncilSimulationReport();
    const result = report.packages.map(pkg => {
      const proj = report.projections.find(p => p.packageId === pkg.packageId);
      const cons = report.consensus.find(c => c.packageId === pkg.packageId);
      return {
        packageId: pkg.packageId,
        name: pkg.name,
        description: pkg.description,
        members: pkg.members,
        expectedROI: proj?.expectedCase.projectedRoiPct || 0,
        worstCaseROI: proj?.worstCase.projectedRoiPct || 0,
        consensusScore: cons?.consensusScore || 0,
        verdict: cons?.verdict || 'REJECTED'
      };
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to project simulated strategy packages',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/council-simulator/debates
router.get('/debates', (req, res) => {
  try {
    const report = compileCouncilSimulationReport();
    res.json(report.debates);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to load debate transcripts',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/council-simulator/consensus
router.get('/consensus', (req, res) => {
  try {
    const report = compileCouncilSimulationReport();
    res.json(report.consensus);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to load consensus scorecards',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/council-simulator/certification
router.get('/certification', (req, res) => {
  try {
    const report = compileCouncilSimulationReport();
    res.json(report.categoryAB);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to evaluate Category AB strategic certification matrix',
      details: String(err)
    });
  }
});

export default router;
