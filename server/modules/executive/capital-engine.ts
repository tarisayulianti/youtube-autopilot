import { CapitalAllocationPlan } from './executive-db.js';

export function evaluateCapitalAllocation(): CapitalAllocationPlan {
  // HONESTY (29 Nov 2026): fungsi ini dulu mengembalikan konstanta
  // hardcode pada setiap panggilan (total $2.500; rendering $900; AI
  // $600; utilitas 88.5%) yang tampil sebagai angka nyata di dashboard,
  // padahal tidak ada satu pun sumber anggaran nyata di app ini (tidak
  // ada data billing/Stripe/pengeluaran). Semua field jadi null sampai
  // ada sumber anggaran yang benar-benar terukur. Konsumen wajib
  // null-safe (tampilkan "—" / "Belum ada data").
  return {
    totalCapitalUSD: null,
    renderingBudgetUSD: null,
    storageBudgetUSD: null,
    aiBudgetUSD: null,
    thumbnailBudgetUSD: null,
    voiceBudgetUSD: null,
    marketingBudgetUSD: null,
    reserveBudgetUSD: null,
    utilizationPercentage: null
  };
}
