import { Router, Request, Response } from 'express';
import { getStrategyHealthStatus } from './strategy-health.js';
import { runFullStrategicAnalysis } from './strategic-engine.js';
import { getStrategicReports } from './strategy-db.js';
import { generateKPISet } from './kpi-engine.js';
import { generateLongTermForecast } from './forecast-engine.js';
import { analyzePortfolioAllocation } from './portfolio-engine.js';
import { generateExecutiveDecisions, generateCEOReport } from './executive-engine.js';

export const strategyRouter = Router();

// Data riwayat belum cukup untuk analisis strategis (kurang dari 3 video
// dengan views > 0): balas 503 agar frontend bisa menampilkan
// "Belum ada data", bukan angka karangan.
const INSUFFICIENT_DATA = {
  success: false,
  error: 'INSUFFICIENT_DATA',
  message: 'Belum ada data yang cukup untuk analisis strategis. Sinkronkan channel YouTube atau tambahkan video (minimal 3 video dengan views > 0).'
};

// GET /api/strategy/health
strategyRouter.get('/health', (req: Request, res: Response) => {
  try {
    const health = getStrategyHealthStatus();
    res.json({ success: true, ...health });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/strategy/dashboard
strategyRouter.get('/dashboard', (req: Request, res: Response) => {
  try {
    const cockpit = runFullStrategicAnalysis();
    if (cockpit === null) {
      res.status(503).json(INSUFFICIENT_DATA);
      return;
    }
    res.json({ success: true, data: cockpit });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/strategy/reports
strategyRouter.get('/reports', (req: Request, res: Response) => {
  try {
    const reports = getStrategicReports();
    res.json({ success: true, reports });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/strategy/kpis
strategyRouter.get('/kpis', (req: Request, res: Response) => {
  try {
    const period = (req.query.period as any) || 'MONTHLY';
    const kpis = generateKPISet(period);
    if (kpis === null) {
      res.status(503).json(INSUFFICIENT_DATA);
      return;
    }
    res.json({ success: true, ...kpis });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/strategy/forecast
strategyRouter.get('/forecast', (req: Request, res: Response) => {
  try {
    const forecast = generateLongTermForecast();
    if (forecast === null) {
      res.status(503).json(INSUFFICIENT_DATA);
      return;
    }
    res.json({ success: true, ...forecast });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/strategy/portfolio
strategyRouter.get('/portfolio', (req: Request, res: Response) => {
  try {
    const portfolio = analyzePortfolioAllocation();
    if (portfolio === null) {
      res.status(503).json(INSUFFICIENT_DATA);
      return;
    }
    res.json({ success: true, ...portfolio });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/strategy/executive
strategyRouter.get('/executive', (req: Request, res: Response) => {
  try {
    const decisions = generateExecutiveDecisions();
    res.json({ success: true, decisions });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// POST /api/strategy/analyze
strategyRouter.post('/analyze', (req: Request, res: Response) => {
  try {
    console.log('[INFO] Strategic Intelligence Engine triggered manually via API...');
    const result = runFullStrategicAnalysis();
    if (result === null) {
      res.status(503).json(INSUFFICIENT_DATA);
      return;
    }
    res.json({ success: true, message: 'Strategic analysis completed successfully.', data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// POST /api/strategy/generate-report
strategyRouter.post('/generate-report', (req: Request, res: Response) => {
  try {
    const reportType = req.body?.reportType || 'MONTHLY';
    const report = generateCEOReport(reportType);
    if (report === null) {
      res.status(503).json(INSUFFICIENT_DATA);
      return;
    }
    res.json({ success: true, message: 'Report generated successfully.', report });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});
