import { BusinessRecommendation } from './business-db.js';

// TIDAK ADA sumber data nyata untuk rekomendasi bisnis (tidak ada metrik
// revenue/CTR/biaya nyata yang bisa dianalisis). Sebelumnya fungsi ini
// mengembalikan 5 rekomendasi hardcode karangan (confidence 96/94,
// ROI "+1,627%", dst) dan menyimpannya ke DB.
// Sampai ada sumber data nyata, kembalikan null dan jangan simpan apa pun.
export function generateCEORecommendations(): BusinessRecommendation[] | null {
  return null;
}
