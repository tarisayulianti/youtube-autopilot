import { CEOOKR, getOKRs } from './executive-db.js';

export function evaluateOKRs(): CEOOKR[] {
  // HONESTY (29 Nov 2026): fungsi ini dulu menulis 2 OKR fiktif Q3 2026
  // (okr-1/okr-2: revenue $6,062, RPM $4.85, retention 54.2%, "95%+ Decision
  // Engine Accuracy", progress 79.6/73.0) ke DB setiap kali daftar kosong —
  // pola isi-ulang yang sama seperti mission/goal-engine. Tidak ada sumber
  // data nyata untuk OKR ini: kembalikan apa yang sudah tersimpan (bisa [])
  // dan jangan menulis apa pun. OKR baru hanya masuk lewat saveOKR() dari
  // input nyata.
  return getOKRs();
}
