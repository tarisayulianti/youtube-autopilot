import fs from 'fs';
import path from 'path';
import {
  ExecutiveMemory,
  DecisionHistory,
  DecisionOutcome,
  LessonsLearned,
  InstitutionalKnowledge,
  MemoryRelationship,
  MemoryWatchdogEvent,
  MemoryScore
} from './memory-types.js';

export interface ExecutiveMemoryDB {
  executive_memories: ExecutiveMemory[];
  decision_history: DecisionHistory[];
  decision_outcomes: DecisionOutcome[];
  lessons_learned: LessonsLearned[];
  institutional_knowledge: InstitutionalKnowledge[];
  memory_relationships: MemoryRelationship[];
  memory_scores: MemoryScore[];
  memory_watchdog_events: MemoryWatchdogEvent[];
  lastWatchdogRun: string | null;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const MEMORY_DB_FILE = path.join(DATA_DIR, 'executive_memory_db.json');

function generateInitialDB(): ExecutiveMemoryDB {
  // HONESTY (Worker 7 follow-up): seed lama berisi 4 memori, 3 keputusan,
  // 3 outcome (termasuk revenueImpactUsd -1250/+4500 karangan), 2 lesson,
  // 3 knowledge, 6 relationship, dan 1 watchdog event — semuanya fiktif
  // tanpa sumber data nyata. Dikosongkan; hanya data nyata yang tercatat
  // yang mengisi koleksi ini.
  return {
    executive_memories: [],
    decision_history: [],
    decision_outcomes: [],
    lessons_learned: [],
    institutional_knowledge: [],
    memory_relationships: [],
    memory_scores: [],
    memory_watchdog_events: [],
    lastWatchdogRun: null
  };
}

export function getMemoryDB(): ExecutiveMemoryDB {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(MEMORY_DB_FILE)) {
    const defaultData = generateInitialDB();
    fs.writeFileSync(MEMORY_DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
    return defaultData;
  }

  try {
    const data = fs.readFileSync(MEMORY_DB_FILE, 'utf-8');
    const db = JSON.parse(data);
    // Ensure lists are intact
    if (!db.executive_memories) db.executive_memories = [];
    if (!db.decision_history) db.decision_history = [];
    if (!db.decision_outcomes) db.decision_outcomes = [];
    if (!db.lessons_learned) db.lessons_learned = [];
    if (!db.institutional_knowledge) db.institutional_knowledge = [];
    if (!db.memory_relationships) db.memory_relationships = [];
    if (!db.memory_scores) db.memory_scores = [];
    if (!db.memory_watchdog_events) db.memory_watchdog_events = [];
    return db;
  } catch (err) {
    console.error("Failed reading executive memory database, reverting to generated base", err);
    return generateInitialDB();
  }
}

export function saveMemoryDB(db: ExecutiveMemoryDB): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(MEMORY_DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}
