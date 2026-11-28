import { getDecisionResults } from '../decision-engine/decision-db.js';

export interface CollectorSyncResult {
  collectedAt: string;
  processedCount: number;
  newMetricsCount: number;
  updatedMetricsCount: number;
  type: 'MANUAL' | 'SCHEDULED' | 'INCREMENTAL' | 'HISTORICAL_SYNC';
}

/**
 * METRICS COLLECTOR
 * Collects real performance data from published videos for model verification and learning.
 */
export async function collectActualPerformanceMetrics(
  syncType: 'MANUAL' | 'SCHEDULED' | 'INCREMENTAL' | 'HISTORICAL_SYNC' = 'MANUAL',
  specificCandidateId?: string
): Promise<CollectorSyncResult> {
  const startTime = Date.now();
  console.log(`[SELF LEARNING] Starting performance metrics collector (${syncType})...`);

  const decisionResults = specificCandidateId
    ? getDecisionResults().filter(r => r.candidateId === specificCandidateId)
    : getDecisionResults();

  // K4 (28 Nov 2026): kolektor ini DULU mengarang metrik "aktual" dengan
  // Math.random() di sekitar prediksi lalu MENYIMPANNYA sebagai data nyata —
  // itu memalsukan pembelajaran (akurasi dihitung dari angka karangan).
  // Tidak ada sumber analitik nyata yang terhubung di sini (tidak ada
  // panggilan YouTube Analytics API), jadi kolektor MENOLAK mengarang:
  // tidak ada baris baru yang ditulis sampai ada sumber data nyata.
  // TODO: sambungkan ke YouTube Analytics API (channel sudah terhubung)
  // dan isi metrik dari respons API, bukan dari prediksi.
  if (decisionResults.length > 0) {
    console.warn(
      `[SELF LEARNING] Collector refused to fabricate actuals for ${decisionResults.length} decision result(s): ` +
      'no real analytics source connected (INSUFFICIENT_DATA). Connect YouTube Analytics to enable learning.'
    );
  } else {
    console.log('[SELF LEARNING] Collector: no decision results to sync.');
  }

  console.log(`[SELF LEARNING] Collector sync completed in ${Date.now() - startTime}ms. Processed: 0, New: 0, Updated: 0 (fabrication refused)`);

  return {
    collectedAt: new Date().toISOString(),
    processedCount: 0,
    newMetricsCount: 0,
    updatedMetricsCount: 0,
    type: syncType
  };
}
