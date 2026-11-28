export interface EnterpriseSectorState {
  // K4 follow-up — SEMUA null: baseline fiktif (MRR 1.450.000, 24 FTE,
  // governance 88, latensi 124ms, konversi 2,8% dsb.) dihapus.
  // Tidak ada sumber data nyata untuk satu pun besaran ini — null =
  // "belum ada data", bukan 0. Konsumen (simulasi, impact, stress,
  // watchdog, orchestrator, dashboard) menangani null sebagai "—".
  revenueMonthlyUSD: number | null;
  costsMonthlyUSD: number | null;
  operationalFTEAllocated: number | null;
  operationalFTEMax: number | null;
  engineeringFTEAllocated: number | null;
  engineeringFTEMax: number | null;
  marketingFTEAllocated: number | null;
  marketingFTEMax: number | null;
  financeFTEAllocated: number | null;
  financeFTEMax: number | null;
  governanceScore: number | null; // 0 - 100
  infrastructureLatencyMS: number | null;
  conversionRatePercent: number | null;
}

const baselineState: EnterpriseSectorState = {
  revenueMonthlyUSD: null,
  costsMonthlyUSD: null,
  operationalFTEAllocated: null,
  operationalFTEMax: null,
  engineeringFTEAllocated: null,
  engineeringFTEMax: null,
  marketingFTEAllocated: null,
  marketingFTEMax: null,
  financeFTEAllocated: null,
  financeFTEMax: null,
  governanceScore: null,
  infrastructureLatencyMS: null,
  conversionRatePercent: null
};

export function getEnterpriseState(): EnterpriseSectorState {
  return { ...baselineState };
}
