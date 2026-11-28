import { Router } from 'express';
import { 
  getPatterns, 
  getInsights, 
  getTrainingRuns,
  getMetaPatterns,
  getPatternValidations,
  getBrainScores,
  getBrainNodes,
  getBrainRelationships,
  getCreatorDecisions,
  getCreatorBehaviorPatterns
} from './learning-db.js';
import { triggerBrainTraining } from './brain-trainer.js';
import { calculateBrainScore } from './evolution/brain-score.js';
import { runMetaPatternAggregation } from './evolution/meta-pattern-engine.js';
import { validateBrainPatterns } from './evolution/pattern-validator.js';
import { buildKnowledgeGraph } from './knowledge/knowledge-graph.js';
import { buildDecisionHistory } from './knowledge/decision-memory.js';
import { buildCreatorProfile } from './knowledge/creator-behavior-engine.js';

const router = Router();

// Helper to seed database if empty initially
async function seedOnDemand() {
  const patterns = getPatterns();
  const runs = getTrainingRuns();
  if (patterns.length === 0 || runs.length === 0) {
    console.log("[Learning Brain] Database is blank. Performing auto-retraining seed run...");
    await triggerBrainTraining(false);
  }
  
  // Ensure development evolution metadata is fully populated
  const meta = getMetaPatterns();
  if (meta.length === 0) {
    runMetaPatternAggregation();
    validateBrainPatterns();
    calculateBrainScore();
  }

  // Ensure knowledge graphs and behavior profiles are fully populated
  const nodes = getBrainNodes();
  if (nodes.length === 0) {
    buildKnowledgeGraph();
    buildDecisionHistory();
    buildCreatorProfile();
  }
}

// 1. GET /api/brain/patterns
router.get('/patterns', async (req, res) => {
  try {
    await seedOnDemand();
    const patterns = getPatterns();
    res.json(patterns);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve brain patterns" });
  }
});

// 2. GET /api/brain/insights
router.get('/insights', async (req, res) => {
  try {
    await seedOnDemand();
    const insights = getInsights();
    res.json(insights);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve brain insights" });
  }
});

// 3. GET /api/brain/training-status
router.get('/training-status', async (req, res) => {
  try {
    await seedOnDemand();
    const runs = getTrainingRuns();
    // Sort so most recent is first
    const sortedRuns = [...runs].sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
    res.json(sortedRuns);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve training status" });
  }
});

// 4. POST /api/brain/retrain
router.post('/retrain', async (req, res) => {
  try {
    const isIncremental = req.body.isIncremental !== false; // defaults to true
    
    // Trigger core retraining
    const resultRun = await triggerBrainTraining(isIncremental);
    
    // Automatically recalculate evolutionary meta patterns, validations, and dynamic score index
    runMetaPatternAggregation();
    validateBrainPatterns();
    calculateBrainScore();

    res.json({
      success: true,
      message: `${isIncremental ? "Incremental" : "Full cold"} neural retraining successfully completed.`,
      run: resultRun
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err.message || "Failed to execute brain retraining run"
    });
  }
});

// 5. GET /api/brain/score
router.get('/score', async (req, res) => {
  try {
    await seedOnDemand();
    let scores = getBrainScores();
    if (scores.length === 0) {
      calculateBrainScore();
      scores = getBrainScores();
    }
    // K4 — DULU: bila tidak ada skor, kembalikan objek karangan
    // (accuracy 94.2, confidence 84.5, freshness 100, drift 5.8,
    // health 93.1). Sekarang: 503 jujur — belum ada data untuk diukur.
    if (scores.length === 0 || !scores[0]) {
      return res.status(503).json({
        success: false,
        error: 'INSUFFICIENT_DATA',
        message: 'Belum ada data skor brain: belum ada pola/validasi yang bisa diukur. Jalankan retraining setelah ada data nyata.'
      });
    }
    res.json(scores[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve brain scoring metrics" });
  }
});

// 6. GET /api/brain/meta-patterns
router.get('/meta-patterns', async (req, res) => {
  try {
    await seedOnDemand();
    const meta = getMetaPatterns();
    res.json(meta);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve brain meta patterns" });
  }
});

// 7. GET /api/brain/validations
router.get('/validations', async (req, res) => {
  try {
    await seedOnDemand();
    const validations = getPatternValidations();
    res.json(validations);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve pattern validations" });
  }
});

// 8. GET /api/brain/knowledge-graph
router.get('/knowledge-graph', async (req, res) => {
  try {
    await seedOnDemand();
    const nodes = getBrainNodes();
    const relationships = getBrainRelationships();
    res.json({ nodes, relationships });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve knowledge graph structures" });
  }
});

// 9. GET /api/brain/creator-profile
router.get('/creator-profile', async (req, res) => {
  try {
    await seedOnDemand();
    const profile = getCreatorBehaviorPatterns();
    res.json(profile);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve creator behavioral profiles" });
  }
});

// 10. GET /api/brain/decision-history
router.get('/decision-history', async (req, res) => {
  try {
    await seedOnDemand();
    const decisions = getCreatorDecisions();
    res.json(decisions);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve creator decision history" });
  }
});

export default router;
