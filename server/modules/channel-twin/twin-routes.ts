import { Router } from 'express';
import {
  getTwinProfiles,
  getTwinPreferences,
  getTwinScores,
  getTwinPredictions,
  saveTwinPredictions
} from './twin-db.js';
import { synchronizeChannelTwin } from './channel-twin-engine.js';
import { calculateTwinScores } from './twin-score-engine.js';
import { ChannelTwinPrediction } from './channel-twin-types.js';
import { buildHistoricalEstimate } from '../youtube/prediction-model.js';
import { getDB } from '../../db.js';

const router = Router();

const INSUFFICIENT_TWIN_DATA = {
  success: false,
  error: 'INSUFFICIENT_DATA',
  message: 'Belum ada data perilaku kreator atau video yang cukup untuk membentuk Channel Twin. Sinkronkan channel YouTube atau catat keputusan kreator terlebih dahulu.'
};

// Automatically seed and setup on route startup
async function initTwinOnDemand() {
  const profiles = getTwinProfiles();
  if (profiles.length === 0) {
    synchronizeChannelTwin();
    calculateTwinScores();
  }
}

// 1. GET /api/channel-twin/profile
router.get('/profile', async (req, res) => {
  try {
    await initTwinOnDemand();
    const profiles = getTwinProfiles();
    if (!profiles[0]) {
      return res.status(503).json(INSUFFICIENT_TWIN_DATA);
    }
    res.json(profiles[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve twin profile" });
  }
});

// 2. GET /api/channel-twin/preferences
router.get('/preferences', async (req, res) => {
  try {
    await initTwinOnDemand();
    const profiles = getTwinProfiles();
    if (!profiles[0]) {
      return res.status(503).json(INSUFFICIENT_TWIN_DATA);
    }
    res.json(profiles[0]?.preferences || null);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve twin preferences" });
  }
});

// 3. GET /api/channel-twin/scores
router.get('/scores', async (req, res) => {
  try {
    await initTwinOnDemand();
    const scores = getTwinScores();
    if (!scores[0]) {
      return res.status(503).json(INSUFFICIENT_TWIN_DATA);
    }
    res.json(scores[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve twin health metrics" });
  }
});

// 4. GET /api/channel-twin/predictions
router.get('/predictions', async (req, res) => {
  try {
    await initTwinOnDemand();
    const predictions = getTwinPredictions();
    res.json(predictions);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve predictive sandbox logs" });
  }
});

// 5. POST /api/channel-twin/predict
router.post('/predict', async (req, res) => {
  try {
    await initTwinOnDemand();
    const { title, topic, thumbnailStyle, publishTime } = req.body;

    if (!title || !topic || !thumbnailStyle || !publishTime) {
      return res.status(400).json({ error: "Missing required simulation input parameters: title, topic, thumbnailStyle, publishTime" });
    }

    const profiles = getTwinProfiles();
    const profile = profiles[0];
    if (!profile) {
      return res.status(503).json(INSUFFICIENT_TWIN_DATA);
    }

    // Unpack tendencies for customized predictive heuristics
    const { creatorDna, riskProfile, publishingStyle, preferences } = profile;

    // A. Acceptance Probability base calculation
    let acceptScore = 0.50;

    // Check Topic affinity
    const topAff = preferences.topicPreferences.find(t => t.topic.toLowerCase() === topic.toLowerCase() || topic.toLowerCase().includes(t.topic.toLowerCase()));
    if (topAff) {
      acceptScore += (topAff.affinity - 0.5) * 0.40;
    } else {
      acceptScore -= 0.15; // Unfamiliar topics downweighted
    }

    // Check Thumbnail style affinity (null = tidak ada data afinitas untuk gaya ini).
    const thumbAff = preferences.thumbnailStyles.find(ts => ts.style.toLowerCase() === thumbnailStyle.toLowerCase() || thumbnailStyle.toLowerCase().includes(ts.style.toLowerCase()));
    if (thumbAff && thumbAff.affinity !== null) {
      acceptScore += (thumbAff.affinity - 0.5) * 0.30;
    }

    // Check Publishing Time Hour affinity
    const hourParsed = parseInt(publishTime.split(':')[0]) || 12;
    const hourAff = preferences.publishTimeAffinityList.find(h => h.hour === hourParsed);
    if (hourAff) {
      acceptScore += (hourAff.affinity - 0.5) * 0.20;
    }

    // Title Length conformity adjustments
    const idealLen = publishingStyle.avgTitleLength ?? 0;
    const lenDiff = Math.abs(title.length - idealLen);
    if (lenDiff < 10) {
      acceptScore += 0.08;
    } else if (lenDiff > 30) {
      acceptScore -= 0.12;
    }

    // Numeric usage checks
    const hasNumbers = /\d+/.test(title);
    const numericRatio = publishingStyle.numericTitleUsageRatio;
    if (hasNumbers && numericRatio !== null && numericRatio > 0.5) {
      acceptScore += 0.05;
    } else if (!hasNumbers && numericRatio !== null && numericRatio > 0.6) {
      acceptScore -= 0.05;
    }

    // Emotional wording (clickbait aversion checker)
    const emotionalWords = ['truth', 'losing', 'burnout', 'cold', 'secret', 'amazing', 'hype', 'fast', 'shocking', 'unbelievable'];
    const hasEmotional = emotionalWords.some(w => title.toLowerCase().includes(w));
    const eduTendency = creatorDna.educationalTendency;
    if (hasEmotional && eduTendency !== null && eduTendency > 0.8) {
      // Creator leans strictly educational, clickbait might cause rejection
      acceptScore -= 0.15;
    }

    // Bound output probability
    const acceptanceProbability = parseFloat(Math.min(0.98, Math.max(0.02, acceptScore)).toFixed(2));

    // B. CTR prediction dari median riwayat channel (model T4); null bila data belum cukup.
    // C. Retention: tidak ada prediksi retensi historis untuk kandidat → null.
    const db = getDB() as any;
    const estimate = buildHistoricalEstimate((db?.videos || []) as Parameters<typeof buildHistoricalEstimate>[0], '');
    const expectedCTR = estimate.insufficientData === true
      ? null
      : parseFloat(Math.min(15.0, Math.max(1.5, estimate.predictedCtr)).toFixed(1));
    const expectedRetention: number | null = null;

    // D. Model Confidence — null bila salah satu confidence tidak terukur.
    const twinConfidence = (creatorDna.confidenceScore !== null && riskProfile.confidenceScore !== null)
      ? parseFloat(((creatorDna.confidenceScore + riskProfile.confidenceScore) / 2).toFixed(2))
      : null;

    // E. Save to predictions database to keep history
    const predictions = getTwinPredictions();
    const newPrediction: ChannelTwinPrediction = {
      predictionId: 'pred-' + Date.now(),
      title,
      topic,
      thumbnailStyle,
      publishTime,
      acceptanceProbability,
      expectedCTR,
      expectedRetention,
      twinConfidence,
      generatedAt: new Date().toISOString()
    };

    predictions.unshift(newPrediction);
    // Keep list bounded for scalability (e.g. 50 recent runs in dev UI)
    if (predictions.length > 50) {
      predictions.pop();
    }
    saveTwinPredictions(predictions);

    // Re-evaluate twin score to dynamically update health metrics on new sandbox run
    calculateTwinScores();

    res.json(newPrediction);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Prediction simulation aborted" });
  }
});

// 6. POST /api/channel-twin/trigger-rebuild
router.post('/trigger-rebuild', async (req, res) => {
  try {
    const profile = synchronizeChannelTwin();
    const score = calculateTwinScores();
    if (!profile) {
      return res.status(503).json(INSUFFICIENT_TWIN_DATA);
    }
    res.json({ message: "Engine recalibrated successfully", profile, score });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to trigger complete recalculation" });
  }
});

// Patch D Counterfactual Simulation Engine Endpoints
import { executeSimulationWorkspace } from './simulation/counterfactual-engine.js';
import { getTwinSimulations, getTwinStrategyTests } from './simulation/simulation-db.js';

router.post('/simulation/run', async (req, res) => {
  try {
    const { title, topic, thumbnailStyle, publishTime, format, permutationLimit } = req.body;
    if (!title || !topic || !thumbnailStyle || !publishTime || !format) {
      return res.status(400).json({ error: "Missing required simulation input parameters: title, topic, thumbnailStyle, publishTime, format" });
    }
    const result = executeSimulationWorkspace(
      title,
      topic,
      thumbnailStyle,
      publishTime,
      format,
      permutationLimit || 25
    );
    // Tanpa profil twin / data riwayat, simulasi tidak bisa jalan → 503, bukan angka karangan.
    if (result === null) {
      return res.status(503).json({
        success: false,
        error: 'INSUFFICIENT_DATA',
        message: 'Belum ada data perilaku kreator atau video yang cukup untuk menjalankan simulasi. Sinkronkan channel YouTube terlebih dahulu.'
      });
    }
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Counterfactual simulation pipeline failed" });
  }
});

router.get('/simulation/history', async (req, res) => {
  try {
    const history = getTwinSimulations();
    res.json(history);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve simulation history" });
  }
});

router.get('/simulation/tests', async (req, res) => {
  try {
    const tests = getTwinStrategyTests();
    res.json(tests);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve strategy test logs" });
  }
});

export default router;
