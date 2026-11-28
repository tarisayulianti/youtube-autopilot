import { getMemoryDB, saveMemoryDB } from './memory-db.js';
import { MemoryLifecycle } from './memory-types.js';

export function evolveMemoryState(
  moduleType: 'Memory' | 'Lesson' | 'Knowledge',
  id: string,
  targetLifecycle: MemoryLifecycle
): void {
  const db = getMemoryDB();

  switch (moduleType) {
    case 'Memory':
      const memIdx = db.executive_memories.findIndex(m => m.id === id);
      if (memIdx !== -1) {
        db.executive_memories[memIdx].lifecycle = targetLifecycle;
      }
      break;
    case 'Lesson':
      const lesIdx = db.lessons_learned.findIndex(l => l.id === id);
      if (lesIdx !== -1) {
        db.lessons_learned[lesIdx].lifecycle = targetLifecycle;
      }
      break;
    case 'Knowledge':
      const knwIdx = db.institutional_knowledge.findIndex(k => k.id === id);
      if (knwIdx !== -1) {
        db.institutional_knowledge[knwIdx].lifecycle = targetLifecycle;
      }
      break;
  }

  saveMemoryDB(db);
}

export function autoEvolveAllDecayingNodes(): number {
  const db = getMemoryDB();
  let count = 0;

  // Evolve weak evidence to 'Weak' state
  for (const mem of db.executive_memories) {
    if (mem.evidenceStrengthScore < 65 && mem.lifecycle === 'Active') {
      mem.lifecycle = 'Weak';
      count++;
    }
  }

  // Deprecate un-validated, ancient lessons
  for (const les of db.lessons_learned) {
    const ageDays = (Date.now() - new Date(les.timestamp).getTime()) / (1000 * 3600 * 24);
    if (ageDays > 30 && les.lifecycle === 'Active') {
      les.lifecycle = 'Deprecated';
      count++;
    }
  }

  if (count > 0) {
    saveMemoryDB(db);
  }
  return count;
}
