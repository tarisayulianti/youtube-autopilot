/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Disaster Recovery Validator
 *
 * HONESTY: NOT_MEASURED, bukan karangan.
 * Dulu: score 99 + PASS hardcode, klaim "multi-region automated
 * replication", "DNS traffic rerouting", "active-active failovers
 * complete in < 4 seconds" — tanpa satu pun pemeriksaan.
 * Kenyataan yang bisa diperiksa: aplikasi ini satu proses Node tanpa
 * replika/region kedua; DisasterRecoveryManager hanya menyimpan satu
 * rencana seed di memori yang lastTriggeredAt-nya null (tidak pernah
 * dieksekusi); tidak ada catatan failover drill / uji restore di mana
 * pun di repo. Tidak ada failover yang bisa diukur tanpa membangun
 * subsistem DR + drill sungguhan — jadi NOT_MEASURED dengan jujur.
 */

import { ValidationScore } from "./certification-db";

export const disasterRecoveryValidator = {
  validate(): ValidationScore {
    return {
      score: null,
      status: "NOT_MEASURED",
      details:
        "NOT_MEASURED: tidak ada disaster recovery yang bisa diukur. " +
        "Aplikasi berjalan sebagai satu proses Node tanpa replika atau region kedua; " +
        "DisasterRecoveryManager hanya menyimpan rencana seed di memori yang belum pernah dieksekusi (lastTriggeredAt null); " +
        "tidak ada catatan failover drill atau uji restore. " +
        "Mengukur failover butuh subsistem DR + drill sungguhan — belum ada.",
      timestamp: new Date().toISOString(),
    };
  },
};
