import { getDecisionResults, getDecisionCandidates } from './decision-db.js';

const startTime = Date.now();
let activeCandidate: string | null = null;

export function setActiveCandidate(candidateId: string | null): void {
  activeCandidate = candidateId;
}

export function getDecisionEngineHealth() {
  const results = getDecisionResults();
  const candidates = getDecisionCandidates();

  const totalEvaluated = results.length;
  const pendingQueue = candidates.filter((c) => c.status === 'EVALUATING' || c.status === 'PENDING').length;

  let sumConfidence = 0;
  let confidenceCount = 0;
  results.forEach((r) => {
    if (typeof r.confidence?.confidenceScore === 'number') {
      sumConfidence += r.confidence.confidenceScore;
      confidenceCount++;
    }
  });

  // null = belum ada hasil evaluasi dengan confidence terukur (bukan 84.5 karangan).
  const avgConfidence = confidenceCount > 0 ? Number((sumConfidence / confidenceCount).toFixed(1)) : null;

  const uptimeSec = Math.floor((Date.now() - startTime) / 1000);

  let status: 'Running' | 'Idle' | 'Processing' = 'Idle';
  if (activeCandidate) {
    status = 'Processing';
  } else if (uptimeSec > 0) {
    status = 'Running';
  }

  return {
    success: true,
    engineStatus: 'HEALTHY',
    status,
    currentCandidate: activeCandidate,
    queueSize: pendingQueue,
    // null = tidak ada data waktu/akurasinya (bukan 145 ms / 91.2% karangan).
    averageDecisionTimeMs: null,
    averageConfidence: avgConfidence,
    averagePredictionAccuracy: null, // belum ada backtest prediksi vs aktual yang terukur
    engineUptimeSec: uptimeSec,
    totalCandidatesEvaluated: totalEvaluated
  };
}
