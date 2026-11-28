import { ChannelPerformanceSummary, saveChannelKPI } from './strategy-db.js';
import { getDB } from '../../db.js';
import { buildHistoricalEstimate, median, MIN_SAMPLE_SIZE } from '../youtube/prediction-model.js';

// Analisis performa channel HANYA dari riwayat video nyata (db.videos).
// Sebelumnya fungsi ini memakai "Synthetic realistic baseline" hardcode
// (1.250.000 views, $6.062,50 revenue, 14.500 subs, dsb.) bila
// db.learningActualMetrics kosong — dan skor successRate 78.5,
// growthVelocity 14.2, consistencyScore 92, dsb. selalu hardcode.
// Semua itu sudah dihapus. Aturan sekarang:
// - Video usable = views berupa angka > 0 (sama seperti model T4).
// - Bila video usable < 3 -> return null dan TIDAK menyimpan snapshot apa pun.
// - Total views = jumlah views video usable; watchTime = jumlah
//   (views x averageViewDuration) tiap video; CTR/engagement = median
//   riwayat lewat model T4 (buildHistoricalEstimate), bukan rumus baru.
// - Revenue dan RPM = null: tidak ada data revenue di mana pun di DB.
// - growthVelocity = null: tidak ada snapshot periode sebelumnya.
// - Parameter `period` hanya label: angka-angka di sini adalah total
//   seluruh riwayat, BUKAN per-periode — penskalaan periode lama
//   (x0.25 / x3 / x12) adalah karangan dan sudah dihapus, karena riwayat
//   yang ada terlalu kecil untuk dipotong per periode secara jujur.
export function analyzeChannelPerformance(period: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY' = 'MONTHLY'): ChannelPerformanceSummary | null {
  const db = getDB();
  const videos = db.videos || [];
  const usable = videos.filter(
    (v) => typeof v.views === 'number' && Number.isFinite(v.views) && (v.views as number) > 0
  );

  if (usable.length < MIN_SAMPLE_SIZE) {
    // Data belum cukup — lebih baik tidak memberi angka daripada mengarang.
    return null;
  }

  // Median statistik riwayat dari model T4 (deterministik, tanpa random).
  // buildHistoricalEstimate memakai sampel seluruh channel bila kategori
  // yang diminta tidak punya >= 5 video; kategori '' selalu jatuh ke
  // scope channel.
  const estimate = buildHistoricalEstimate(videos, '');

  const totalViews = usable.reduce((sum, v) => sum + (v.views as number), 0);

  // Watch time nyata: jumlah (views x durasi tonton rata-rata) tiap video.
  // Video tanpa averageViewDuration tidak berkontribusi (bukan ditebak).
  const totalWatchTimeSeconds = usable.reduce((sum, v) => {
    if (typeof v.averageViewDuration === 'number' && Number.isFinite(v.averageViewDuration)) {
      return sum + (v.views as number) * (v.averageViewDuration as number);
    }
    return sum;
  }, 0);
  const watchTimeHours = Math.round((totalWatchTimeSeconds / 3600) * 10) / 10;

  // successRate: persentase video riwayat yang views-nya DI ATAS median
  // views riwayat. Definisi ini ditulis eksplisit agar bisa dicek ulang.
  const medianViews = median(usable.map((v) => v.views as number));
  const aboveMedian = medianViews === null
    ? 0
    : usable.filter((v) => (v.views as number) > medianViews).length;
  const successRate = Math.round((aboveMedian / usable.length) * 1000) / 10;

  // Retention: median averagePercentageViewed riwayat (data nyata).
  const retentionValues = usable
    .map((v) => v.averagePercentageViewed)
    .filter((n): n is number => typeof n === 'number' && Number.isFinite(n));
  const retentionMedian = median(retentionValues);
  const retention = retentionMedian === null ? null : Math.round(retentionMedian * 10) / 10;

  // Bila estimasi T4 insufficient (mis. tidak ada data CTR), CTR dan
  // engagement = null; total views/watchTime di atas tetap valid.
  // Catatan TS: cek eksplisit `=== true` agar narrowing discriminated
  // union bekerja di project ini (tsconfig tanpa strict).
  let ctr: number | null = null;
  let engagementRate: number | null = null;
  if (estimate.insufficientData === false) {
    ctr = estimate.predictedCtr;
    engagementRate = estimate.predictedEngagement;
  }

  const summary: ChannelPerformanceSummary = {
    period,
    analyzedAt: new Date().toISOString(),
    views: totalViews,
    watchTimeHours,
    subscribersGained: null, // tidak ada riwayat subscriber per periode
    revenue: null, // tidak ada data revenue di mana pun
    rpm: null, // tidak ada data revenue di mana pun
    ctr,
    retention,
    impressions: null, // tidak ada data impressions di riwayat video
    engagementRate,
    uploadsCount: usable.length,
    successRate,
    growthVelocity: null, // tidak ada snapshot periode sebelumnya
    consistencyScore: null, // tidak ada dasar hitung yang jujur
    revenueStabilityScore: null, // tidak ada data revenue
    audienceStabilityScore: null // tidak ada dasar hitung yang jujur
  };

  // Hanya simpan snapshot bila datanya nyata (fungsi ini sudah return null
  // lebih awal bila data tidak cukup, jadi tidak ada snapshot karangan).
  saveChannelKPI(summary);

  return summary;
}
