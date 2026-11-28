/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Scalability Validator
 *
 * HONESTY: NOT_MEASURED, bukan karangan.
 * Dulu: score 98 + PASS hardcode, klaim "auto-scaled across multi-region
 * configurations to support simulated bursts of 100,000 requests
 * without degradation" — tanpa satu pun load test.
 * Kenyataan: aplikasi berjalan sebagai satu proses Node; tidak ada load
 * test, konfigurasi autoscaling, atau region kedua yang bisa diperiksa.
 * Tidak ada kapasitas yang bisa diukur tanpa uji beban sungguhan.
 */

import { ValidationScore } from "./certification-db";

export const scalabilityValidator = {
  validate(): ValidationScore {
    return {
      score: null,
      status: "NOT_MEASURED",
      details:
        "NOT_MEASURED: tidak ada load test, konfigurasi autoscaling, atau region kedua yang bisa diperiksa. " +
        "Aplikasi berjalan sebagai satu proses Node. " +
        "Klaim 100.000 request dulu tidak punya sumber. Skor kapasitas butuh uji beban sungguhan — belum ada.",
      timestamp: new Date().toISOString(),
    };
  },
};
