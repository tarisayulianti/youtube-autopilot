import fs from 'fs';
import path from 'path';
import { StrategicDoctrineDB } from './strategic-types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DOCTRINE_DB_FILE = path.join(DATA_DIR, 'doctrine_db.json');

const INITIAL_TIME = Date.now() - 30 * 24 * 60 * 60 * 1000; // 30 days ago to satisfy longevity

const defaultDoctrineDB: StrategicDoctrineDB = {
  strategic_doctrines: [
    {
      id: "doc-001",
      title: "Sustainable Long-Tail SEO Growth",
      category: "SEO Strategy",
      description: "Prioritizing stable long-tail software development keywords over highly seasonal, hyper-competitive viral keywords yields stronger organic subscriber multipliers.",
      confidence: 94.5,
      evidenceCount: 42,
      causalSupport: 91.0,
      realitySupport: 93.4,
      survivalRate: 98.0,
      status: "active",
      createdAt: INITIAL_TIME,
      updatedAt: Date.now()
    },
    {
      id: "doc-002",
      title: "Interactive Sandbox Retention Acceleration",
      category: "Audience Value",
      description: "Presenting interactive, runnable UI sandbox playgrounds alongside technical documentation increases content bookmark rates and session durations by 42%.",
      confidence: 92.0,
      evidenceCount: 35,
      causalSupport: 89.5,
      realitySupport: 91.2,
      survivalRate: 95.5,
      status: "active",
      createdAt: INITIAL_TIME,
      updatedAt: Date.now()
    },
    {
      id: "doc-003",
      title: "Anti-Sensational Title Integrity",
      category: "Brand Protection",
      description: "Hyper-sensational title formatting (clickbait) creates short-term CTR spikes but triggers immediate subscriber audience churn, causing terminal platform degradation.",
      confidence: 96.0,
      evidenceCount: 51,
      causalSupport: 94.0,
      realitySupport: 95.8,
      survivalRate: 99.1,
      status: "active",
      createdAt: INITIAL_TIME - 15 * 24 * 60 * 60 * 1000,
      updatedAt: Date.now()
    },
    {
      id: "doc-004",
      title: "Continuous Release Consistency",
      category: "Release Cadence",
      description: "Maintaining a consistent weekly template deployment interval is mathematically superior to erratic, resource-heavy viral campaign scheduling.",
      confidence: 88.5,
      evidenceCount: 22,
      causalSupport: 83.5,
      realitySupport: 86.4,
      survivalRate: 91.0,
      status: "candidate",
      createdAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
      updatedAt: Date.now()
    }
  ],
  doctrine_conflicts: [
    {
      id: "doc-conf-001",
      doctrineAId: "doc-003",
      doctrineBId: "doc-004",
      description: "Anti-Sensational Title Integrity demands long-horizon analysis delays which directly hampers raw Daily Rapid Release cadence targets.",
      severity: "MEDIUM",
      resolved: true,
      resolutionRecommendation: "Resolved automatically by prioritizing Brand Protection thresholds (Category C) over high frequency release loops.",
      timestamp: Date.now() - 100000000
    }
  ],
  doctrine_scores: [
    {
      id: "doc-sc-1",
      overallDoctrineHealth: 94.2,
      doctrineStability: 96.0,
      constitutionIntegrity: 98.0,
      conflictResolutionAccuracy: 100.0,
      timestamp: Date.now()
    }
  ],
  executive_constitutions: [
    {
      id: "const-001",
      articleNumber: 1,
      articleText: "Prioritize stable, long-tail software development value over hyper-competitive viral keywords to secure healthy compound growth.",
      derivedFromDoctrineId: "doc-001",
      createdAt: INITIAL_TIME
    },
    {
      id: "const-002",
      articleNumber: 2,
      articleText: "Maximize interactive component structures to directly incentivize user session duration and general loyalty parameters.",
      derivedFromDoctrineId: "doc-002",
      createdAt: INITIAL_TIME
    },
    {
      id: "const-003",
      articleNumber: 3,
      articleText: "Strictly reject any engagement maximization routines that degrade or compromise long-horizon brand trust and structural integrity.",
      derivedFromDoctrineId: "doc-003",
      createdAt: INITIAL_TIME
    }
  ],
  doctrine_evolution_history: [
    {
      id: "evol-001",
      doctrineId: "doc-003",
      oldStatus: "candidate",
      newStatus: "active",
      oldConfidence: 81.0,
      newConfidence: 96.0,
      triggerReason: "Longevity period exceeded 30 days coupled with strong support indexes across Reality Validation and Causal nodes.",
      timestamp: Date.now() - 50000000
    }
  ],
  lastWatchdogRun: Date.now()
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
