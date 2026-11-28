import { MarketInsight } from './business-db.js';

// TIDAK ADA sumber data pasar nyata di app ini. Sebelumnya fungsi ini
// mengembalikan angka hardcode karangan (marketSharePct 14.8,
// opportunityScore 94, dst) dan menyimpannya ke DB.
// Sampai ada sumber data nyata, kembalikan null dan jangan simpan apa pun.
export function analyzeMarketDynamics(): MarketInsight | null {
  return null;
}
