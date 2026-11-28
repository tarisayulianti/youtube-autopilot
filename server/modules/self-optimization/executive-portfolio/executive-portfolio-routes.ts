import { Router } from 'express';
import { compileExecutivePortfolioReport } from './executive-portfolio-orchestrator.js';
import { getStrategicPortfolio } from './portfolio-registry-engine.js';
import { prioritizeInitiatives } from './portfolio-prioritization-engine.js';
import { calculatePortfolioHealth } from './portfolio-health-engine.js';
import { analyzePortfolioDependencies } from './dependency-portfolio-engine.js';
import { projectPortfolioEvolution } from './portfolio-forecast-engine.js';
import { runPortfolioWatchdog } from './portfolio-watchdog.js';

const router = Router();

// In-memory local overrides for interactive simulation
let overriddenStatus: { [key: string]: 'PROPOSED' | 'APPROVED' | 'IN_FLIGHT' | 'COMPLETED' | 'HOLD' } = {};

router.get('/report', (req, res) => {
  try {
    const report = compileExecutivePortfolioReport();

    // Apply in-memory overrides if present
    report.initiatives = report.initiatives.map(item => {
      if (overriddenStatus[item.initiativeId]) {
        return { ...item, status: overriddenStatus[item.initiativeId] };
      }
      return item;
    });

    // Re-calculate derived values
    const priorities = prioritizeInitiatives(report.initiatives);
    const health = calculatePortfolioHealth(report.initiatives);
    const dependencyIds = report.initiatives.map(i => i.initiativeId);
    const dependencies = analyzePortfolioDependencies(dependencyIds);
    const forecasts = projectPortfolioEvolution(report.initiatives.length);
    const watchdog = runPortfolioWatchdog(report.initiatives, dependencies);

    // Re-calculate Category AN score based on simulated states
    const portfolioCoverage = health.diversificationScore;
    const prioritizationQuality: number | null = priorities.length > 0 ? Math.round(
      priorities.reduce((sum, p) => sum + p.compositePriorityScore, 0) / priorities.length
    ) : null;
    const portfolioHealth = health.overallHealthScore;
    const dependencyIntegrity = Math.round((1 - dependencies.concentrationRiskRatio) * 100);
    const governanceCompliance = health.governanceScore;

    // HONESTY: komposit null bila salah satu komponen kesehatan null
    // (dulu null/0 terkoersi jadi angka + verdict selalu APPROVED).
    const compositeANScore: number | null = (
      portfolioCoverage !== null &&
      prioritizationQuality !== null &&
      portfolioHealth !== null &&
      governanceCompliance !== null
    ) ? Math.round((portfolioCoverage + prioritizationQuality + portfolioHealth + dependencyIntegrity + governanceCompliance) / 5) : null;
    const verdict = compositeANScore === null ? 'BELUM_TERUKUR' : compositeANScore >= 90 ? 'APPROVED' : 'PROVISIONALLY_APPROVED';

    res.json({
      ...report,
      priorities,
      health,
      dependencies,
      forecasts,
      watchdog,
      overallScore: compositeANScore,
      certification: {
        scorecard: {
          portfolioCoverage,
          prioritizationQuality,
          portfolioHealth,
          dependencyIntegrity,
          governanceCompliance,
          compositeANScore
        },
        verdict
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile executive portfolio report', details: String(err) });
  }
});

router.get('/initiatives', (req, res) => {
  try {
    const initiatives = getStrategicPortfolio().map(item => {
      if (overriddenStatus[item.initiativeId]) {
        return { ...item, status: overriddenStatus[item.initiativeId] };
      }
      return item;
    });
    res.json(initiatives);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve strategic initiatives', details: String(err) });
  }
});

router.post('/initiatives/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['PROPOSED', 'APPROVED', 'IN_FLIGHT', 'COMPLETED', 'HOLD'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status configuration request' });
    }
    overriddenStatus[id] = status;
    res.json({ success: true, updatedId: id, status });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update initiative simulated status', details: String(err) });
  }
});

router.post('/initiatives/reset', (req, res) => {
  try {
    overriddenStatus = {};
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset initiative simulated statuses', details: String(err) });
  }
});

router.get('/priorities', (req, res) => {
  try {
    const initiatives = getStrategicPortfolio().map(item => {
      if (overriddenStatus[item.initiativeId]) {
        return { ...item, status: overriddenStatus[item.initiativeId] };
      }
      return item;
    });
    const priorities = prioritizeInitiatives(initiatives);
    res.json(priorities);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve strategic priority matrix', details: String(err) });
  }
});

router.get('/health', (req, res) => {
  try {
    const initiatives = getStrategicPortfolio().map(item => {
      if (overriddenStatus[item.initiativeId]) {
        return { ...item, status: overriddenStatus[item.initiativeId] };
      }
      return item;
    });
    const health = calculatePortfolioHealth(initiatives);
    res.json(health);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve portfolio health report', details: String(err) });
  }
});

router.get('/dependencies', (req, res) => {
  try {
    const initiatives = getStrategicPortfolio();
    const dependencyIds = initiatives.map(i => i.initiativeId);
    const dependencies = analyzePortfolioDependencies(dependencyIds);
    res.json(dependencies);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve portfolio dependency map', details: String(err) });
  }
});

router.get('/forecast', (req, res) => {
  try {
    const initiatives = getStrategicPortfolio();
    const forecast = projectPortfolioEvolution(initiatives.length);
    res.json(forecast);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve portfolio evolution forecast', details: String(err) });
  }
});

router.get('/watchdog', (req, res) => {
  try {
    const initiatives = getStrategicPortfolio().map(item => {
      if (overriddenStatus[item.initiativeId]) {
        return { ...item, status: overriddenStatus[item.initiativeId] };
      }
      return item;
    });
    const dependencyIds = initiatives.map(i => i.initiativeId);
    const dependencies = analyzePortfolioDependencies(dependencyIds);
    const watchdog = runPortfolioWatchdog(initiatives, dependencies);
    res.json(watchdog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve portfolio watchdog metrics', details: String(err) });
  }
});

export default router;
