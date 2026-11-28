import { ForecastHistoryRecord } from './business-db.js';

// TIDAK ADA sumber data nyata untuk membuat proyeksi (tidak ada riwayat
// revenue/views/subscriber nyata). Sebelumnya fungsi ini mengembalikan 5
// proyeksi hardcode karangan (30 hari: revenue expected 7200, views 1,3jt;
// 180 hari: subscribers bestCase 180000, dst) dan menyimpannya ke DB.
// Sampai ada sumber data nyata, kembalikan null dan jangan simpan apa pun.
export function generateBusinessForecasts(): ForecastHistoryRecord | null {
  return null;
}
