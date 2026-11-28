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

export const businessRouter = Router();

// Semua generator BI mengembalikan null bila tidak ada sumber data nyata
// (tidak ada AdSense/Stripe revenue atau YouTube Analytics yang terhubung).
// Route di bawah ini menjawab 503 INSUFFICIENT_DATA dalam kasus itu —
// jangan pernah menggantinya dengan angka karangan.
function insufficientData(res: Response, message: string): void {
  res.status(503).json({
    success: false,
    error: 'INSUFFICIENT_DATA',
    message
  });
}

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
    if (data === null) {
      insufficientData(res, 'Belum ada data bisnis nyata untuk ditampilkan. Hubungkan sumber data pendapatan dan audiens terlebih dahulu.');
      return;
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/analytics
businessRouter.get('/analytics', (req: Request, res: Response) => {
  try {
    const analytics = calculatePlatformAnalytics();
    if (analytics === null) {
      insufficientData(res, 'Belum ada data analitik platform yang nyata.');
      return;
    }
    res.json({ success: true, analytics });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/financial
businessRouter.get('/financial', (req: Request, res: Response) => {
  try {
    const financial = calculateFinancialMetrics();
    if (financial === null) {
      insufficientData(res, 'Belum ada data keuangan yang nyata.');
      return;
    }
    res.json({ success: true, financial });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/profit
businessRouter.get('/profit', (req: Request, res: Response) => {
  try {
    const profit = calculateProfitability();
    if (profit === null) {
      insufficientData(res, 'Belum ada data profitabilitas yang nyata.');
      return;
    }
    res.json({ success: true, profit });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/cost
businessRouter.get('/cost', (req: Request, res: Response) => {
  try {
    const cost = calculateCostMetrics();
    if (cost === null) {
      insufficientData(res, 'Belum ada data biaya yang nyata.');
      return;
    }
    res.json({ success: true, cost });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/trends
businessRouter.get('/trends', (req: Request, res: Response) => {
  try {
    const trends = analyzeBusinessTrends();
    if (trends === null) {
      insufficientData(res, 'Belum ada data tren bisnis yang nyata.');
      return;
    }
    res.json({ success: true, trends });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/forecast
businessRouter.get('/forecast', (req: Request, res: Response) => {
  try {
    const forecast = generateBusinessForecasts();
    if (forecast === null) {
      insufficientData(res, 'Belum ada data yang cukup untuk membuat proyeksi bisnis.');
      return;
    }
    res.json({ success: true, forecast });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/audience
businessRouter.get('/audience', (req: Request, res: Response) => {
  try {
    const audience = analyzeAudienceInsights();
    if (audience === null) {
      insufficientData(res, 'Belum ada data audiens yang nyata.');
      return;
    }
    res.json({ success: true, audience });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/market
businessRouter.get('/market', (req: Request, res: Response) => {
  try {
    const market = analyzeMarketDynamics();
    if (market === null) {
      insufficientData(res, 'Belum ada data pasar yang nyata.');
      return;
    }
    res.json({ success: true, market });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/benchmark
businessRouter.get('/benchmark', (req: Request, res: Response) => {
  try {
    const benchmark = calculatePerformanceBenchmarks();
    if (benchmark === null) {
      insufficientData(res, 'Belum ada data pembanding yang nyata.');
      return;
    }
    res.json({ success: true, benchmark });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/recommendations
businessRouter.get('/recommendations', (req: Request, res: Response) => {
  try {
    const recommendations = generateCEORecommendations();
    if (recommendations === null) {
      insufficientData(res, 'Belum ada data yang cukup untuk rekomendasi bisnis.');
      return;
    }
    res.json({ success: true, recommendations });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/business/reports
// Catatan: laporan tersimpan di DB semuanya dihasilkan oleh generator lama
// yang mengarang angka (ARR $72.750, businessScore 93, dst), jadi tidak ada
// satu pun laporan dari data nyata yang bisa disajikan secara jujur.
// Endpoint ini menolak menyajikan laporan karangan tersebut.
businessRouter.get('/reports', (req: Request, res: Response) => {
  try {
    insufficientData(res, 'Belum ada laporan bisnis dari data nyata.');
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// POST /api/business/generate-report
businessRouter.post('/generate-report', (req: Request, res: Response) => {
  try {
    const reportType = req.body?.reportType || 'MONTHLY';
    const report = generateExecutiveBusinessReport(reportType);
    if (report === null) {
      insufficientData(res, 'Belum ada data yang cukup untuk membuat laporan eksekutif.');
      return;
    }
    res.json({ success: true, message: 'Executive Business Report generated successfully.', report });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// POST /api/business/analyze
businessRouter.post('/analyze', (req: Request, res: Response) => {
  try {
    const data = runBusinessIntelligencePipeline();
    if (data === null) {
      insufficientData(res, 'Belum ada data bisnis nyata untuk dianalisis. Hubungkan sumber data pendapatan dan audiens terlebih dahulu.');
      return;
    }
    res.json({ success: true, message: 'Business Intelligence analysis complete.', data });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});
