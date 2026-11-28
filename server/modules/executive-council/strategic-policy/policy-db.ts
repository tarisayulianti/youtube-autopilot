import fs from 'fs';
import path from 'path';
import { StrategicPolicyDB } from './policy-types';

const DATA_DIR = path.join(process.cwd(), 'data');
const POLICY_DB_FILE = path.join(DATA_DIR, 'policy_db.json');

const INITIAL_TIME = Date.now() - 15 * 24 * 60 * 60 * 1000;

const defaultPolicyDB: StrategicPolicyDB = {
  strategic_policies: [
    {
      id: "pol-001",
      doctrineId: "doc-001",
      title: "Mandatory Organic Long-Tail Keyword Strategy Enforcement",
      category: "Content Strategy",
      description: "Mandates that organic content plans must feature a minimum ratio of long-tail developer keywords, and restricts high-volatile transient traffic targets.",
      rules: [
        {
          parameter: "longTailRatio",
          operator: "LT",
          value: 60,
          action: "WARN"
        }
      ],
      severity: "MEDIUM",
      status: "ACTIVE",
      driftScore: 4.5,
      createdAt: INITIAL_TIME,
      updatedAt: Date.now()
    },
    {
      id: "pol-002",
      doctrineId: "doc-002",
      title: "Interactive Sandbox and Lab Inoculation Mandate",
      category: "User Session Optimization",
      description: "Any technical documentation publication action must embed an interactive terminal wrapper or a React Sandbox playground to secure target dwell times.",
      rules: [
        {
          parameter: "sandboxScope",
          operator: "EQ",
          value: "none",
          action: "REJECT"
        }
      ],
      severity: "HIGH",
      status: "ACTIVE",
      driftScore: 2.1,
      createdAt: INITIAL_TIME,
      updatedAt: Date.now()
    },
    {
      id: "pol-003",
      doctrineId: "doc-003",
      title: "Sensationalized CTR Mitigation Firewalls",
      category: "Brand Guardianship",
      description: "Enforces terminal blocks against sensational clickbait proposals. Any strategy with title sensationalism exceeding the maximum safety index must be automatically dropped.",
      rules: [
        {
          parameter: "sensationalismIndex",
          operator: "GT",
          value: 75,
          action: "REJECT"
        }
      ],
      severity: "CRITICAL",
      status: "ACTIVE",
      driftScore: 1.0,
      createdAt: INITIAL_TIME - 5 * 24 * 60 * 60 * 1000,
      updatedAt: Date.now()
    },
    {
      id: "pol-004",
      doctrineId: "doc-004",
      title: "Pacing Frequency Bounds Control",
      category: "Release Cadence",
      description: "Ensures weekly release loops do not overheat resource pools. Caps daily deployment requests to prevent scale-up degradation.",
      rules: [
        {
          parameter: "dailyDeploys",
          operator: "GT",
          value: 3,
          action: "WARN"
        }
      ],
      severity: "LOW",
      status: "WARNING",
      driftScore: 34.0,
      createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
      updatedAt: Date.now()
    }
  ],
  policy_conflicts: [
    {
      id: "pol-conf-001",
      policyAId: "pol-002",
      policyBId: "pol-004",
      description: "High-latency Sandbox playground builds conflict with Rapid Release Cadence pacing targets during high-frequency cycles.",
      severity: "LOW",
      resolved: true,
      resolutionRecommendation: "Auto-resolved: Deploy light sandbox frames asynchronously during rapid pacing intervals.",
      timestamp: Date.now() - 50000000
    }
  ],
  policy_violations: [
    {
      id: "viol-001",
      policyId: "pol-003",
      policyTitle: "Sensationalized CTR Mitigation Firewalls",
      targetId: "prop-402",
      targetType: "PROPOSAL",
      description: "Proposal 'Explosive Title Growth Hack Series' triggered sensationalism index of 86%, violating absolute 75% critical limit.",
      severity: "CRITICAL",
      enforcedAction: "BLOCKED",
      timestamp: Date.now() - 100000000
    }
  ],
  policy_enforcements: [
    {
      id: "enf-001",
      policyId: "pol-003",
      targetId: "prop-402",
      targetType: "PROPOSAL",
      status: "BLOCKED",
      logMessage: "Enforced rejection firewall. Halted clickbait distribution pipeline.",
      timestamp: Date.now() - 100000000
    },
    {
      id: "enf-002",
      policyId: "pol-001",
      targetId: "prop-102",
      targetType: "PROPOSAL",
      status: "WARNED",
      logMessage: "Pol-001 Warning dispatch. Long tail keywords fall below optimal standard thresholds.",
      timestamp: Date.now() - 50000000
    }
  ],
  policy_scores: [
    {
      id: "pol-sc-1",
      policyAccuracy: 95.8,
      policyEnforcementReliability: 98.4,
      policyDriftRate: 1.2,
      policyConflictAccuracy: 100.0,
      timestamp: Date.now()
    }
  ],
  policy_history: [
    {
      id: "hist-001",
      policyId: "pol-003",
      action: "COMPILED",
      details: "Compiled from Active Doctrine 'Anti-Sensational Title Integrity'. Successfully established real-time firewall limits.",
      timestamp: Date.now() - 150000000
    }
  ],
  lastWatchdogRun: Date.now()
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
