/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Compute & Memory Infrastructure Capacity Forecasting Manager
 *
 * HONESTY: tidak ada sumber riwayat pemakaian nyata yang bisa dipakai
 * untuk mensimulasikan pertumbuhan (tidak ada deret waktu pemakaian
 * CPU/memori/kuota). DULU: simulateUsageGrowth() menaikkan currentUsage
 * dan menggeser forecastedExhaustionDays dengan Math.random tiap
 * dipanggil dari route capacity — pertumbuhan karangan yang menumpuk
 * dan membuat kapasitas "habis" seolah-olah terukur. Sekarang: metode
 * ini no-op (dipertahankan karena operations-routes memanggilnya) dan
 * getCapacityState() mengembalikan nilai tersimpan apa adanya.
 * CATATAN (Worker 4b): nilai tersimpan itu sendiri (currentUsage /
 * forecastedExhaustionDays) kini null — seed karangan di operations-db.ts
 * sudah dikosongkan. getCapacityState() mengembalikan null untuk kedua
 * field itu sampai ada sumber pengukuran nyata.
 */

import { operationsDb, CapacityMetric } from './operations-db';

export class CapacityManager {
  public getCapacityState(): CapacityMetric[] {
    return operationsDb.getCapacityMetrics();
  }

  public simulateUsageGrowth(): void {
    // No-op. Tanpa deret waktu pemakaian nyata, "simulasi pertumbuhan"
    // apa pun hanya akan mengarang angka. Kapasitas dilaporkan apa adanya
    // lewat getCapacityState() sampai ada sumber pengukuran nyata.
    return;
  }
}

export const capacityManager = new CapacityManager();
