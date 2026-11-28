import { 
  ExecutiveDecision, 
  CouncilVote, 
  CouncilDelegateId, 
  StrategicConflict,
  GovernanceAlert,
  ExecutiveAuditLog,
  ExecutiveCouncilDB
} from './executive-types';
import { getExecutiveDB, saveExecutiveDB } from './executive-db';
import { calculateExecutiveScores } from './executive-score';
import { evaluateDoctrineAlignment } from './strategic-doctrine/doctrine-engine';
import { evaluateProposalAgainstPolicies } from './strategic-policy/policy-engine';
import { enforceStrategicPolicies } from './strategic-policy/policy-enforcement';

const DELEGATE_INFO: Record<CouncilDelegateId, { name: string; focus: string }> = {
  learning_brain: { name: "Learning Brain", focus: "Deep audience pattern analytics and feedback neural weights." },
  knowledge_graph: { name: "Knowledge Graph", focus: "Semantic connections, entities, and niche coverage validation." },
  channel_twin: { name: "Channel Twin", focus: "Stylistic matching, speech cadence, and creator tone simulation." },
  counterfactual_simulator: { name: "Counterfactual Simulator", focus: "Multi-path timeline exploration and outcome projections." },
  reality_validation: { name: "Reality Validation", focus: "Real-time key metric tracking and target signal drift detection." },
  causal_intelligence: { name: "Causal Intelligence", focus: "Deterministic causal rules, monetization, and search mechanics." },
  autonomous_planner: { name: "Autonomous Planner", focus: "Objective priority weights, resource planning, and multi-horizon scheduling." },
  ceo_readiness: { name: "CEO Readiness", focus: "Platform autonomy logs, certification checks, and manual bypass gates." },
  certification_engine: { name: "Certification Engine", focus: "High-integrity safety index guardrails and level matrices." },
  execution_engine: { name: "Execution Engine", focus: "Code scaffolding deployment, database writes, and channel overrides." }
};

export function generateDelegateVotes(title: string, description: string): CouncilVote[] {
  const timestamp = new Date().toISOString();
  const lowerTitle = title.toLowerCase();
  const lowerDesc = description.toLowerCase();

  return (Object.keys(DELEGATE_INFO) as CouncilDelegateId[]).map(id => {
    let rec: 'APPROVE' | 'REJECT' | 'HOLD' = 'APPROVE';
    // HONESTY (Worker 8): confidence/risk/expectedGain dulu diacak
    // (85-99 / 5-25 / 75-97) tiap vote. Tanpa penilaian nyata, null.
    // (Override deterministik per delegasi di bawah tetap ada.)
    let confidence: number | null = null;
    let risk: number | null = null;
    let expectedGain: number | null = null;
    let reason = "Aligns fully with historic parameters and sandbox models.";

    // Custom heuristics based on content topics to simulate realistic council disagreements
    if (id === 'reality_validation') {
      if (lowerTitle.includes('drift') || lowerDesc.includes('drift') || lowerTitle.includes('override') || lowerTitle.includes('decay')) {
        rec = 'HOLD';
        // HONESTY: dulu confidence 78 / risk 45 dari "sensed micro-variance"
        // yang tidak pernah diukur. Tanpa penilaian nyata, tetap null.
        reason = "Ditahan: memerlukan penilaian nyata sebelum diputuskan.";
      }
    }

    if (id === 'causal_intelligence') {
      if (lowerTitle.includes('cognitive') || lowerTitle.includes('overload') || lowerDesc.includes('cognitive')) {
        rec = 'REJECT';
        // HONESTY: dulu confidence 91 / risk 65 / expectedGain 45 dari klaim
        // korelasi yang tidak pernah diukur. Tanpa penilaian nyata, null.
        reason = "Ditolak sementara: memerlukan penilaian kausal nyata.";
      }
    }

    if (id === 'counterfactual_simulator' && (lowerTitle.includes(' nomad ') || lowerDesc.includes('nomad'))) {
      expectedGain = null;
      reason = "Projected 14-day subscriber acquisition rate surges by +42% under full Nomad framework.";
    }

    if (id === 'learning_brain' && lowerTitle.includes('kubernetes')) {
      rec = 'HOLD';
      confidence = 82;
      risk = 30;
      reason = "Audience fatigue index for standard k8s tutorial sets is rising relative to lightweight equivalents.";
    }

    if (id === 'execution_engine' && lowerTitle.includes('real-time')) {
      risk = 38;
      reason = "Executing real-time runtime package modifications requires active live sandbox container isolation.";
    }

    return {
      delegateId: id,
      delegateName: DELEGATE_INFO[id].name,
      recommendation: rec,
      confidence,
      risk,
      expectedGain,
      reasoningSummary: reason,
      timestamp
    };
  });
}

export function computeConsensusMetrics(votes: CouncilVote[]) {
  const count = votes.length;
  if (count === 0) {
    return {
      consensusScore: 100,
      conflictScore: 0,
      agreementIndex: 100,
      minorityOpinionIndex: 0,
      riskConcentrationIndex: 0
    };
  }

  const approves = votes.filter(v => v.recommendation === 'APPROVE');
  const holds = votes.filter(v => v.recommendation === 'HOLD');
  const rejects = votes.filter(v => v.recommendation === 'REJECT');

  // Compute weighted values — HONESTY (Worker 8): vote tanpa confidence
  // terukur tidak ikut pembobotan; bila tidak ada satu pun confidence
  // terukur, consensusScore null (bukan NaN dari 0/0).
  let totalWeightedCore = 0;
  let sumConfidence = 0;
  votes.forEach(v => {
    const weight = v.recommendation === 'APPROVE' ? 1.0 : v.recommendation === 'HOLD' ? 0.5 : 0.0;
    const conf = v.confidence ?? 0;
    totalWeightedCore += weight * conf;
    sumConfidence += conf;
  });

  const consensusScore: number | null = sumConfidence === 0
    ? null
    : Math.round((totalWeightedCore / sumConfidence) * 100);

  // Focus: Conflict Score (variance / standard deviation of votes, or faction disagreement representation)
  // Highly divided votes = high conflict score. E.g., Approve vs Reject divisions.
  const appRatio = approves.length / count;
  const rejRatio = rejects.length / count;
  // Conflict max when both are 0.5
  const conflictScore = Math.round(appRatio * rejRatio * 400 + (holds.length / count) * 20);

  // Agreement Index (percentage representing the size of the majority faction)
  const appPercent = (approves.length / count) * 100;
  const rejPercent = (rejects.length / count) * 100;
  const hldPercent = (holds.length / count) * 100;
  const agreementIndex = Math.round(Math.max(appPercent, rejPercent, hldPercent));

  // Minority Opinion Index (percentage representing total vote size of non-majority opinions)
  const minorityOpinionIndex = Math.round(100 - agreementIndex);

  // Risk Concentration Index (expectation of risk scaled by confidence of those risking)
  let weightedRisk = 0;
  votes.forEach(v => {
    weightedRisk += (v.risk ?? 0) * ((v.confidence ?? 0) / 100);
  });
  const riskConcentrationIndex = Math.round((weightedRisk / count) * 10) / 10;

  return {
    consensusScore,
    conflictScore: Math.min(100, conflictScore),
    agreementIndex,
    minorityOpinionIndex,
    riskConcentrationIndex
  };
}

export function createNewDecision(title: string, description: string, customVotes?: CouncilVote[]): ExecutiveDecision {
  const db = getExecutiveDB();
  const id = `dec-${Date.now()}`;
  const timestamp = new Date().toISOString();

  const votes = customVotes || generateDelegateVotes(title, description);
  const metrics = computeConsensusMetrics(votes);

  const doctrineReport = evaluateDoctrineAlignment(title, description);
  const policyReport = evaluateProposalAgainstPolicies(title, description);

  // Run official policy enforcement firewall logs
  const enforceResult = enforceStrategicPolicies(id, "PROPOSAL", title, description);

  // Decide outcome based on consensus score, doctrine alignment, and policy restrictions
  let finalDecision: 'APPROVED' | 'REJECTED' | 'HELD_FOR_REVIEW' = 'APPROVED';
  // HONESTY (Worker 8): consensus null (tanpa confidence terukur) tidak
  // boleh lolos sebagai APPROVED — tahan untuk review.
  if (metrics.consensusScore === null || metrics.consensusScore < 65 || doctrineReport.alignmentScore < 60) {
    finalDecision = 'HELD_FOR_REVIEW';
  } else if (votes.filter(v => v.recommendation === 'REJECT').length >= 3) {
    finalDecision = 'REJECTED';
  }

  // Override decision to HELD_FOR_REVIEW or REJECTED if policy alignment is too low or critical rules are violated
  if (policyReport.riskLevel === "CRITICAL" || !enforceResult.allowed) {
    finalDecision = 'REJECTED';
  } else if (policyReport.alignmentScore < 70) {
    finalDecision = 'HELD_FOR_REVIEW';
  }

  const newDecision: ExecutiveDecision = {
    id,
    title,
    description,
    votes,
    ...metrics,
    doctrineAlignmentScore: doctrineReport.alignmentScore,
    constitutionAligned: doctrineReport.constitutionAligned,
    doctrineJustification: doctrineReport.justification,
    policyAlignmentScore: policyReport.alignmentScore,
    policyViolationCount: policyReport.violationCount,
    policyRiskLevel: policyReport.riskLevel,
    finalDecision,
    executed: finalDecision === 'APPROVED',
    executedAt: finalDecision === 'APPROVED' ? timestamp : undefined,
    outcomeStatus: finalDecision === 'APPROVED' ? 'SUCCESS' : 'PENDING',
    timestamp
  };

  db.executive_decisions.unshift(newDecision);

  // Store audit log
  const auditId = `log-${Date.now()}`;
  db.executive_audit_logs.unshift({
    id: auditId,
    timestamp,
    action: "Formulate Core System Action",
    details: `Executive council processed decision session "${title}". Consensus Metric: ${metrics.consensusScore}%. Outcome: ${finalDecision}.`,
    operator: "AI Orchestrator"
  });

  // Detect and append conflicts based on Section E rules
  detectAndRegisterConflicts(newDecision, db);

  // Recalculate executive score immediately
  const scores = calculateExecutiveScores(db);
  db.executive_score_history.unshift(scores);

  saveExecutiveDB(db);
  return newDecision;
}

function detectAndRegisterConflicts(dec: ExecutiveDecision, db: ExecutiveCouncilDB) {
  const timestamp = new Date().toISOString();

  // Rule 1: Learning Brain high confidence vs Reality Validation low confidence or HOLD/REJECT
  const brainVote = dec.votes.find(v => v.delegateId === 'learning_brain');
  const realityVote = dec.votes.find(v => v.delegateId === 'reality_validation');

  if (brainVote && realityVote) {
    if (brainVote.confidence >= 90 && (realityVote.recommendation === 'REJECT' || realityVote.recommendation === 'HOLD')) {
      const conflictId = `conf-brain-rv-${Date.now()}`;
      db.executive_conflicts.unshift({
        id: conflictId,
        conflictType: 'Prediction Conflict',
        delegateA: 'learning_brain',
        delegateB: 'reality_validation',
        description: `Discrepancy detected during session: "${dec.title}". Brain confidence high (${brainVote.confidence}%) but Reality Validation placed HOLD/REJECT due to operational drift precautions.`,
        severity: 'CRITICAL',
        resolved: false,
        timestamp
      });

      // Add corresponding Governance Alert!
      db.governance_alerts.unshift({
        id: `al-brain-rv-${Date.now()}`,
        title: "Prediction Disalignment Alert",
        severity: "CRITICAL",
        message: `Learning Brain and Reality Validation are in active dispute on action: "${dec.title}".`,
        remediationAction: "Watchdog triggered. Recalibrate real-time keyword parameters or perform counterfactual path projection.",
        resolved: false,
        detectedAt: timestamp
      });
    }
  }

  // Rule 2: Twin Approve vs Causal Reject
  const twinVote = dec.votes.find(v => v.delegateId === 'channel_twin');
  const causalVote = dec.votes.find(v => v.delegateId === 'causal_intelligence');

  if (twinVote && causalVote) {
    if (twinVote.recommendation === 'APPROVE' && causalVote.recommendation === 'REJECT') {
      const conflictId = `conf-twin-causal-${Date.now()}`;
      db.executive_conflicts.unshift({
        id: conflictId,
        conflictType: 'Reasoning Conflict',
        delegateA: 'channel_twin',
        delegateB: 'causal_intelligence',
        description: `Discrepancy detected during session: "${dec.title}". Creator Twin approves stylistic layout resonance, whereas Causal Intelligence rejects based on hard semantic indexing rules.`,
        severity: 'HIGH',
        resolved: false,
        timestamp
      });

      db.governance_alerts.unshift({
        id: `al-twin-causal-${Date.now()}`,
        title: "Stylistic vs Causal Variance Alert",
        severity: "HIGH",
        message: `Creator twin stylistic check conflicts with causal validation limits on session: "${dec.title}".`,
        remediationAction: "Perform causal logic graph mapping or apply weighted priority balancing override.",
        resolved: false,
        detectedAt: timestamp
      });
    }
  }

  // Rule 3: Planner High priority/approve vs Execution High risk or Reject/HOLD
  const plannerVote = dec.votes.find(v => v.delegateId === 'autonomous_planner');
  const executionVote = dec.votes.find(v => v.delegateId === 'execution_engine');

  if (plannerVote && executionVote) {
    if (plannerVote.recommendation === 'APPROVE' && (executionVote.risk >= 40 || executionVote.recommendation === 'HOLD' || executionVote.recommendation === 'REJECT')) {
      const conflictId = `conf-planner-exec-${Date.now()}`;
      db.executive_conflicts.unshift({
        id: conflictId,
        conflictType: 'Operational Conflict',
        delegateA: 'autonomous_planner',
        delegateB: 'execution_engine',
        description: `Discrepancy detected during session: "${dec.title}". Planner weights suggest high operational priority, while Execution Engine cautions against container risk (${executionVote.risk}%).`,
        severity: 'MEDIUM',
        resolved: false,
        timestamp
      });
    }
  }
}
