import { DecisionMemoryRecord, getDecisionMemories, saveDecisionMemory } from './memory-db.js';

export function recordDecisionMemory(decision: Omit<DecisionMemoryRecord, 'id' | 'timestamp'>): DecisionMemoryRecord {
  const rec: DecisionMemoryRecord = {
    id: `dec-mem-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...decision
  };
  saveDecisionMemory(rec);
  return rec;
}

export function seedInitialDecisionMemories(): DecisionMemoryRecord[] {
  // HONESTY (29 Nov 2026): fungsi ini dulu menulis 4 kenangan keputusan fiktif
  // (dec-mem-101..104: "Pivot to B2B Enterprise AI", "+52% revenue", dsb.)
  // ke DB setiap kali daftar kosong — jadi mengosongkan data/app_db.json saja
  // tidak cukup, seed akan mengisi ulang. Tidak ada sumber data nyata untuk
  // kenangan ini: kembalikan apa yang sudah tersimpan (bisa []) dan jangan
  // menulis apa pun. Kenangan baru hanya masuk lewat recordDecisionMemory().
  return getDecisionMemories();
}
