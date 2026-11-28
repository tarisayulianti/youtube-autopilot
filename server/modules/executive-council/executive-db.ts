import fs from 'fs';
import path from 'path';
import { ExecutiveCouncilDB } from './executive-types';

const DATA_DIR = path.join(process.cwd(), 'data');
const EXECUTIVE_DB_FILE = path.join(DATA_DIR, 'executive_db.json');

const defaultExecutiveDB: ExecutiveCouncilDB = {
  executive_decisions: [
    {
      id: "dec-001",
      title: "Pillar Shift: Kubernetes vs. Nomad Scale-to-Zero Realignment",
      description: "Approve migration of cloud container series theme from Kubernetes-only towards Nomad engine due to extreme high retention signals sensed by Learning Brain and Client Twin.",
      votes: [
        {
          delegateId: "learning_brain",
          delegateName: "Learning Brain",
          recommendation: "APPROVE",
          confidence: 96.5,
          risk: 12.0,
          expectedGain: 89.0,
          reasoningSummary: "Historical audience data proves Nomad tutorial retention decays 35% slower than heavy cloud Kubernetes environments.",
          timestamp: "2026-06-18T05:10:00Z"
        },
        {
          delegateId: "knowledge_graph",
          delegateName: "Knowledge Graph",
          recommendation: "APPROVE",
          confidence: 91.0,
          risk: 8.5,
          expectedGain: 84.0,
          reasoningSummary: "Causal linkages map Nomad tutorials to underserved high-growth niches currently unprovided in search pools.",
          timestamp: "2026-06-18T05:11:00Z"
        },
        {
          delegateId: "channel_twin",
          delegateName: "Channel Twin",
          recommendation: "APPROVE",
          confidence: 94.0,
          risk: 15.0,
          expectedGain: 92.5,
          reasoningSummary: "Creator style twin simulation reports high comfort metric and delivery compliance with server orchestrations.",
          timestamp: "2026-06-18T05:12:00Z"
        },
        {
          delegateId: "counterfactual_simulator",
          delegateName: "Counterfactual Simulator",
          recommendation: "APPROVE",
          confidence: 89.2,
          risk: 25.0,
          expectedGain: 78.0,
          reasoningSummary: "Alternative path projections indicate a 42% higher subscriber capture rate in the 14-day production cycle.",
          timestamp: "2026-06-18T05:12:30Z"
        },
        {
          delegateId: "reality_validation",
          delegateName: "Reality Validation",
          recommendation: "HOLD",
          confidence: 76.0,
          risk: 45.0,
          expectedGain: 67.0,
          reasoningSummary: "High variance detected on live CTR; suggested 12-hour keyword cooling delay before locking structural Nomad theme.",
          timestamp: "2026-06-18T05:13:00Z"
        },
        {
          delegateId: "causal_intelligence",
          delegateName: "Causal Intelligence",
          recommendation: "APPROVE",
          confidence: 95.0,
          risk: 10.0,
          expectedGain: 85.0,
          reasoningSummary: "Causal rules prove numeric monetization prompts ('$0.00 cost') have direct links to high-retention audience segments.",
          timestamp: "2026-06-18T05:13:30Z"
        },
        {
          delegateId: "autonomous_planner",
          delegateName: "Autonomous Planner",
          recommendation: "APPROVE",
          confidence: 98.0,
          risk: 5.0,
          expectedGain: 95.0,
          reasoningSummary: "Fits subscriber capture target path with optimum developer resource usage.",
          timestamp: "2026-06-18T05:14:00Z"
        },
        {
          delegateId: "ceo_readiness",
          delegateName: "CEO Readiness",
          recommendation: "APPROVE",
          confidence: 93.0,
          risk: 11.0,
          expectedGain: 88.0,
          reasoningSummary: "Platform autonomy index exceeds certification minimum metrics safely.",
          timestamp: "2026-06-18T05:14:15Z"
        },
        {
          delegateId: "certification_engine",
          delegateName: "Certification Engine",
          recommendation: "APPROVE",
          confidence: 97.5,
          risk: 4.0,
          expectedGain: 91.0,
          reasoningSummary: "All underlying safety parameters are operating within standard parameters.",
          timestamp: "2026-06-18T05:14:30Z"
        },
        {
          delegateId: "execution_engine",
          delegateName: "Execution Engine",
          recommendation: "APPROVE",
          confidence: 92.0,
          risk: 18.0,
          expectedGain: 80.0,
          reasoningSummary: "Local resources ready for code scaffolding and vector index deployments.",
          timestamp: "2026-06-18T05:15:00Z"
        }
      ],
      consensusScore: 94.2,
      conflictScore: 18.4,
      agreementIndex: 90.0,
      minorityOpinionIndex: 10.0,
      riskConcentrationIndex: 16.5,
      finalDecision: "APPROVED",
      executed: true,
      executedAt: "2026-06-18T05:30:00Z",
      outcomeStatus: "SUCCESS",
      timestamp: "2026-06-18T05:15:00Z"
    },
    {
      id: "dec-002",
      title: "Real-time YouTube Title Override: 'Abolish Synthesis Cognitive Overload'",
      description: "Deploy automated title replacement package to optimize low-engagement performance using deep learning brain signals.",
      votes: [
        {
          delegateId: "learning_brain",
          delegateName: "Learning Brain",
          recommendation: "APPROVE",
          confidence: 94.0,
          risk: 28.0,
          expectedGain: 82.0,
          reasoningSummary: "Predicts high semantic hook retention with optimized CTR bounds.",
          timestamp: "2026-06-18T06:01:00Z"
        },
        {
          delegateId: "causal_intelligence",
          delegateName: "Causal Intelligence",
          recommendation: "REJECT",
          confidence: 91.5,
          risk: 70.0,
          expectedGain: 40.0,
          reasoningSummary: "Strict syntax checks flag cognitive overload keywords as causing high variance in general software developer demographic.",
          timestamp: "2026-06-18T06:02:00Z"
        },
        {
          delegateId: "channel_twin",
          delegateName: "Channel Twin",
          recommendation: "APPROVE",
          confidence: 88.0,
          risk: 30.0,
          expectedGain: 75.0,
          reasoningSummary: "Aligned with digital creator's stylistic preferences.",
          timestamp: "2026-06-18T06:03:00Z"
        },
        {
          delegateId: "reality_validation",
          delegateName: "Reality Validation",
          recommendation: "REJECT",
          confidence: 95.0,
          risk: 85.0,
          expectedGain: 10.0,
          reasoningSummary: "Triggers active CTR decay drift flag. Real-time metrics show title structure causes audience loss.",
          timestamp: "2026-06-18T06:04:00Z"
        },
        {
          delegateId: "autonomous_planner",
          delegateName: "Autonomous Planner",
          recommendation: "APPROVE",
          confidence: 92.0,
          risk: 15.0,
          expectedGain: 80.0,
          reasoningSummary: "Planned 7-day milestone requirements demand immediate CTR injection.",
          timestamp: "2026-06-18T06:05:00Z"
        }
      ],
      consensusScore: 61.2,
      conflictScore: 78.5,
      agreementIndex: 60.0,
      minorityOpinionIndex: 40.0,
      riskConcentrationIndex: 55.4,
      finalDecision: "HELD_FOR_REVIEW",
      executed: false,
      outcomeStatus: "PENDING",
      timestamp: "2026-06-18T06:05:00Z"
    }
  ],
  executive_votes: [],
  executive_conflicts: [
    {
      id: "conf-001",
      conflictType: "Prediction Conflict",
      delegateA: "learning_brain",
      delegateB: "reality_validation",
      description: "Learning Brain suggests High Confidence (94%) on override while Reality Validation signals direct CTR validation decay.",
      severity: "CRITICAL",
      resolved: false,
      timestamp: "2026-06-18T06:04:00Z"
    },
    {
      id: "conf-002",
      conflictType: "Reasoning Conflict",
      delegateA: "channel_twin",
      delegateB: "causal_intelligence",
      description: "Creator twin approves aesthetic style match while Causal Intelligence rejects based on logical rule safety checks.",
      severity: "HIGH",
      resolved: true,
      resolutionAction: "Overridden by executive priority algorithm placing causal weight at twice standard value.",
      timestamp: "2026-06-18T06:03:30Z"
    }
  ],
  executive_outcomes: [
    {
      id: "out-001",
      decisionId: "dec-001",
      outcomeMetric: "Average Audience Retention",
      projectedValue: 62.5,
      actualValue: 64.8,
      variancePct: 3.68,
      capturedAt: "2026-06-18T06:10:00Z"
    }
  ],
  executive_score_history: [
    {
      id: "sc-hist-1",
      overallCeoScore: 94.5,
      executiveConfidence: 95.8,
      executiveReliability: 96.2,
      executiveStability: 94.0,
      executiveDrift: 4.2,
      conflictResolutionRate: 98.4,
      decisionAccuracy: 95.1,
      governanceScore: 97.0,
      timestamp: "2026-06-18T05:00:00Z"
    },
    {
      id: "sc-hist-2",
      overallCeoScore: 91.8,
      executiveConfidence: 91.0,
      executiveReliability: 93.4,
      executiveStability: 92.5,
      executiveDrift: 8.4,
      conflictResolutionRate: 50.0, // only 1 of 2 conflicts resolved
      decisionAccuracy: 92.5,
      governanceScore: 91.2,
      timestamp: "2026-06-18T06:30:00Z"
    }
  ],
  executive_audit_logs: [
    {
      id: "log-001",
      timestamp: "2026-06-18T05:00:00Z",
      action: "System Orchestration Initialization",
      details: "Module 26 Executive Council activated as high-level decision coordinator.",
      operator: "Watchdog Daemon"
    },
    {
      id: "log-002",
      timestamp: "2026-06-18T05:30:00Z",
      action: "Decision Execution Lock",
      details: "Executed dec-001 migrating container pillar content parameters. Scaffolding structures deployed.",
      operator: "Execution Engine"
    }
  ],
  governance_alerts: [
    {
      id: "al-001",
      title: "Active Semantic Dispute on Title Override",
      severity: "CRITICAL",
      message: "Unresolved 'Prediction Conflict' between Learning Brain and Reality Validation prevents automated title override execution.",
      remediationAction: "Perform secondary multi-horizon simulation or request human intervention to choose conservative baseline.",
      resolved: false,
      detectedAt: "2026-06-18T06:06:00Z"
    }
  ],
  lastWatchdogRun: "2026-06-18T06:30:00Z"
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
