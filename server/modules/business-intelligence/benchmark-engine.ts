import { BenchmarkHistoryRecord } from './business-db.js';

// TIDAK ADA sumber data pembanding nyata di app ini (tidak ada riwayat
// revenue/performa nyata untuk dibandingkan). Sebelumnya fungsi ini
// mengembalikan angka hardcode karangan (vsPreviousYearPct +240.0, video
// "terbaik" fiktif, dst) dan menyimpannya ke DB.
// Sampai ada sumber data nyata, kembalikan null dan jangan simpan apa pun.
export function calculatePerformanceBenchmarks(): BenchmarkHistoryRecord | null {
  return null;
}
