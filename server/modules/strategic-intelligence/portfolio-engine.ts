import { PortfolioAnalysis } from './strategy-db.js';
import { getDB } from '../../db.js';
import { MIN_SAMPLE_SIZE } from '../youtube/prediction-model.js';

// Alokasi portofolio konten.
// Sebelumnya 4 kategori beserta persentase, expectedReturnUSD, risk score
// 32, diversification score 88, dan health EXCELLENT semuanya hardcode.
// Sekarang hanya yang bisa diturunkan dari riwayat video nyata:
// - categories: kategori video usable, percentage = pangsa JUMLAH VIDEO
//   kategori itu dari seluruh video usable (bukan pangsa revenue).
// - riskLevel per kategori = 'UNKNOWN' (tidak ada data risiko).
// - expectedReturnUSD = null (tidak ada data revenue).
// - overallRiskScore / diversificationScore = null (tidak ada dasar hitung).
// - portfolioHealth: 'CONCENTRATED' bila hanya ada 1 kategori di riwayat,
//   'BALANCED' bila lebih dari 1 — pernyataan faktual soal konsentrasi,
//   bukan penilaian kualitas.
// Bila video usable < 3 -> return null (data belum cukup).
export function analyzePortfolioAllocation(): PortfolioAnalysis | null {
  const db = getDB();
  const videos = db.videos || [];
  const usable = videos.filter(
    (v) => typeof v.views === 'number' && Number.isFinite(v.views) && (v.views as number) > 0
  );

  if (usable.length < MIN_SAMPLE_SIZE) {
    return null;
  }

  const counts = new Map<string, number>();
  for (const v of usable) {
    const key = v.category || 'Tanpa kategori';
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  const categories = [...counts.entries()].map(([name, count]) => ({
    name,
    percentage: Math.round((count / usable.length) * 1000) / 10,
    riskLevel: 'UNKNOWN' as const,
    expectedReturnUSD: null as number | null
  }));

  return {
    categories,
    overallRiskScore: null, // tidak ada dasar hitung yang jujur
    diversificationScore: null, // tidak ada dasar hitung yang jujur
    portfolioHealth: categories.length <= 1 ? 'CONCENTRATED' : 'BALANCED'
  };
}
