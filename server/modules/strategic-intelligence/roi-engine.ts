import { ROIMetric } from './strategy-db.js';

// ROI per topik/format.
// Sebelumnya 4 baris ROI hardcode (mis. "AI Agent Architecture Blueprint"
// revenue $2.850, ROI 1627.3%) tanpa sumber biaya maupun revenue apa pun.
// Tidak ada data biaya produksi/render maupun revenue per video di DB,
// sehingga ROI TIDAK BISA dihitung secara jujur. Fungsi ini mengembalikan
// [] (belum ada data) sampai ada sumber biaya dan revenue per video yang
// nyata. JANGAN isi angka karangan di sini.
export function calculateROIMetrics(): ROIMetric[] {
  return [];
}
