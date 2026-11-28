/**
 * @file cognition-routes.ts
 * @description Express routing layer for the Phase 10 Enterprise AI Cognitive Platform.
 * Exposes read-only and simulation endpoints for cognitive states, memory audits, predictions, and recommendations.
 */

import { Router, Request, Response } from 'express';
import { CompanyBrainKernel } from '../../core/eaos/kernel';
import { CognitiveMemory, MemoryType } from '../../core/eaos/cognition/cognitive-memory';
import { ExperienceEngine, ExperienceCategory } from '../../core/eaos/cognition/experience-engine';
import { ReasoningEngine } from '../../core/eaos/cognition/reasoning-engine';
import { PredictionEngine } from '../../core/eaos/cognition/prediction-engine';
import { LearningEngine } from '../../core/eaos/cognition/learning-engine';
import { KnowledgeGraph } from '../../core/eaos/cognition/knowledge-graph';
import { RecommendationEngine } from '../../core/eaos/cognition/recommendation-engine';
import { runCognitiveIntegrationTests } from '../../test-cognition';

const router = Router();

// Standard REST format:
// {
//   "success": boolean,
//   "data": object | array | null,
//   "error": object | null
// }

/**
 * Health check endpoint for the cognitive platform
 */
router.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      status: 'HEALTHY',
      platform: 'Enterprise Cognitive Operating System',
      version: '10.0.0',
      timestamp: new Date().toISOString()
    },
    error: null
  });
});

/**
 * Trigger cognitive suite test suite execution
 */
router.post('/test', async (req: Request, res: Response) => {
  try {
    const testResult = await runCognitiveIntegrationTests();
    res.json({
      success: testResult.success,
      data: {
        report: testResult.report
      },
      error: testResult.success ? null : { message: 'Cognitive test suite failures detected.' }
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message || String(err) }
    });
  }
});

/**
 * Retrieves cognitive memories
 */
router.get('/memories', (req: Request, res: Response) => {
  try {
    const kernel = CompanyBrainKernel.getInstance();
    const memoryEngine = kernel.getService<CognitiveMemory>('CognitiveMemory');
    const snapshot = memoryEngine.getMemorySnapshot();
    
    res.json({
      success: true,
      data: snapshot,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message || String(err) }
    });
  }
});

/**
 * Adds a new cognitive memory
 */
router.post('/memories', async (req: Request, res: Response) => {
  try {
    const { type, key, content, importanceScore, tags } = req.body;
    if (!type || !key || !content) {
      return res.status(400).json({
        success: false,
        data: null,
        error: { message: 'Missing type, key, or content in payload.' }
      });
    }

    const kernel = CompanyBrainKernel.getInstance();
    const memoryEngine = kernel.getService<CognitiveMemory>('CognitiveMemory');
    const item = await memoryEngine.storeMemory({
      type: type as MemoryType,
      key,
      content,
      importanceScore: importanceScore ? parseFloat(importanceScore) : undefined,
      tags: tags || []
    });

    res.json({
      success: true,
      data: item,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message || String(err) }
    });
  }
});

/**
 * Retrieves corporate experiences logs
 */
router.get('/experiences', (req: Request, res: Response) => {
  try {
    const kernel = CompanyBrainKernel.getInstance();
    const expEngine = kernel.getService<ExperienceEngine>('ExperienceEngine');
    const list = expEngine.getExperiences();

    res.json({
      success: true,
      data: list,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message || String(err) }
    });
  }
});

/**
 * Performs a reasoning task simulation
 */
router.post('/reason', async (req: Request, res: Response) => {
  try {
    const { strategy, premise, rules, facts } = req.body;
    const kernel = CompanyBrainKernel.getInstance();
    const reasoningEngine = kernel.getService<ReasoningEngine>('ReasoningEngine');

    let result;
    if (strategy === 'DEDUCTIVE') {
      result = await reasoningEngine.performDeduction({
        premise: premise || 'General check',
        rules: rules || [],
        facts: facts || []
      });
    } else {
      result = await reasoningEngine.performDeduction({
        premise: premise || 'Rule-based evaluation',
        rules: rules || ['Standard validation rule'],
        facts: facts || ['Input matches criteria']
      });
    }

    res.json({
      success: true,
      data: result,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message || String(err) }
    });
  }
});

/**
 * Performs dynamic duration or risk predictions
 */
router.post('/predict', async (req: Request, res: Response) => {
  try {
    const { target, historicalRuns, currentCpu } = req.body;
    const kernel = CompanyBrainKernel.getInstance();
    const predictionEngine = kernel.getService<PredictionEngine>('PredictionEngine');

    let result;
    if (target === 'WORKFLOW_DURATION') {
      result = await predictionEngine.predictWorkflowDuration(historicalRuns || [15, 20, 18], 3);
    } else {
      result = await predictionEngine.predictRuntimeFailure(historicalRuns ? historicalRuns[0] : 2, currentCpu || 55);
    }

    res.json({
      success: true,
      data: result,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: { message: err.message || String(err) }
    });
  }
});

export default router;
