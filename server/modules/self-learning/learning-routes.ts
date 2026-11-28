import { Router, Request, Response } from 'express';
import { getLearningEngineHealth } from './learning-health.js';
import { getActualMetrics, getPredictionComparisons, getErrorDiagnostics, getKnowledgeBase, getLearningSessions } from './learning-db.js';
import { runSelfLearningPipeline } from './learning-engine.js';
import { collectActualPerformanceMetrics } from './metrics-collector.js';
import { getOptimalScoringWeights } from './weight-optimizer.js';
import { extractTitlePatterns } from './title-learning.js';
import { extractThumbnailKnowledge } from './thumbnail-learning.js';
import { calculatePublishTimeInsights } from './publish-time-learning.js';

export const learningRouter = Router();

// GET /api/self-learning/health
learningRouter.get('/health', (req: Request, res: Response) => {
  try {
    const health = getLearningEngineHealth();
    res.json({ success: true, ...health });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-learning/metrics
learningRouter.get('/metrics', (req: Request, res: Response) => {
  try {
    const metrics = getActualMetrics();
    res.json({ success: true, count: metrics.length, metrics });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-learning/comparisons
learningRouter.get('/comparisons', (req: Request, res: Response) => {
  try {
    const comparisons = getPredictionComparisons();
    res.json({ success: true, count: comparisons.length, comparisons });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-learning/diagnostics
learningRouter.get('/diagnostics', (req: Request, res: Response) => {
  try {
    const diagnostics = getErrorDiagnostics();
    const latest = diagnostics[diagnostics.length - 1] || null;
    res.json({ success: true, latest, history: diagnostics });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-learning/weights
learningRouter.get('/weights', (req: Request, res: Response) => {
  try {
    const table = getOptimalScoringWeights();
    res.json({ success: true, weightTable: table });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-learning/knowledge
learningRouter.get('/knowledge', (req: Request, res: Response) => {
  try {
    const knowledge = getKnowledgeBase();
    res.json({ success: true, count: knowledge.length, knowledge });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-learning/sessions
learningRouter.get('/sessions', (req: Request, res: Response) => {
  try {
    const sessions = getLearningSessions();
    res.json({ success: true, count: sessions.length, sessions });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-learning/patterns/titles
learningRouter.get('/patterns/titles', (req: Request, res: Response) => {
  try {
    const titles = extractTitlePatterns();
    res.json({ success: true, titles });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-learning/patterns/thumbnails
learningRouter.get('/patterns/thumbnails', (req: Request, res: Response) => {
  try {
    const thumbnails = extractThumbnailKnowledge();
    res.json({ success: true, thumbnails });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/self-learning/patterns/timing
learningRouter.get('/patterns/timing', (req: Request, res: Response) => {
  try {
    const timing = calculatePublishTimeInsights();
    res.json({ success: true, timing });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/self-learning/sync
learningRouter.post('/sync', async (req: Request, res: Response) => {
  try {
    const { syncType } = req.body || {};
    const result = await collectActualPerformanceMetrics(syncType || 'MANUAL');
    res.json({ success: true, result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/self-learning/run-learning
learningRouter.post('/run-learning', async (req: Request, res: Response) => {
  try {
    const { syncType } = req.body || {};
    const result = await runSelfLearningPipeline(syncType || 'MANUAL');
    res.json({ success: true, result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});
