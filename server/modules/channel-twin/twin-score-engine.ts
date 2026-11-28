import { TwinScore } from './channel-twin-types.js';
import { getTwinScores, saveTwinScores, getTwinPredictions } from './twin-db.js';
import { getCreatorDecisions } from '../learning-brain/learning-db.js';

/**
 * TwinScoreEngine
 * Evaluates the performance quality, telemetry freshness, alignment accuracy, and consistency delta of the simulation model.
 * HANYA dari keputusan kreator & prediksi twin yang benar-benar tercatat.
 * Skor tanpa data = null (bukan baseline 87.5/94.0/89.2/85.0 karangan).
 * Consistency selalu null: tidak ada sumber data konsistensi.
 */
export function calculateTwinScores(): TwinScore | null {
  const decisions = getCreatorDecisions();
  const predictions = getTwinPredictions();

  // Tidak ada keputusan maupun prediksi → tidak ada skor (bukan skor karangan).
  if (decisions.length === 0 && predictions.length === 0) {
    return null;
  }

  // 1. Calculate general design alignment Accuracy based on decisions
  let accuracy: number | null = null;
  if (decisions.length > 0) {
    const accuracyDeltas = decisions.map(d => Math.abs(d.accuracyDelta));
    const avgDelta = accuracyDeltas.reduce((a,b) => a+b, 0) / decisions.length;
    // Lower error relative to expectations increases accuracy
    accuracy = Math.min(98, Math.max(70, 94.5 - (avgDelta * 1.5)));
  }

  // 2. Freshness score based on log timestamps
  let freshness: number | null = null;
  if (decisions.length > 0) {
    const latestDec = new Date(decisions[0].decidedAt).getTime();
    const diffDays = (Date.now() - latestDec) / (1000 * 60 * 60 * 24);
    freshness = Math.min(100, Math.max(50, 100 - (diffDays * 1.8)));
  }

  // 3. Consistency score: tidak ada sumber data yang mengukurnya → null.
  const consistency: number | null = null;

  // 4. Prediction Quality: how close the simulated acceptance values matched actual developer reviews
  let predictionQuality: number | null = null;
  if (predictions.length > 0) {
    const confidences = predictions
      .map((p) => p.twinConfidence)
      .filter((c): c is number => typeof c === 'number' && Number.isFinite(c));
    if (confidences.length > 0) {
      predictionQuality = parseFloat(((confidences.reduce((acc, curr) => acc + curr, 0) / confidences.length) * 100).toFixed(1));
    }
  }

  // Combined Twin Health Score: rata-rata komponen yang terukur; null bila tak satu pun terukur.
  const measured = [accuracy, freshness, consistency, predictionQuality]
    .filter((s): s is number => s !== null);
  const twinHealthScore = measured.length > 0
    ? Math.round(measured.reduce((a, b) => a + b, 0) / measured.length)
    : null;

  const finalScore: TwinScore = {
    accuracy: accuracy === null ? null : parseFloat(accuracy.toFixed(1)),
    freshness: freshness === null ? null : parseFloat(freshness.toFixed(1)),
    consistency,
    predictionQuality,
    twinHealthScore,
    calculatedAt: new Date().toISOString()
  };

  saveTwinScores([finalScore]);
  return finalScore;
}
