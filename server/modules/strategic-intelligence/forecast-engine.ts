import { GrowthForecast } from './strategy-db.js';

export interface LongTermForecast {
  period3Months: GrowthForecast;
  period6Months: GrowthForecast;
  period12Months: GrowthForecast;
  overallGrowthTrajectory: 'EXPONENTIAL' | 'STEADY' | 'PLATEAU' | 'VOLATILE';
  projectedChannelSize: string;
}

// Proyeksi jangka panjang (3/6/12 bulan).
// Sebelumnya seluruh angka hardcode (mis. 12 bulan: 22,5 juta views,
// $122.000 revenue, 260.000 subscriber, "Silver Play Button Tier") tanpa
// model maupun data yang mendasarinya — termasuk klaim trajectory
// 'EXPONENTIAL'. Tidak ada model jangka panjang yang jujur di modul ini:
// generateGrowthForecast hanya memproyeksikan 1 minggu–1 tahun dari
// performa saat ini dengan asumsi multiplier, dan basis revenue/subscriber-
// nya null. Fungsi ini mengembalikan null (belum ada data/model) sampai
// ada model jangka panjang yang diturunkan dari data nyata. JANGAN isi
// angka karangan di sini.
export function generateLongTermForecast(): LongTermForecast | null {
  return null;
}
