import { SimulationPrediction } from './simulation-types.js';
import { getLearningBrainDB, saveLearningBrainDB } from '../../learning-brain/learning-db.js';
import { getTwinScores, saveTwinScores } from '../twin-db.js';

export interface RiskMatrixItem {
  riskFactor: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  likelihood: string;
  // null = tidak ada data untuk mengukur dampak (bukan 42/28/54 karangan).
  impactScore: number | null;
}

export interface SimulationScoreReport {
  // null = akurasi simulasi tidak pernah diukur (bukan 90 + ... karangan).
  accuracyEstimate: number | null; // e.g. 92.4%
  // null = gap CTR tidak terukur.
  opportunityGapEstimate: number | null; // e.g. 31.8%
  learningImpactEstimate: string; // descriptive
  riskMatrix: RiskMatrixItem[];
}

export function evaluateSimulationScore(
  original: SimulationPrediction,
  best: SimulationPrediction
): SimulationScoreReport {

  // 1. Accuracy estimate: TIDAK ADA pengukuran akurasi simulasi vs kenyataan → null.
  const accuracyEstimate: number | null = null;

  // 2. Opportunity gap estimate: compare the best expected CTR vs original CTR (null bila CTR tak terukur).
  const ctrDelta = (best.ctr !== null && original.ctr !== null) ? best.ctr - original.ctr : null;
  const rawGap = (ctrDelta !== null && original.ctr !== null && original.ctr > 0) ? (ctrDelta / original.ctr) * 100 : null;
  const opportunityGapEstimate = rawGap === null ? null : parseFloat(Math.max(0, rawGap).toFixed(1));

  // 3. Risk production matrix — impact tidak terukur → null.
  const riskMatrix: RiskMatrixItem[] = [
    {
      riskFactor: 'Severe clickbait titles triggering high negative audience aversion',
      severity: 'MEDIUM',
      likelihood: 'Low likelihood due to high educational target weights',
      impactScore: null
    },
    {
      riskFactor: 'Format fatigue / Tutorial saturation drift over sequential upload logs',
      severity: 'LOW',
      likelihood: 'Moderate if weekly schedule continues unchanged',
      impactScore: null
    },
    {
      riskFactor: 'Off-hours push delays leading to long initial traction deficits',
      severity: 'MEDIUM',
      likelihood: 'Low likelihood if UTC midnight launches are avoided',
      impactScore: null
    }
  ];

  const learningImpactEstimate = opportunityGapEstimate === null
    ? `The Counterfactual Engine could not measure an incremental CTR gain opportunity (no historical CTR baseline). Fed back ${riskMatrix.length} new structural rules into memory schemas.`
    : `The Counterfactual Engine estimated an incremental CTR gain opportunity of +${opportunityGapEstimate}%. Fed back ${riskMatrix.length} new structural rules into memory schemas.`;

  return {
    accuracyEstimate,
    opportunityGapEstimate,
    learningImpactEstimate,
    riskMatrix
  };
}

/**
 * feedSimulationsIntoLearningLoop
 * Seamlessly integrates simulation telemetry into:
 *  - brain_patterns
 *  - brain_meta_patterns
 *  - creator_decisions
 *  - channel_twin_scores
 */
export function feedSimulationsIntoLearningLoop(
  originalTitle: string,
  bestTitle: string,
  gapPercent: number | null,
  accuracyEst: number | null
): void {
  // Hasil simulasi yang tidak terukur (gap/akurasi null) TIDAK dimasukkan ke
  // learning loop sebagai "aturan tervalidasi" — itu mengarang data belajar.
  if (gapPercent === null || accuracyEst === null) {
    return;
  }
  try {
    const brainDB = getLearningBrainDB();

    // A. Append a pattern reinforcement to brain_patterns
    if (!brainDB.brain_patterns) brainDB.brain_patterns = [];
    const newPatternId = 'pat-sim-' + Date.now();
    brainDB.brain_patterns.push({
      patternId: newPatternId,
      title: `Simulated Counterfactual Title Optimization Rules`,
      description: `Discovered optimization rule shifting from "${originalTitle}" to "${bestTitle}" yielding a calculated opportunity delta gap of +${gapPercent}%.`,
      category: 'Simulations',
      frequencyCount: 1,
      confidenceScore: Math.round(accuracyEst),
      impactScore: Math.round(gapPercent),
      // Aturan dari SIMULASI, bukan dari pengukuran nyata → tidak tervalidasi.
      isRuleValidated: false,
      createdAt: new Date().toISOString()
    } as any);

    // B. Append meta patterns
    if (!brainDB.brain_meta_patterns) brainDB.brain_meta_patterns = [];
    brainDB.brain_meta_patterns.push({
      metaId: 'm-pat-' + Date.now(),
      title: `Tactical Layout Blueprint Delta`,
      description: `Auto-calibrated design rules through 100 combination permutations. Succeeded with target accuracy weight estimated at ${accuracyEst}%.`,
      patternsIncludedCount: 1,
      accumulatedConfidence: Math.round(accuracyEst),
      structuralImpactScore: Math.round(gapPercent)
    } as any);

    // C. Append creator decisions logs
    if (!brainDB.creator_decisions) brainDB.creator_decisions = [];
    brainDB.creator_decisions.unshift({
      decisionId: 'dec-sim-' + Date.now(),
      recommendationId: 'rec-sim-auto',
      title: originalTitle,
      creatorChoice: 'Modified',
      brainSuggestion: bestTitle,
      winner: 'brain',
      accuracyDelta: parseFloat(gapPercent.toFixed(1)),
      decidedAt: new Date().toISOString()
    } as any);

    // Keep logs small and performant in memory DB
    if (brainDB.creator_decisions.length > 50) {
      brainDB.creator_decisions.pop();
    }

    saveLearningBrainDB(brainDB);

    // D. Update channel_twin_scores with dynamic boost reflecting simulations
    const scores = getTwinScores();
    if (scores.length > 0) {
      const active = scores[0];
      if (active.accuracy !== null) {
        active.accuracy = parseFloat(Math.min(99.0, active.accuracy + 0.1).toFixed(1));
      }
      if (active.predictionQuality !== null) {
        active.predictionQuality = parseFloat(Math.min(99.0, active.predictionQuality + 0.2).toFixed(1));
      }
      const measured = [active.accuracy, active.freshness, active.consistency, active.predictionQuality]
        .filter((s): s is number => s !== null);
      active.twinHealthScore = measured.length > 0
        ? Math.round(measured.reduce((a, b) => a + b, 0) / measured.length)
        : null;
      saveTwinScores([active]);
    }
  } catch (err) {
    console.warn("Failed to inject loop feedback gracefully", err);
  }
}
