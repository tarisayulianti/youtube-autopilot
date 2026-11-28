import { CEOObjective } from './executive-db.js';

export function evaluateObjectives(): CEOObjective[] {
  // HONESTY (29 Nov 2026): fungsi ini dulu mengembalikan 5 objective fiktif
  // (obj-1..5: completion 85/70/60/78/82) pada SETIAP panggilan, terikat ke
  // missionId msn-1/msn-2 yang sudah dihapus sebagai data fiktif — jadi
  // objective ini mengacu ke misi yang tidak ada. Tidak ada sumber data nyata
  // untuk objective ini: kembalikan [] dan jangan mengarang apa pun.
  // Objective baru hanya masuk dari input nyata.
  return [];
}
