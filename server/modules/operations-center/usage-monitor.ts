/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Platform Usage & Ingress Traffic Rate Volume Monitor
 *
 * HONESTY: tidak ada pencatat riwayat trafik yang tersambung (tidak ada
 * sampler req/jam, tidak ada penghitung latensi per-jam). DULU: 6 slot
 * jam terakhir diisi angka karangan (totalRequests 8000–11000,
 * avgLatencyMs 18–28) dari Math.random di constructor. Sekarang: slot
 * waktunya nyata (6 jam terakhir), nilainya null = belum ada data.
 * Catatan: server/core/observability/metrics-engine punya penghitung
 * request nyata (recordRequest), tapi TIDAK ada yang memanggilnya,
 * jadi penghitung itu tetap 0 = tidak ada data yang tercatat — angka 0
 * itu TIDAK dipakai di sini sebagai "trafik" karena akan menyesatkan.
 * CATATAN: modul ini saat ini diimpor operations-routes tapi
 * getTrafficTimeline() belum dipakai endpoint mana pun.
 */

export interface UsageMetricPoint {
  timestamp: string;
  // null = tidak ada pengukuran nyata untuk jam ini.
  totalRequests: number | null;
  avgLatencyMs: number | null;
}

export class UsageMonitor {
  private timeline: UsageMetricPoint[] = [];

  constructor() {
    this.timeline = Array.from({ length: 6 }).map((_, i) => {
      const date = new Date(Date.now() - 3600000 * (5 - i));
      return {
        timestamp: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        totalRequests: null,
        avgLatencyMs: null
      };
    });
  }

  public getTrafficTimeline(): UsageMetricPoint[] {
    return this.timeline;
  }
}

export const usageMonitor = new UsageMonitor();
