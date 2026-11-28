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

const INITIAL_TIME_MS = Date.now() - 15 * 24 * 60 * 60 * 1000;

function generateInitialDB(): ExecutiveMemoryDB {
  const db: ExecutiveMemoryDB = {
    executive_memories: [
      {
        id: "mem-001",
        title: "Strategic Doctrine Promotion Incident",
        description: "Promoted 'Sublime Quality First' doctrine over 'Speed to Market' to check safety margins.",
        subsystem: "Strategic Doctrine",
        timestamp: new Date(INITIAL_TIME_MS).toISOString(),
        lifecycle: "Validated",
        evidenceStrengthScore: 94,
        confidenceScore: 96,
        metadata: { category: "Doctrine Promotion" }
      },
      {
        id: "mem-002",
        title: "Policy Intervention Lockout Avoidance",
        description: "Suspended policy check PO-99 temporarily during major YouTube API outage to prevent false lockouts.",
        subsystem: "Strategic Policy",
        timestamp: new Date(INITIAL_TIME_MS + 24 * 3600 * 1000).toISOString(),
        lifecycle: "Validated",
        evidenceStrengthScore: 98,
        confidenceScore: 97,
        metadata: { category: "Policy Override" }
      },
      {
        id: "mem-003",
        title: "Portfolio Short Content Over-allocation Failure",
        description: "Allocated 45% budget to short-form content expecting 50% CTR lift, but factual gains capped at 8%.",
        subsystem: "Strategic Portfolio",
        timestamp: new Date(INITIAL_TIME_MS + 2 * 24 * 3600 * 1000).toISOString(),
        lifecycle: "Validated",
        evidenceStrengthScore: 92,
        confidenceScore: 95,
        metadata: { category: "Capital Allocation" }
      },
      {
        id: "mem-004",
        title: "Temporary Multi-Agent Conflict Over Ride-Along Policies",
        description: "Resolved structural clash between Creator Twin speed and Certification Engine watchdogs.",
        subsystem: "Executive Council",
        timestamp: new Date(INITIAL_TIME_MS + 3 * 24 * 3600 * 1000).toISOString(),
        lifecycle: "Active",
        evidenceStrengthScore: 89,
        confidenceScore: 91,
        metadata: { category: "Conflict Resolution" }
      }
    ],
    decision_history: [
      {
        id: "dec-001",
        decisionName: "Allocate 45% budget to Shorts Growth Program",
        reasoning: "Planner projected short-form format would yield high sub growth. High expected multiplier.",
        subsystem: "Strategic Portfolio",
        timestamp: new Date(INITIAL_TIME_MS + 2 * 24 * 3600 * 1000).toISOString(),
        confidence: 90,
        outcomeId: "out-001",
        tags: ["shorts", "capital-allocation"]
      },
      {
        id: "dec-002",
        decisionName: "Block Shorts Over-Allocation",
        reasoning: "Reallocated the portfolio budget to Tutorial expansion following performance feedback.",
        subsystem: "Strategic Portfolio",
        timestamp: new Date(INITIAL_TIME_MS + 5 * 24 * 3600 * 1000).toISOString(),
        confidence: 95,
        outcomeId: "out-002",
        tags: ["capital-reallocation", "tutorials"]
      },
      {
        id: "dec-003",
        decisionName: "Suspend Policy PO-99",
        reasoning: "Prevented automated lockdown during Google API latency spike.",
        subsystem: "Strategic Policy",
        timestamp: new Date(INITIAL_TIME_MS + 24 * 3600 * 1000).toISOString(),
        confidence: 98,
        outcomeId: "out-003",
        tags: ["api-rescue", "override"]
      }
    ],
    decision_outcomes: [
      {
        id: "out-001",
        decisionId: "dec-001",
        outcomeType: "Failure",
        factualDetails: "Audited click-through rate stayed flat (averaging 3.2% vs baseline 3.1%). High expenditure with very low organic subscriber returns.",
        revenueImpactUsd: -1250,
        ctrImpactPercent: 0.1,
        metricDiff: "CTR flat (+0.1%), ROI -85%",
        timestamp: new Date(INITIAL_TIME_MS + 3 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: "out-002",
        decisionId: "dec-002",
        outcomeType: "Success",
        factualDetails: "Structured evergreen tutorials saw an active 24% organic view count acceleration, lifting total portfolio ROI above baseline goals.",
        revenueImpactUsd: 4500,
        ctrImpactPercent: 4.8,
        metricDiff: "CTR elevated (+4.8%), Views +24%",
        timestamp: new Date(INITIAL_TIME_MS + 7 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: "out-003",
        decisionId: "dec-003",
        outcomeType: "Recovery Event",
        factualDetails: "Operations continued smoothly; bypassed false locks without degrading security limits.",
        revenueImpactUsd: 0,
        ctrImpactPercent: 0,
        metricDiff: "Platform downtime: 0 mins",
        timestamp: new Date(INITIAL_TIME_MS + 1.5 * 24 * 3600 * 1000).toISOString()
      }
    ],
    lessons_learned: [
      {
        id: "les-001",
        title: "Shorts Expansion Ceiling Lesson",
        description: "Over-allocating funds to Short scripts yields diminishing returns absent specialized audio hooks.",
        associatedOutcomeId: "out-001",
        whatWorked: "Visual frame template edits slightly lifted early audience retention.",
        whatFailed: "Un-targeted high spending on broad distribution with no localized audience match.",
        whyItFailed: "Audience-twin correlation scores were neglected during initial campaign budget prioritization.",
        recommendedFutureBehavior: "Caps strategic Shorts allocations at 20% max unless pre-vetted by Audience trend modules.",
        lifecycle: "Validated",
        confidenceScore: 96,
        timestamp: new Date(INITIAL_TIME_MS + 4 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: "les-002",
        title: "Evergreen Structural Content Priority",
        description: "Structured guides generate high trailing ROI and long-term search consistency.",
        associatedOutcomeId: "out-002",
        whatWorked: "High-density coding tutorials paired with space-grotesk thumbnail accents.",
        whatFailed: "Initial indexing latency of long-form search nodes (partially delayed for 72 hours).",
        whyItFailed: "YouTube SEO pipelines required sequential tag validation runs before complete crawl optimization.",
        recommendedFutureBehavior: "Maintain evergreen guides portfolio budget at minimum 30% baseline.",
        lifecycle: "Validated",
        confidenceScore: 95,
        timestamp: new Date(INITIAL_TIME_MS + 8 * 24 * 3600 * 1000).toISOString()
      }
    ],
    institutional_knowledge: [
      {
        id: "knw-001",
        knowledgeKey: "high-ctr-patterns",
        category: "High CTR Patterns",
        title: "Educational Evergreen Title & Font Synergy",
        statement: "Combining high-contrast title pairings (sans display uppercase) with instructional structured software guides drives reliable organic traffic and avoids temporal click decay.",
        evidenceBaseCount: 22,
        reliabilityScore: 94,
        lifecycle: "Validated",
        timestamp: new Date(INITIAL_TIME_MS + 9 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: "knw-002",
        knowledgeKey: "failure-patterns",
        category: "Failure Patterns",
        title: "Unbounded Topic Drifts Without Audience Sync",
        statement: "Releasing videos on trending software niches without explicit Audience interest confirmation yields immediate CTR degradation, irrespective of SEO tags optimization.",
        evidenceBaseCount: 14,
        reliabilityScore: 92,
        lifecycle: "Validated",
        timestamp: new Date(INITIAL_TIME_MS + 10 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: "knw-003",
        knowledgeKey: "risk-signatures",
        category: "Risk Signatures",
        title: "Excessive Shorts Allocations Drift",
        statement: "Allocating greater than 30% budget to brief formats triggers a sharp deterioration in long-form retention levels and subscriber lifetime value.",
        evidenceBaseCount: 8,
        reliabilityScore: 90,
        lifecycle: "Validated",
        timestamp: new Date(INITIAL_TIME_MS + 11 * 24 * 3600 * 1000).toISOString()
      }
    ],
    memory_relationships: [
      {
        id: "rel-001",
        sourceType: "Decision",
        sourceId: "dec-001",
        targetType: "Outcome",
        targetId: "out-001",
        relationshipLabel: "Decision -> Outcome",
        strengthPercent: 98
      },
      {
        id: "rel-002",
        sourceType: "Outcome",
        sourceId: "out-001",
        targetType: "Lesson",
        targetId: "les-001",
        relationshipLabel: "Outcome -> Lesson",
        strengthPercent: 96
      },
      {
        id: "rel-003",
        sourceType: "Lesson",
        sourceId: "les-001",
        targetType: "Knowledge",
        targetId: "knw-003",
        relationshipLabel: "Lesson -> Knowledge",
        strengthPercent: 92
      },
      {
        id: "rel-004",
        sourceType: "Decision",
        sourceId: "dec-002",
        targetType: "Outcome",
        targetId: "out-002",
        relationshipLabel: "Decision -> Outcome",
        strengthPercent: 99
      },
      {
        id: "rel-005",
        sourceType: "Outcome",
        sourceId: "out-002",
        targetType: "Lesson",
        targetId: "les-002",
        relationshipLabel: "Outcome -> Lesson",
        strengthPercent: 95
      },
      {
        id: "rel-006",
        sourceType: "Lesson",
        sourceId: "les-002",
        targetType: "Knowledge",
        targetId: "knw-001",
        relationshipLabel: "Lesson -> Knowledge",
        strengthPercent: 94
      }
    ],
    memory_scores: [
      {
        id: "msc-001",
        timestamp: new Date(Date.now() - 3600 * 1000).toISOString(),
        memoryIntegrity: 96,
        knowledgeQuality: 95,
        lessonAccuracy: 94,
        retrievalReliability: 96,
        overallScore: 95
      }
    ],
    memory_watchdog_events: [
      {
        id: "wde-001",
        timestamp: new Date(INITIAL_TIME_MS + 4 * 24 * 3600 * 1000).toISOString(),
        eventType: "CONTRADICTION",
        message: "Potential memory clash between 'Shorts high engagement expectation' and 'Shorts factual retention decrease output'. Resolved by updating rule parameters.",
        severity: "low",
        resolved: true
      }
    ],
    lastWatchdogRun: new Date().toISOString()
  };
  return db;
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
