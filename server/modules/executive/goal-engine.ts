import { CEOGoal, getGoals } from './executive-db.js';

export function evaluateGoals(): CEOGoal[] {
  // HONESTY (29 Nov 2026): fungsi ini dulu menulis 5 goal fiktif (gol-1..5:
  // "Reach 500,000 Subscribers" dengan current "215,000 Subs", target
  // "Rp150.000.000", CTR 7.8%, retention 54.2%, RPM Rp24.250, confidence
  // 91/94/88/89/92, progress 43.0/60.6/78.0/90.3/60.6) ke DB setiap kali
  // daftar kosong — jadi mengosongkan DB saja tidak cukup, seed akan mengisi
  // ulang. Tidak ada sumber data nyata untuk goal ini: kembalikan apa yang
  // sudah tersimpan (bisa []) dan jangan menulis apa pun. Goal baru hanya
  // masuk lewat saveGoal() dari input nyata.
  return getGoals();
}
