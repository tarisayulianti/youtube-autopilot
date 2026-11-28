import { UploadStrategyRecommendation } from './strategy-db.js';

// Strategi jadwal upload.
// Sebelumnya rekomendasi hardcode (Hybrid, 5x/minggu, 40% Shorts / 60%
// long-form, jendela tayang "Tuesday 14:00 EST" dst., dampak "+24.5%
// subscriber conversion") tanpa sumber data jam tayang, rasio format,
// maupun kecepatan subscriber apa pun. Tidak ada analitik per jam tayang
// atau per format di DB, sehingga rekomendasi TIDAK BISA dihitung secara
// jujur. Fungsi ini mengembalikan null (belum ada data) sampai ada data
// performa per jam tayang / per format yang nyata. JANGAN isi angka
// karangan di sini.
export function calculateUploadStrategy(): UploadStrategyRecommendation | null {
  return null;
}
