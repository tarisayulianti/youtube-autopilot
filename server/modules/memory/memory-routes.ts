import { Router, Request, Response } from 'express';
import { getMemoryEngineHealth } from './memory-health.js';
import { initializeAndRunMemoryEngine } from './memory-engine.js';
import { 
  getDecisionMemories, 
  getExperienceMemories, 
  getKnowledgeMemories, 
  getPatternMemories, 
  getPublishingMemories,
  getBusinessMemories
} from './memory-db.js';
import { searchMemoryEngine, answerCEOMemoryQuery } from './memory-search.js';
import { 
  strengthenKnowledge, 
  weakenKnowledge, 
  archiveKnowledge, 
  deprecateKnowledge 
} from './knowledge-engine.js';

export const memoryRouter = Router();

// GET /api/memory/health
memoryRouter.get('/health', (req: Request, res: Response) => {
  try {
    const health = getMemoryEngineHealth();
    res.json({ success: true, ...health });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/memory/dashboard
memoryRouter.get('/dashboard', (req: Request, res: Response) => {
  try {
    const data = initializeAndRunMemoryEngine();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/memory/memories
memoryRouter.get('/memories', (req: Request, res: Response) => {
  try {
    const decisions = getDecisionMemories();
    const experiences = getExperienceMemories();
    const publishing = getPublishingMemories();
    const business = getBusinessMemories();
    res.json({ success: true, memories: { decisions, experiences, publishing, business } });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/memory/knowledge
memoryRouter.get('/knowledge', (req: Request, res: Response) => {
  try {
    const knowledge = getKnowledgeMemories();
    res.json({ success: true, knowledge });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/memory/patterns
memoryRouter.get('/patterns', (req: Request, res: Response) => {
  try {
    const patterns = getPatternMemories();
    res.json({ success: true, patterns });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/memory/experiences
memoryRouter.get('/experiences', (req: Request, res: Response) => {
  try {
    const experiences = getExperienceMemories();
    res.json({ success: true, experiences });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/memory/search
memoryRouter.get('/search', (req: Request, res: Response) => {
  try {
    const q = req.query.q as string;
    const cat = req.query.category as string;
    const results = searchMemoryEngine({ query: q, category: cat });
    res.json({ success: true, query: q, count: results.length, results });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// GET /api/memory/recommendations
memoryRouter.get('/recommendations', (req: Request, res: Response) => {
  try {
    const bestStrategy = answerCEOMemoryQuery('best_performing_strategy');
    const bestSchedule = answerCEOMemoryQuery('best_upload_schedule');
    const bestThumbnail = answerCEOMemoryQuery('best_thumbnail_pattern');
    const highestRPM = answerCEOMemoryQuery('highest_rpm_audience');
    res.json({
      success: true,
      recommendations: [bestStrategy, bestSchedule, bestThumbnail, highestRPM]
    });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// POST /api/memory/rebuild
memoryRouter.post('/rebuild', (req: Request, res: Response) => {
  try {
    const data = initializeAndRunMemoryEngine();
    res.json({ success: true, message: 'Memory Engine knowledge base successfully rebuilt & patterns re-mined.', data });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// POST /api/memory/export
memoryRouter.post('/export', (req: Request, res: Response) => {
  try {
    const data = initializeAndRunMemoryEngine();
    res.json({
      success: true,
      exportedAt: new Date().toISOString(),
      format: 'JSON',
      recordCount: data.telemetry.totalMemoryEntries,
      data
    });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// KNOWLEDGE EVOLUTION ENDPOINTS
memoryRouter.post('/knowledge/:id/strengthen', (req: Request, res: Response) => {
  try {
    const updated = strengthenKnowledge(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Knowledge object not found' });
    }
    res.json({ success: true, message: 'Knowledge strengthened successfully', knowledge: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

memoryRouter.post('/knowledge/:id/weaken', (req: Request, res: Response) => {
  try {
    const updated = weakenKnowledge(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Knowledge object not found' });
    }
    res.json({ success: true, message: 'Knowledge weakened successfully', knowledge: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

memoryRouter.post('/knowledge/:id/archive', (req: Request, res: Response) => {
  try {
    const updated = archiveKnowledge(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Knowledge object not found' });
    }
    res.json({ success: true, message: 'Knowledge archived successfully', knowledge: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

memoryRouter.post('/knowledge/:id/deprecate', (req: Request, res: Response) => {
  try {
    const updated = deprecateKnowledge(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Knowledge object not found' });
    }
    res.json({ success: true, message: 'Knowledge deprecated successfully', knowledge: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});
