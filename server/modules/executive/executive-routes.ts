import { Router, Request, Response } from 'express';
import { getExecutiveHealthStatus } from './executive-health.js';
import { runExecutiveGovernancePipeline, generateExecutiveReport } from './executive-engine.js';
import { getExecutiveReports, getMissions, getGoals, getOKRs } from './executive-db.js';
import { evaluateSystemResources } from './resource-engine.js';
import { evaluateBusinessRisks } from './risk-engine.js';

export const executiveRouter = Router();

// GET /api/executive/health
executiveRouter.get('/health', (req: Request, res: Response) => {
  try {
    const health = getExecutiveHealthStatus();
    res.json({ success: true, ...health });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/executive/dashboard
executiveRouter.get('/dashboard', (req: Request, res: Response) => {
  try {
    const data = runExecutiveGovernancePipeline();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/executive/reports
executiveRouter.get('/reports', (req: Request, res: Response) => {
  try {
    const reports = getExecutiveReports();
    res.json({ success: true, reports });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/executive/missions
executiveRouter.get('/missions', (req: Request, res: Response) => {
  try {
    const missions = getMissions();
    res.json({ success: true, missions });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/executive/goals
executiveRouter.get('/goals', (req: Request, res: Response) => {
  try {
    const goals = getGoals();
    res.json({ success: true, goals });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/executive/okrs
executiveRouter.get('/okrs', (req: Request, res: Response) => {
  try {
    const okrs = getOKRs();
    res.json({ success: true, okrs });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/executive/resources
executiveRouter.get('/resources', (req: Request, res: Response) => {
  try {
    const resources = evaluateSystemResources();
    res.json({ success: true, ...resources });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/executive/risks
executiveRouter.get('/risks', (req: Request, res: Response) => {
  try {
    const risks = evaluateBusinessRisks();
    res.json({ success: true, risks });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/executive/decisions
executiveRouter.get('/decisions', (req: Request, res: Response) => {
  try {
    const data = runExecutiveGovernancePipeline();
    res.json({ success: true, decisions: data.decisions });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// POST /api/executive/analyze
executiveRouter.post('/analyze', (req: Request, res: Response) => {
  try {
    console.log('[INFO] Autonomous CEO Executive Engine analysis triggered via REST API...');
    const result = runExecutiveGovernancePipeline();
    res.json({ success: true, message: 'Executive business analysis complete.', data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// POST /api/executive/generate-report
executiveRouter.post('/generate-report', (req: Request, res: Response) => {
  try {
    const reportType = req.body?.reportType || 'MONTHLY';
    const report = generateExecutiveReport(reportType);
    res.json({ success: true, message: 'Executive CEO report generated successfully.', report });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});
