import { getRealityDB, saveRealityDB } from './reality-db.js';
import { ActualOutcome } from './reality-types.js';
import { getDB } from '../../db.js';
import { median } from '../youtube/prediction-model.js';

/**
 * outcome-collector
 * Menghitung outcome aktual dari video-video channel yang tersinkron
 * (median CTR, retensi, durasi tonton, views). TIDAK ada angka default,
 * TIDAK ada "wiggle" acak: metrik tanpa data nyata = null. Mengembalikan
 * null (dan tidak menyimpan apa pun) bila tidak ada satu pun video dengan
 * metrik yang bisa dipakai.
 */
export function collectActualOutcome(): ActualOutcome | null {
  const db = getRealityDB();
  const rootDb = getDB() as any;

  const videos = (rootDb.videos || []) as Array<{
    views?: number | null;
    ctr?: number | null;
    averageViewDuration?: number | null;
    averagePercentageViewed?: number | null;
  }>;

  const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

  const ctrs = videos.map((v) => v.ctr).filter(num);
  const retentions = videos.map((v) => v.averagePercentageViewed).filter(num);
  const durations = videos.map((v) => v.averageViewDuration).filter(num);
  const views = videos.map((v) => v.views).filter(num).filter((v) => v > 0);

  // Tidak ada satu pun metrik nyata → tidak ada outcome (bukan outcome karangan).
  if (ctrs.length === 0 && retentions.length === 0 && durations.length === 0 && views.length === 0) {
    return null;
  }

  const actualCTR = median(ctrs);
  const actualRetention = median(retentions);
  const actualWatchTime = median(durations);
  const actualViews = median(views);

  const outcome: ActualOutcome = {
    outcomeId: `outcome-${Date.now()}`,
    timestamp: new Date().toISOString(),
    actualCTR: actualCTR === null ? null : Math.round(actualCTR * 100) / 100,
    actualRetention: actualRetention === null ? null : Math.round(actualRetention * 100) / 100,
    actualWatchTime: actualWatchTime === null ? null : Math.round(actualWatchTime),
    // Tidak ada data subscriber gain / impressions per video di VideoData.
    actualSubscribers: null,
    actualViews: actualViews === null ? null : Math.round(actualViews),
    actualImpressions: null
  };

  db.actual_outcomes.unshift(outcome);
  if (db.actual_outcomes.length > 100) {
    db.actual_outcomes.pop();
  }

  saveRealityDB({ actual_outcomes: db.actual_outcomes });
  return outcome;
}
