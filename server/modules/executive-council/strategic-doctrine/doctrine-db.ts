import fs from 'fs';
import path from 'path';
import { StrategicDoctrineDB } from './strategic-types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DOCTRINE_DB_FILE = path.join(DATA_DIR, 'doctrine_db.json');

const defaultDoctrineDB: StrategicDoctrineDB = {
  // HONESTY (Worker 7 follow-up): default lama berisi 4 doktrin fiktif
  // (confidence 88.5–96, evidenceCount karangan), konflik, konstitusi,
  // dan riwayat evolusi karangan tanpa sumber data nyata. Dikosongkan.
  strategic_doctrines: [],
  doctrine_conflicts: [],
  doctrine_scores: [],
  executive_constitutions: [],
  doctrine_evolution_history: [],
  lastWatchdogRun: null
};

export function getDoctrineDB(): StrategicDoctrineDB {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DOCTRINE_DB_FILE)) {
    saveDoctrineDB(defaultDoctrineDB);
    return defaultDoctrineDB;
  }

  try {
    const raw = fs.readFileSync(DOCTRINE_DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StrategicDoctrineDB;
    return {
      strategic_doctrines: parsed.strategic_doctrines || [],
      doctrine_conflicts: parsed.doctrine_conflicts || [],
      doctrine_scores: parsed.doctrine_scores || [],
      executive_constitutions: parsed.executive_constitutions || [],
      doctrine_evolution_history: parsed.doctrine_evolution_history || [],
      lastWatchdogRun: parsed.lastWatchdogRun || null
    };
  } catch (e) {
    console.error("Failed to parse doctrine_db.json. Resetting with defaults.", e);
    saveDoctrineDB(defaultDoctrineDB);
    return defaultDoctrineDB;
  }
}

export function saveDoctrineDB(db: StrategicDoctrineDB): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DOCTRINE_DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}
