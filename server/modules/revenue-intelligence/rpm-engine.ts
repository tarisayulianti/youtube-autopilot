export interface RpmNicheAnalysis {
  niche: string;
  // K4 — null = belum ada data revenue nyata untuk niche ini.
  averageRpm: number | null;
  demandFactor: 'Low' | 'Medium' | 'High' | 'Premium';
  optimizedRpmProjected: number | null;
}

export interface RpmMetricsSummary {
  // K4 — null = belum ada data revenue (AdSense/YouTube Analytics
  // monetisasi) untuk menghitung RPM channel.
  currentChannelRpm: number | null;
  projectedRpmMitigated: number | null;
  nicheSpread: RpmNicheAnalysis[];
  isRpmStable: boolean | null;
}

/**
 * K4 — DULU: seluruh isi hardcode karangan (currentChannelRpm 8.85,
 * projectedRpmMitigated 11.20, niche RPM 14.50/12.80/7.90/5.50 dengan
 * proyeksi 18.20/16.50/10.40/7.80) tanpa sumber data revenue apa pun.
 * Tidak ada AdSense/Stripe revenue yang terhubung ke app ini, jadi
 * RPM tidak bisa dihitung. Sekarang: semua null, nicheSpread kosong,
 * sampai ada data monetisasi nyata.
 */
export function evaluateRpmYields(): RpmMetricsSummary {
  return {
    currentChannelRpm: null,
    projectedRpmMitigated: null,
    nicheSpread: [],
    isRpmStable: null
  };
}
