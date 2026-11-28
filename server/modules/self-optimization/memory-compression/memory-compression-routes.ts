import { Router } from 'express';
import { compileCompressedMemory } from './memory-compression-orchestrator.js';
import { distillInsights } from './insight-distiller.js';
import { executeSemanticFolding } from './semantic-folding-engine.js';
import { buildMemoryIndex } from './governance-memory-indexer.js';

const router = Router();

// GET /api/self-optimization/memory-compression/report
router.get('/report', (req, res) => {
  try {
    const memory = compileCompressedMemory();
    res.json({
      status: 'MEMORY_COMPRESSION_ACTIVE',
      timestamp: new Date().toISOString(),
      memory
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile compressed memory report', details: String(err) });
  }
});

// GET /api/self-optimization/memory-compression/insights
router.get('/insights', (req, res) => {
  try {
    const insights = distillInsights();
    res.json(insights);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve distilled insights', details: String(err) });
  }
});

// GET /api/self-optimization/memory-compression/patterns
router.get('/patterns', (req, res) => {
  try {
    const patterns = executeSemanticFolding();
    res.json(patterns);
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile semantic folded patterns', details: String(err) });
  }
});

// GET /api/self-optimization/memory-compression/index
router.get('/index', (req, res) => {
  try {
    const index = buildMemoryIndex();
    res.json(index);
  } catch (err) {
    res.status(500).json({ error: 'Failed to build structured memory index', details: String(err) });
  }
});

// POST /api/self-optimization/memory-compression/run
router.post('/run', (req, res) => {
  try {
    const { mode } = req.body || {};
    const report = compileCompressedMemory();
    res.json({
      success: true,
      jobId: `JOB-COMP-${Math.floor(Math.random() * 90000) + 10000}`,
      executionMode: mode || 'FULL_REDUCTION',
      completedAt: new Date().toISOString(),
      impactMetrics: {
        compressionRatioPct: report.healthMetrics.compressionRatioPct,
        memoryIntegrityScore: report.healthMetrics.memoryIntegrityScore,
        retainedNodesCount: report.retainedMemoryUnits.length,
        foldedPatternCount: report.semanticFolds.length
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to trigger live compaction job', details: String(err) });
  }
});

export default router;
