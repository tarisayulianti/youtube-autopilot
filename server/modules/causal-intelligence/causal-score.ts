import { getCausalDB, saveCausalDB } from "./causal-db";
import { getRealityDB } from "../reality-validation/reality-db";
import { CausalScore } from "./causal-types";

/**
 * Calculates and persists the global Causal Score matrix.
 */
export function calculateCausalScore(): CausalScore {
  const causalDb = getCausalDB();
  const realityDb = getRealityDB();

  const activeHypotheses = causalDb.causal_hypotheses.filter(h => h.status !== 'rejected');
  const totalHypCount = causalDb.causal_hypotheses.length;

  // 1. Calculate overall confidence
  // HONESTY (Worker 7): tanpa hipotesis aktif, confidence tidak terukur (null), bukan 91.5.
  let overallCausalConfidence: number | null = null;
  if (activeHypotheses.length > 0) {
    const sumConf = activeHypotheses.reduce((sum, h) => sum + h.confidence, 0);
    overallCausalConfidence = Math.round((sumConf / activeHypotheses.length) * 10) / 10;
  }

  // 2. Count distinct evidence points
  let evidenceCount = 0; // HONESTY (Worker 7): baseline 18 karangan dihapus; hanya bukti nyata yang dihitung.
  causalDb.causal_hypotheses.forEach(h => {
    evidenceCount += h.supportEvidenceCount;
  });
  causalDb.causal_relationships.forEach(r => {
    evidenceCount += r.evidenceSources.length;
  });

  // 3. Validation success rate
  // HONESTY (Worker 7): tanpa validasi tersimpan, success rate tidak terukur (null), bukan 92.0.
  let overallValidationSuccessRate: number | null = null;
  const validations = causalDb.causal_validations || [];
  if (validations.length > 0) {
    const sumSuccess = validations.reduce((sum, v) => sum + v.successRate, 0);
    overallValidationSuccessRate = Math.round((sumSuccess / validations.length) * 10) / 10;
  }

  // 4. Drift Severity lookup
  let driftSeverity: 'None' | 'Low' | 'Medium' | 'High' = 'None';
  const realityDrifts = realityDb.drift_events || [];
  const activeDriftSeverities = realityDrifts.map(d => d.driftSeverity.toLowerCase());

  if (activeDriftSeverities.includes('high')) {
    driftSeverity = 'High';
  } else if (activeDriftSeverities.includes('medium')) {
    driftSeverity = 'Medium';
  } else if (activeDriftSeverities.includes('low')) {
    driftSeverity = 'Low';
  }

  // 5. Calculate temporal stability based on confidence scores dispersion
  // HONESTY (Worker 7): tanpa hipotesis, stabilitas temporal tidak terukur (null), bukan 95.5.
  let temporalStability: number | null = null;
  if (totalHypCount > 0) {
    const rejectedCount = causalDb.causal_hypotheses.filter(h => h.status === 'rejected').length;
    const rejectRatio = rejectedCount / totalHypCount;
    temporalStability = Math.round((1.0 - rejectRatio) * 100 * 10) / 10;
  }

  const newScore: CausalScore = {
    id: `sc-auto-${Date.now()}`,
    overallCausalConfidence,
    overallValidationSuccessRate,
    driftSeverity,
    evidenceCount,
    temporalStability,
    timestamp: new Date().toISOString()
  };

  causalDb.causal_scores.unshift(newScore);
  // Bound history
  if (causalDb.causal_scores.length > 50) {
    causalDb.causal_scores.pop();
  }

  saveCausalDB(causalDb);

  return newScore;
}
