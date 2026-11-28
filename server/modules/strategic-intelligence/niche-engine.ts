import { NichePerformanceItem } from './strategy-db.js';
import { getDB } from '../../db.js';
import { median, MIN_SAMPLE_SIZE } from '../youtube/prediction-model.js';

// Performa per kategori (niche) HANYA dari riwayat video nyata (db.videos).
// Sebelumnya daftar 6 niche beserta videoCount, avgViews, avgCTR, avgRPM,
// totalRevenue, dan growthRate semuanya hardcode (mis. "AI & Automation
// Workflows" 18 video, $8.50 RPM, +28.4%) — tidak ada satu pun yang
// berasal dari data. Sekarang:
// - videoCount = jumlah video usable kategori itu; avgViews = rata-rata
//   views video kategori itu; avgCTR = median CTR video kategori itu.
// - avgRPM/totalRevenue = null (tidak ada data revenue); growthRate = null
//   (tidak ada data periode sebelumnya).
// - status/recommendation hanya peringkat RELATIF di dalam data sendiri:
//   kategori dengan avgViews tertinggi = BEST_PERFORMING / INCREASE,
//   sisanya STABLE / MAINTAIN. Bukan klaim pasar.
// - Bila video usable < 3 -> kembalikan [] (data belum cukup).
export function analyzeNichePerformance(): NichePerformanceItem[] {
  const db = getDB();
  const videos = db.videos || [];
  const usable = videos.filter(
    (v) => typeof v.views === 'number' && Number.isFinite(v.views) && (v.views as number) > 0
  );

  if (usable.length < MIN_SAMPLE_SIZE) {
    return [];
  }

  const byCategory = new Map<string, typeof usable>();
  for (const v of usable) {
    const key = v.category || 'Tanpa kategori';
    const list = byCategory.get(key) || [];
    list.push(v);
    byCategory.set(key, list);
  }

  let topName: string | null = null;
  let topAvgViews = -1;
  const items: NichePerformanceItem[] = [];
  for (const [nicheName, list] of byCategory) {
    const avgViews = Math.round(
      list.reduce((sum, v) => sum + (v.views as number), 0) / list.length
    );
    const ctrs = list
      .map((v) => v.ctr)
      .filter((n): n is number => typeof n === 'number' && Number.isFinite(n));
    const ctrMedian = median(ctrs);
    if (avgViews > topAvgViews) {
      topAvgViews = avgViews;
      topName = nicheName;
    }
    items.push({
      nicheName,
      videoCount: list.length,
      avgViews,
      avgCTR: ctrMedian === null ? null : Math.round(ctrMedian * 10) / 10,
      avgRPM: null, // tidak ada data revenue per kategori
      totalRevenue: null, // tidak ada data revenue per kategori
      status: 'STABLE',
      recommendation: 'MAINTAIN',
      growthRate: null // tidak ada data periode sebelumnya
    });
  }

  // Peringkat relatif di dalam data sendiri (bukan klaim pasar).
  for (const item of items) {
    if (item.nicheName === topName) {
      item.status = 'BEST_PERFORMING';
      item.recommendation = 'INCREASE';
    }
  }

  return items;
}
