import fs from 'fs';
import path from 'path';
import { CausalIntelligenceDB } from './causal-types';

const DATA_DIR = path.join(process.cwd(), 'data');
const CAUSAL_DB_FILE = path.join(DATA_DIR, 'causal_db.json');

const defaultCausalDB: CausalIntelligenceDB = {
  // HONESTY (Worker 8): default dulu berisi 5 hipotesis, 3 relationship,
  // 3 validasi, dan 3 eksperimen fiktif (confidence 94.2/91.5/88.4/93.1/76.5,
  // koefisien +18.4%/-12.5%/+22.1%, success rate 98.2/95.8/92.4, p-value
  // 0.0042/0.0084) yang akan ter-seed ulang ke DB segar. Semua dikosongkan —
  // hipotesis/relasi/eksperimen hanya muncul dari data nyata.
  causal_hypotheses: [],
  causal_relationships: [],
  causal_validations: [],
  causal_scores: [],
  causal_experiments: [],
  lastWatchdogRun: null
};

export function getCausalDB(): CausalIntelligenceDB {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(CAUSAL_DB_FILE)) {
    saveCausalDB(defaultCausalDB);
    return defaultCausalDB;
  }

  try {
    const raw = fs.readFileSync(CAUSAL_DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse causal_db.json. Resetting with default values.", e);
    saveCausalDB(defaultCausalDB);
    return defaultCausalDB;
  }
}

export function saveCausalDB(data: CausalIntelligenceDB): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(CAUSAL_DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}
