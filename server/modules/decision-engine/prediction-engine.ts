import { CandidateInputPayload, CandidateEvaluationResult } from './candidate-evaluator.js';
import { buildHistoricalEstimate } from '../youtube/prediction-model.js';
import { getDB } from '../../db.js';

export interface PredictionMetric {
  // null = tidak ada dasar historis untuk metrik ini (bukan 0, bukan karangan).
  expected: number | null;
  minimum: number | null;
  maximum: number | null;
  // 'IQR' = rentang antarkuartil riwayat; '—' = tidak ada data.
  confidenceInterval: string;
}

export interface DecisionPredictionResult {
  candidateId: string;
  predictedAt: string;
  // Jumlah video riwayat yang dipakai sebagai sampel (model T4).
  sampleSize: number;
  sampleScope: 'category' | 'channel';
  // Penjelasan rumus dalam Bahasa Indonesia (dari model T4).
  method: string;
  expectedViews: PredictionMetric;
  expectedCTR: PredictionMetric;          // in %
  expectedRetention: PredictionMetric;    // in %
  expectedWatchTime: PredictionMetric;    // in minutes
  expectedRPM: PredictionMetric;          // in USD $
  expectedRevenue: PredictionMetric;      // in USD $
  expectedSubscriberGrowth: PredictionMetric;
  expectedEngagement: PredictionMetric;   // in %
  expectedComments: PredictionMetric;
  expectedShares: PredictionMetric;
  expectedImpressionGrowth: PredictionMetric; // in %
}

/** Metrik tanpa dasar historis: semua field null, bukan angka karangan. */
function nullMetric(): PredictionMetric {
  return { expected: null, minimum: null, maximum: null, confidenceInterval: '—' };
}

/**
 * PREDICTION ENGINE (model T4 — jujur)
 * Estimasi performa kandidat HANYA dari median + rentang antarkuartil (IQR)
 * riwayat video channel sendiri (buildHistoricalEstimate). Tidak ada rumus
 * skor, tidak ada bonus kata kunci, tidak ada Math.random, tidak ada klaim
 * "95% confidence interval". Metrik tanpa dasar historis (retensi, RPM,
 * revenue, subscriber, komentar, share, impression growth) = null.
 * Mengembalikan null bila data riwayat belum cukup (< 3 video usable).
 */
export function predictCandidatePerformance(
  input: CandidateInputPayload,
  _evaluation: CandidateEvaluationResult
): DecisionPredictionResult | null {
  const db = getDB() as any;
  const videos = (db?.videos || []) as Parameters<typeof buildHistoricalEstimate>[0];
  const estimate = buildHistoricalEstimate(videos, input.category || '');

  // Catatan TS: cek eksplisit `=== true` agar narrowing discriminated union bekerja.
  if (estimate.insufficientData === true) {
    return null;
  }

  const viewsMetric: PredictionMetric = {
    expected: estimate.predictedViews,
    minimum: estimate.viewsRangeLow,
    maximum: estimate.viewsRangeHigh,
    confidenceInterval: 'IQR'
  };

  const ctrMetric: PredictionMetric = {
    expected: estimate.predictedCtr,
    minimum: estimate.ctrRangeLow,
    maximum: estimate.ctrRangeHigh,
    confidenceInterval: 'IQR'
  };

  // Retensi: tidak ada data retensi per video di riwayat yang dipakai model
  // T4 untuk prediksi kandidat → null (bukan rumus dari skor).
  const retentionMetric: PredictionMetric = nullMetric();

  // Watch time T4 dalam detik (median views x median durasi tonton) → menit.
  const watchTimeMetric: PredictionMetric = estimate.predictedWatchTime === null
    ? nullMetric()
    : {
        expected: Math.round((estimate.predictedWatchTime / 60) * 10) / 10,
        minimum: null,
        maximum: null,
        confidenceInterval: 'IQR'
      };

  // RPM, revenue, subscriber growth: tidak ada data historisnya → null.
  const rpmMetric: PredictionMetric = nullMetric();
  const revenueMetric: PredictionMetric = nullMetric();
  const subMetric: PredictionMetric = nullMetric();

  // Engagement: median (likes+comments+shares)/views riwayat; tanpa rentang IQR.
  const engagementMetric: PredictionMetric = estimate.predictedEngagement === null
    ? nullMetric()
    : {
        expected: estimate.predictedEngagement,
        minimum: null,
        maximum: null,
        confidenceInterval: 'IQR'
      };

  // Komentar, share, impression growth: tidak ada data historisnya → null.
  const commentsMetric: PredictionMetric = nullMetric();
  const sharesMetric: PredictionMetric = nullMetric();
  const impressionGrowthMetric: PredictionMetric = nullMetric();

  return {
    candidateId: input.candidateId,
    predictedAt: new Date().toISOString(),
    sampleSize: estimate.sampleSize,
    sampleScope: estimate.sampleScope,
    method: estimate.method,
    expectedViews: viewsMetric,
    expectedCTR: ctrMetric,
    expectedRetention: retentionMetric,
    expectedWatchTime: watchTimeMetric,
    expectedRPM: rpmMetric,
    expectedRevenue: revenueMetric,
    expectedSubscriberGrowth: subMetric,
    expectedEngagement: engagementMetric,
    expectedComments: commentsMetric,
    expectedShares: sharesMetric,
    expectedImpressionGrowth: impressionGrowthMetric
  };
}
