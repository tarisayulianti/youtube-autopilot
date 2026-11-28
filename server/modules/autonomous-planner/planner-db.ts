import fs from 'fs';
import path from 'path';
import { AutonomousPlannerDB } from './planner-types';

const DATA_DIR = path.join(process.cwd(), 'data');
const PLANNER_DB_FILE = path.join(DATA_DIR, 'planner_db.json');

const defaultPlannerDB: AutonomousPlannerDB = {
  // HONESTY (Worker 8): default dulu berisi 3 goal, 2 opportunity,
  // 1 strategi, 2 roadmap, 1 history, dan 1 replanning event fiktif
  // (84.200 subscriber, CTR 6.8%, confidence 94.5/92, strategicAlignment
  // 94/91) yang akan ter-seed ulang ke DB segar. Semua dikosongkan —
  // goal/strategi/roadmap hanya muncul dari data nyata.
  planner_goals: [],
  planner_opportunities: [],
  planner_strategies: [],
  planner_roadmaps: [],
  planner_scores: [],
  planner_history: [],
  replanning_events: [],
  lastWatchdogRun: null
};

export function getPlannerDB(): AutonomousPlannerDB {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(PLANNER_DB_FILE)) {
    savePlannerDB(defaultPlannerDB);
    return defaultPlannerDB;
  }

  try {
    const raw = fs.readFileSync(PLANNER_DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse planner_db.json. Resetting with default values.", e);
    savePlannerDB(defaultPlannerDB);
    return defaultPlannerDB;
  }
}

export function savePlannerDB(data: AutonomousPlannerDB): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(PLANNER_DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}
