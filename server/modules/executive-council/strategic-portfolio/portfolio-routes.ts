import { Router, Request, Response } from 'express';
import { getPortfolioDB, savePortfolioDB, defaultInitiatives } from './portfolio-db';
import { runPortfolioEvaluationPipeline, syncEnforcedWeights } from './portfolio-engine';
import { runPortfolioWatchdog } from './portfolio-watchdog';
import { registerInitiative, transitionInitiativeStatus } from './strategy-registry';

import { isAutonomousEnginesEnabled } from "../../../autonomous-engines";

const router = Router();

// AUTONOMOUS ENGINES (default OFF): this used to run the full portfolio
// evaluation pipeline + watchdog at IMPORT time ("to make sure data is
// present"), which wrote portfolio_risks / portfolio_scores /
// portfolio_watchdog_events on every boot even before main() ran.
// Now it only runs when AUTONOMOUS_ENGINES_ENABLED=1. Route handlers
// below still call the pipeline/watchdog explicitly (manual use).
if (isAutonomousEnginesEnabled()) {
  try {
    runPortfolioEvaluationPipeline();
    runPortfolioWatchdog();
  } catch (err) {
    console.warn("Could not execute early portfolio-routes initialization pipeline:", err);
  }
} else {
  console.log("[PORTFOLIO] Import-time evaluation pipeline skipped (autonomous engines disabled).");
}

// GET /api/portfolio/report - returns complete summary dashboard state
router.get('/report', (req: Request, res: Response) => {
  try {
    const db = getPortfolioDB();
    const evaluation = runPortfolioEvaluationPipeline();
    const latestScore = db.portfolio_scores[0] || evaluation.score;
    const latestRisk = db.portfolio_risks[0] || evaluation.risk;

    res.json({
      score: latestScore,
      risk: latestRisk,
      totalStrategies: db.strategic_portfolios.length,
      activeStrategies: db.strategic_portfolios.filter(s => s.status !== 'RETIRED' && s.status !== 'PAUSED').length,
      pausedStrategies: db.strategic_portfolios.filter(s => s.status === 'PAUSED').length,
      retiredStrategies: db.strategic_portfolios.filter(s => s.status === 'RETIRED').length,
      watchdogEvents: db.portfolio_watchdog_events.slice(0, 5),
      lastWatchdogRun: db.lastWatchdogRun
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/portfolio/strategies
router.get('/strategies', (req: Request, res: Response) => {
  try {
    const db = getPortfolioDB();
    res.json(db.strategic_portfolios);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/portfolio/strategies - creates or updates initiative
router.post('/strategies', (req: Request, res: Response) => {
  try {
    const { strategyId, name, category, owner, confidence, expectedLift, actualLift, budgetWeight, riskScore, strategicAlignment, status } = req.body;
    
    if (!strategyId || !name || !category || !owner) {
      return res.status(400).json({ error: "Missing required strategyId, name, category, or owner properties." });
    }

    const initiative = registerInitiative({
      strategyId,
      name,
      category,
      owner,
      confidence: Number(confidence) || 80,
      expectedLift: Number(expectedLift) || 20,
      actualLift: Number(actualLift) || 20,
      budgetWeight: Number(budgetWeight) || 20,
      riskScore: Number(riskScore) || 3,
      strategicAlignment: Number(strategicAlignment) || 85,
      status: status || 'ACTIVE'
    });

    runPortfolioEvaluationPipeline();

    res.json({ success: true, initiative });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/portfolio/strategies/status - change initiative status
router.post('/strategies/status', (req: Request, res: Response) => {
  try {
    const { strategyId, status } = req.body;
    if (!strategyId || !status) {
      return res.status(400).json({ error: "Missing strategyId or status in body." });
    }

    const success = transitionInitiativeStatus(strategyId, status);
    runPortfolioEvaluationPipeline();

    res.json({ success });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/portfolio/allocations
router.get('/allocations', (req: Request, res: Response) => {
  try {
    const db = getPortfolioDB();
    res.json(db.portfolio_allocations);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/portfolio/allocations/enforce - enforce budget weights manually
router.post('/allocations/enforce', (req: Request, res: Response) => {
  try {
    const { weights } = req.body;
    if (!weights || typeof weights !== 'object') {
      return res.status(400).json({ error: "Missing weights object mapping strategyId -> percentage weight." });
    }

    syncEnforcedWeights(weights);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/portfolio/risks
router.get('/risks', (req: Request, res: Response) => {
  try {
    const db = getPortfolioDB();
    res.json(db.portfolio_risks);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/portfolio/performance
router.get('/performance', (req: Request, res: Response) => {
  try {
    const db = getPortfolioDB();
    res.json(db.portfolio_performance);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/portfolio/scores
router.get('/scores', (req: Request, res: Response) => {
  try {
    const db = getPortfolioDB();
    res.json(db.portfolio_scores);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/portfolio/run - re-runs full dashboard pipelines and watchdog alerts
router.post('/run', (req: Request, res: Response) => {
  try {
    const evaluation = runPortfolioEvaluationPipeline();
    const watchdogEvents = runPortfolioWatchdog();
    
    res.json({
      success: true,
      evaluation,
      watchdogEvents
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/portfolio/watchdog - get active watchdog events
router.get('/watchdog', (req: Request, res: Response) => {
  try {
    const db = getPortfolioDB();
    res.json(db.portfolio_watchdog_events);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/portfolio/reset - reset db back to defaults (nice for testing)
router.post('/reset', (req: Request, res: Response) => {
  try {
    const db = getPortfolioDB();
    db.strategic_portfolios = [...defaultInitiatives];
    db.portfolio_allocations = [];
    db.portfolio_risks = [];
    db.portfolio_performance = [];
    db.portfolio_scores = [];
    db.portfolio_watchdog_events = [];
    db.lastWatchdogRun = null;
    savePortfolioDB(db);

    const evaluation = runPortfolioEvaluationPipeline();
    runPortfolioWatchdog();

    res.json({ success: true, evaluation });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
