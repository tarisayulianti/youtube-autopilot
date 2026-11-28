import fs from 'fs';
import path from 'path';
import { ExecutiveCouncilDB } from './executive-types';

const DATA_DIR = path.join(process.cwd(), 'data');
const EXECUTIVE_DB_FILE = path.join(DATA_DIR, 'executive_db.json');

const defaultExecutiveDB: ExecutiveCouncilDB = {
  // HONESTY (Worker 7 follow-up): default lama berisi 2 keputusan fiktif
  // ("Pillar Shift: Kubernetes vs. Nomad…", "Real-time YouTube Title
  // Override…"), konflik, outcome, dan audit log karangan tanpa sumber
  // data nyata. Semua dikosongkan — koleksi hanya terisi dari keputusan
  // nyata yang tercatat.
  executive_decisions: [],
  executive_votes: [],
  executive_conflicts: [],
  executive_outcomes: [],
  executive_score_history: [],
  executive_audit_logs: [],
  governance_alerts: [],
  lastWatchdogRun: null
};

export function getExecutiveDB(): ExecutiveCouncilDB {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(EXECUTIVE_DB_FILE)) {
    saveExecutiveDB(defaultExecutiveDB);
    return defaultExecutiveDB;
  }

  try {
    const raw = fs.readFileSync(EXECUTIVE_DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    // Ensure all append-only arrays are established
    return {
      executive_decisions: parsed.executive_decisions || [],
      executive_votes: parsed.executive_votes || [],
      executive_conflicts: parsed.executive_conflicts || [],
      executive_outcomes: parsed.executive_outcomes || [],
      executive_score_history: parsed.executive_score_history || [],
      executive_audit_logs: parsed.executive_audit_logs || [],
      governance_alerts: parsed.governance_alerts || [],
      lastWatchdogRun: parsed.lastWatchdogRun || null
    };
  } catch (e) {
    console.error("Failed to parse executive_db.json. Resetting with default values.", e);
    saveExecutiveDB(defaultExecutiveDB);
    return defaultExecutiveDB;
  }
}

export function saveExecutiveDB(data: ExecutiveCouncilDB): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const bounded: ExecutiveCouncilDB = {
    ...data,
    executive_audit_logs: (data.executive_audit_logs || []).slice(0, 200),
    executive_score_history: (data.executive_score_history || []).slice(0, 100),
    governance_alerts: (data.governance_alerts || []).slice(0, 100),
  };
  fs.writeFileSync(EXECUTIVE_DB_FILE, JSON.stringify(bounded, null, 2), 'utf-8');
}
