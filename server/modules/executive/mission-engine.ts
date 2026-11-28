import { CEOMission, getMissions } from './executive-db.js';

export function evaluateMissions(): CEOMission[] {
  // HONESTY (29 Nov 2026): fungsi ini dulu menulis 4 misi fiktif (msn-1..4:
  // "Maximize Channel ARR", "500k Subs", "Thought Leadership", "Multi-Language",
  // confidence 95/92/90/85, dampak "+45% Net Revenue" dsb.) ke DB setiap kali
  // daftar kosong — jadi mengosongkan DB saja tidak cukup, seed akan mengisi
  // ulang. Tidak ada sumber data nyata untuk misi ini: kembalikan apa yang
  // sudah tersimpan (bisa []) dan jangan menulis apa pun. Misi baru hanya
  // masuk lewat saveMission() dari input nyata.
  return getMissions();
}
