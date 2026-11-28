import { Router, Request, Response } from 'express';
import { getBusinessHealthTelemetry } from './business-health.js';
import { runBusinessIntelligencePipeline } from './business-engine.js';
import { calculatePlatformAnalytics } from './analytics-engine.js';
import { calculateFinancialMetrics } from './financial-engine.js';
import { calculateProfitability } from './profit-engine.js';
import { calculateCostMetrics } from './cost-engine.js';
import { analyzeBusinessTrends } from './trend-engine.js';
import { generateBusinessForecasts } from './forecast-engine.js';
import { analyzeAudienceInsights } from './audience-engine.js';
import { analyzeMarketDynamics } from './market-engine.js';
import { calculatePerformanceBenchmarks } from './benchmark-engine.js';
import { generateCEORecommendations } from './recommendation-engine.js';
import { generateExecutiveBusinessReport } from './executive-report-engine.js';
import { getExecutiveBusinessReports, getBusinessRecommendations } from './business-db.js';

export const businessRouter = Router();

// GET /api/business/health
businessRouter.get('/health', (req: Request, res: Response) => {
  try {
    const health = getBusinessHealthTelemetry();
    res.json({ success: true, ...health });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/dashboard
businessRouter.get('/dashboard', (req: Request, res: Response) => {
  try {
    const data = runBusinessIntelligencePipeline();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/analytics
businessRouter.get('/analytics', (req: Request, res: Response) => {
  try {
    const analytics = calculatePlatformAnalytics();
    res.json({ success: true, analytics });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/financial
businessRouter.get('/financial', (req: Request, res: Response) => {
  try {
    const financial = calculateFinancialMetrics();
    res.json({ success: true, financial });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/profit
businessRouter.get('/profit', (req: Request, res: Response) => {
  try {
    const profit = calculateProfitability();
    res.json({ success: true, profit });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/cost
businessRouter.get('/cost', (req: Request, res: Response) => {
  try {
    const cost = calculateCostMetrics();
    res.json({ success: true, cost });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/trends
businessRouter.get('/trends', (req: Request, res: Response) => {
  try {
    const trends = analyzeBusinessTrends();
    res.json({ success: true, trends });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/forecast
businessRouter.get('/forecast', (req: Request, res: Response) => {
  try {
    const forecast = generateBusinessForecasts();
    res.json({ success: true, forecast });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/audience
businessRouter.get('/audience', (req: Request, res: Response) => {
  try {
    const audience = analyzeAudienceInsights();
    res.json({ success: true, audience });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/market
businessRouter.get('/market', (req: Request, res: Response) => {
  try {
    const market = analyzeMarketDynamics();
    res.json({ success: true, market });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/benchmark
businessRouter.get('/benchmark', (req: Request, res: Response) => {
  try {
    const benchmark = calculatePerformanceBenchmarks();
    res.json({ success: true, benchmark });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/recommendations
businessRouter.get('/recommendations', (req: Request, res: Response) => {
  try {
    const recommendations = generateCEORecommendations();
    res.json({ success: true, recommendations });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/reports
businessRouter.get('/reports', (req: Request, res: Response) => {
  try {
    const reports = getExecutiveBusinessReports();
    res.json({ success: true, reports });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// POST /api/business/generate-report
businessRouter.post('/generate-report', (req: Request, res: Response) => {
  try {
    const reportType = req.body?.reportType || 'MONTHLY';
    const report = generateExecutiveBusinessReport(reportType);
    res.json({ success: true, message: 'Executive Business Report generated successfully.', report });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// POST /api/business/analyze
businessRouter.post('/analyze', (req: Request, res: Response) => {
  try {
    const data = runBusinessIntelligencePipeline();
    res.json({ success: true, message: 'Business Intelligence analysis complete.', data });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});
