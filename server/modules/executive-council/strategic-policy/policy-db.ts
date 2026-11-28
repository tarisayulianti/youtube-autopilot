import fs from 'fs';
import path from 'path';
import { StrategicPolicyDB } from './policy-types';

const DATA_DIR = path.join(process.cwd(), 'data');
const POLICY_DB_FILE = path.join(DATA_DIR, 'policy_db.json');

const defaultPolicyDB: StrategicPolicyDB = {
  // HONESTY (Worker 7 follow-up): default lama berisi 4 policy fiktif,
  // konflik, violation, enforcement, dan history karangan tanpa sumber
  // data nyata. Dikosongkan.
  strategic_policies: [],
  policy_conflicts: [],
  policy_violations: [],
  policy_enforcements: [],
  policy_scores: [],
  policy_history: [],
  lastWatchdogRun: null
};

export function getPolicyDB(): StrategicPolicyDB {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(POLICY_DB_FILE)) {
    savePolicyDB(defaultPolicyDB);
    return defaultPolicyDB;
  }

  try {
    const raw = fs.readFileSync(POLICY_DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StrategicPolicyDB;
    return {
      strategic_policies: parsed.strategic_policies || [],
      policy_conflicts: parsed.policy_conflicts || [],
      policy_violations: parsed.policy_violations || [],
      policy_enforcements: parsed.policy_enforcements || [],
      policy_scores: parsed.policy_scores || [],
      policy_history: parsed.policy_history || [],
      lastWatchdogRun: parsed.lastWatchdogRun || null
    };
  } catch (e) {
    console.error("Failed to parse policy_db.json. Resetting with defaults.", e);
    savePolicyDB(defaultPolicyDB);
    return defaultPolicyDB;
  }
}

export function savePolicyDB(db: StrategicPolicyDB): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const bounded: StrategicPolicyDB = {
    ...db,
    policy_scores: (db.policy_scores || []).slice(-100),
    policy_history: (db.policy_history || []).slice(-200),
  };
  fs.writeFileSync(POLICY_DB_FILE, JSON.stringify(bounded, null, 2), 'utf-8');
}
