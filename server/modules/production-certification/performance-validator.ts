/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Performance Validator
 *
 * HONESTY: NOT_MEASURED, bukan karangan.
 * Dulu: score 97 + PASS hardcode, klaim "API Gateway latency sub-45ms"
 * dan "840 RPS under stress testing" — tanpa satu pun benchmark.
 * Kenyataan: memori dan CPU proses BISA diukur nyata (dicantumkan di
 * bawah), tetapi tidak ada harness load test / pengukuran latensi API
 * di aplikasi ini, jadi tidak ada latensi atau throughput yang bisa
 * dijadikan skor. Angka memori/CPU sesaat bukan skor performa.
 */

import { ValidationScore } from "./certification-db";

export const performanceValidator = {
  validate(): ValidationScore {
    const memMb = Math.round((process.memoryUsage().rss / 1024 / 1024) * 10) / 10;
    const cpuPct =
      process.uptime() > 0
        ? Math.round(
            ((process.cpuUsage().user + process.cpuUsage().system) / (process.uptime() * 1e6)) * 1000
          ) / 10
        : null;
    return {
      score: null,
      status: "NOT_MEASURED",
      details:
        "NOT_MEASURED: tidak ada benchmark, load test, atau pengukuran latensi API di aplikasi ini. " +
        `Observasi nyata sesaat: RSS ${memMb} MB, CPU rata-rata sejak start ${cpuPct != null ? `${cpuPct}%` : "tidak terukur"} — ` +
        "itu bukan latensi/throughput dan tidak dijadikan skor. " +
        "Skor performa butuh harness pengukuran latensi + beban sungguhan — belum ada.",
      timestamp: new Date().toISOString(),
    };
  },
};
