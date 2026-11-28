import { ExpenseHistoryRecord } from './business-db.js';

export interface DetailedCostAnalysis extends ExpenseHistoryRecord {
  estimatedFutureCostUSD: number;
}

// TIDAK ADA sumber data biaya nyata di app ini. Sebelumnya fungsi ini
// mengembalikan angka hardcode karangan (totalExpenseUSD 800, dst) dan
// menyimpannya ke DB. Sampai ada sumber data nyata, kembalikan null dan
// jangan simpan apa pun.
export function calculateCostMetrics(): DetailedCostAnalysis | null {
  return null;
}
