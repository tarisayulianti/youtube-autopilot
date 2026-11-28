/**
 * @file reconciliation-history.ts
 * @description Maintains historical reconciliation scores.
 */

export class ReconciliationHistory {
  public static getHistory(): any[] {
    // HONESTY (Worker 8): riwayat 14 hari dulu disimulasi (skor acak
    // 0.85-1.0, anomali acak 0-2) tanpa sumber data nyata. Kembalikan []
    // ("Belum ada data") sampai ada riwayat rekonsiliasi nyata.
    return [];
  }
}
