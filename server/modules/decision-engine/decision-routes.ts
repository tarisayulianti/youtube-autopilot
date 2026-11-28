import { Router } from 'express';
import { getDecisionEngineHealth, setActiveCandidate } from './decision-health.js';
import {
  getDecisionCandidates,
  getDecisionResults,
  getDecisionHistory,
  getDecisionResultByCandidateId,
  addDecisionHistory,
  saveDecisionResult
} from './decision-db.js';
import { evaluateDecisionCandidate, rankCandidates } from './decision-engine.js';
import { generateABTestRecommendations } from './abtest-engine.js';

const router = Router();

/**
 * GET /api/decision/health
 */
router.get('/health', (req, res) => {
  try {
    const health = getDecisionEngineHealth();
    res.json(health);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/decision/candidates
 * Returns list of candidates or top ranked candidates
 */
router.get('/candidates', (req, res) => {
  try {
    const candidates = getDecisionCandidates();
    const ranked = rankCandidates(20);
    res.json({
      success: true,
      totalCount: candidates.length,
      candidates,
      rankedTopCandidates: ranked
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/decision/results
 * Returns detailed decision results
 */
router.get('/results', (req, res) => {
  try {
    const candidateId = req.query.candidateId as string;
    if (candidateId) {
      const result = getDecisionResultByCandidateId(candidateId);
      if (!result) {
        return res.status(404).json({ success: false, error: 'Candidate decision result not found' });
      }
      return res.json({ success: true, result });
    }
    const results = getDecisionResults();
    res.json({ success: true, count: results.length, results });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/decision/evaluate
 * Evaluates a candidate input
 */
router.post('/evaluate', async (req, res) => {
  try {
    const { candidateInput, topic, targetKeywords, jobId } = req.body;
    const inputPayload = candidateInput || {
      candidateId: `cand-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      jobId,
      topic: topic || 'Autonomous AI Architectures',
      targetKeywords: targetKeywords || ['AI', 'Architecture', 'Engineering'],
      trendScore: 85
    };

    setActiveCandidate(inputPayload.candidateId);
    const result = await evaluateDecisionCandidate(inputPayload);
    setActiveCandidate(null);

    // Data riwayat belum cukup untuk prediksi jujur (model T4) → 503, bukan angka karangan.
    if (result === null) {
      return res.status(503).json({
        success: false,
        error: 'INSUFFICIENT_DATA',
        message: 'Belum ada data riwayat video yang cukup untuk membuat prediksi. Sinkronkan channel YouTube atau unggah video terlebih dahulu (minimal 3 video dengan views).'
      });
    }

    res.json({ success: true, result });
  } catch (err: any) {
    setActiveCandidate(null);
    console.error('[Decision API Evaluate Error]', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/decision/regenerate
 * Trigger targeted component regeneration
 */
router.post('/regenerate', async (req, res) => {
  try {
    const { candidateId, targetComponent } = req.body;
    if (!candidateId) {
      return res.status(400).json({ success: false, error: 'candidateId is required' });
    }

    const existingResult = getDecisionResultByCandidateId(candidateId);
    if (!existingResult) {
      return res.status(404).json({ success: false, error: 'Candidate result not found' });
    }

    addDecisionHistory(
      candidateId,
      'REGENERATION_REQUEST',
      'REGENERATING',
      `Targeted component regeneration triggered for: ${targetComponent || 'all weak assets'}.`,
      'INFO'
    );

    // Re-evaluate candidate with updated inputs
    const updatedInput = {
      ...(existingResult.evaluationDetails?.input || {}),
      candidateId,
      topic: existingResult.evaluationDetails?.topic || 'AI Innovation'
    };

    const newResult = await evaluateDecisionCandidate(updatedInput);

    // Data riwayat belum cukup untuk prediksi jujur (model T4) → 503.
    if (newResult === null) {
      return res.status(503).json({
        success: false,
        error: 'INSUFFICIENT_DATA',
        message: 'Belum ada data riwayat video yang cukup untuk membuat prediksi. Sinkronkan channel YouTube atau unggah video terlebih dahulu (minimal 3 video dengan views).'
      });
    }

    res.json({
      success: true,
      message: `Regeneration executed for candidate ${candidateId}`,
      targetComponent,
      result: newResult
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/decision/abtest
 * Generates A/B test setup for candidate
 */
router.post('/abtest', (req, res) => {
  try {
    const { candidateId } = req.body;
    const result = getDecisionResultByCandidateId(candidateId);
    if (!result) {
      return res.status(404).json({ success: false, error: 'Candidate result not found' });
    }

    const abTest = generateABTestRecommendations(
      {
        candidateId,
        topic: result.evaluationDetails?.topic || 'AI Innovation',
        seo: result.evaluationDetails?.seo
      },
      result.strategy
    );

    res.json({ success: true, abTest });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/decision/history
 * Returns audit timeline log entries
 */
router.get('/history', (req, res) => {
  try {
    const history = getDecisionHistory();
    res.json({ success: true, count: history.length, history });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
