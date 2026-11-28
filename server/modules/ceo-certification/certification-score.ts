import { AuditScoreMatrix, CertificationLevel, CeoFailureReason, CeoCertificationReport } from './certification-types.js';
import { getCertificationDB } from './certification-db.js';
import { getRealityDB } from '../reality-validation/reality-db.js';
import { getCausalDB } from '../causal-intelligence/causal-db.js';
import { getPlannerDB } from '../autonomous-planner/planner-db.js';
import { getExecutiveDB } from '../executive-council/executive-db.js';
import { calculateExecutiveScores } from '../executive-council/executive-score.js';
import { getDoctrineDB } from '../executive-council/strategic-doctrine/doctrine-db.js';
import { calculateDoctrineScores } from '../executive-council/strategic-doctrine/doctrine-score.js';
import { getPolicyDB } from '../executive-council/strategic-policy/policy-db.js';
import { calculatePolicyScores } from '../executive-council/strategic-policy/policy-score.js';
import { getPortfolioDB } from '../executive-council/strategic-portfolio/portfolio-db.js';
import { calculatePortfolioScores as calculatePortfolioScoresExt } from '../executive-council/strategic-portfolio/portfolio-score.js';
import { calculateExecutiveMemoryScores } from '../executive-memory/memory-score.js';

/**
 * MASTER CERTIFICATION FORMULA
 * Accumulates weighted audits across all sublobs to determine overall level and compile failures.
 */
export function evaluateCertification(metrics: AuditScoreMatrix): CeoCertificationReport {
  const db = getCertificationDB();
  const realityDb = getRealityDB();
  const latestRealityReport = realityDb.reality_audits[0];
  
  // 1. Threshold checks and Failures generation
  const failures: CeoFailureReason[] = [];

  const checkThreshold = (category: string, title: string, actual: number, limit: number, desc?: string) => {
    if (actual < limit) {
      failures.push({
        id: `fail-${category.toLowerCase().replace(' ', '-')}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        category,
        title,
        reason: desc || `${title} score (${actual}) fell below required certification threshold (${limit}).`,
        thresholdScore: limit,
        actualScore: actual,
        critical: true
      });
    }
  };

  checkThreshold('Category A', 'YouTube Data Integrity', metrics.dataIntegrity, 85);
  checkThreshold('Category B', 'Vector Memory Quality', metrics.memoryQuality, 80);
  checkThreshold('Category C', 'Learning Brain Validation', metrics.brainIntelligence, 85);
  checkThreshold('Category D', 'Knowledge Graph Validation', metrics.knowledgeReliability, 80);
  checkThreshold('Category E', 'Channel Twin Validation', metrics.twinAccuracy, 85);
  checkThreshold('Category F', 'Counterfactual Engine Validation', metrics.simulationScore, 85);
  checkThreshold('Category G', 'Execution Engine Validation', metrics.executionReadiness, 90);
  checkThreshold('Category H', 'CEO Readiness Validation', metrics.ceoReadiness, 90);

  // Category I: Reality Validation (Module 23 Patch G Validation Layer)
  const realityIndex = metrics.realityValidation;
  // K4 — DULU: fallback 91 bila tidak ada laporan reality. Sekarang null.
  const predictionAccuracy: number | null = latestRealityReport ? latestRealityReport.realityAccuracyScore : null;
  const hasHighDrift = realityDb.drift_events.some(d => d.driftSeverity === 'high');
  const hasMediumDrift = realityDb.drift_events.some(d => d.driftSeverity === 'medium');

  checkThreshold('Category I', 'Reality Validation Index', realityIndex, 90, `Reality index of (${realityIndex.toFixed(1)}) fell below autonomic autopilot target threshold (90)`);
  if (predictionAccuracy !== null) {
    checkThreshold('Category I', 'Prediction Accuracy Threshold', predictionAccuracy, 90, `Closed-loop validation accuracy average (${predictionAccuracy.toFixed(1)}) is lower than safety guidelines (90%)`);
  }
  
  if (hasHighDrift) {
    failures.push({
      id: `fail-category-i-critdrift-${Date.now()}`,
      category: 'Category I',
      title: 'Critical Drift Severity Incident',
      reason: 'Platform auto-failed certification because active Prediction or Brain drift exceeds Medium threshold limits.',
      thresholdScore: 2, // low/medium
      actualScore: 3, // scale value for High
      critical: true
    });
  }

  // Category J: Causal Intelligence Validation (Module 24)
  let causalConf: number | null = null;
  let causalSuccess: number | null = null;
  let causalDriftSeverity = "None";
  try {
    const causalDb = getCausalDB();
    const latestCausalScore = causalDb.causal_scores[0];
    if (latestCausalScore) {
      causalConf = latestCausalScore.overallCausalConfidence;
      causalSuccess = latestCausalScore.overallValidationSuccessRate;
      causalDriftSeverity = latestCausalScore.driftSeverity;
    }
  } catch (err) {
    console.warn("Failed to read causal score for certification check.", err);
  }

  // Enforce Category J Threshold conditions:
  // - causal confidence < 90
  // - validation success < 90%
  // - drift severity = High
  if (causalConf !== null && causalConf < 90) {
    failures.push({
      id: `fail-category-j-confidence-${Date.now()}`,
      category: 'Category J',
      title: 'Low Causal Confidence Threshold',
      reason: `Causal Reasoning confidence (${causalConf.toFixed(1)}%) is below autonomic requirements (90%).`,
      thresholdScore: 90,
      actualScore: causalConf,
      critical: true
    });
  }

  if (causalSuccess !== null && causalSuccess < 90) {
    failures.push({
      id: `fail-category-j-success-${Date.now()}`,
      category: 'Category J',
      title: 'Low Counterfactual Validation Success',
      reason: `Causal path validation success rate (${causalSuccess.toFixed(1)}%) fell below requested threshold (90%).`,
      thresholdScore: 90,
      actualScore: causalSuccess,
      critical: true
    });
  }

  if (causalDriftSeverity === 'High') {
    failures.push({
      id: `fail-category-j-drift-${Date.now()}`,
      category: 'Category J',
      title: 'Critical Causal Drift Severity Incident',
      reason: 'Platform auto-failed certification because active Causal Intelligence or Predictor drift reached High severity.',
      thresholdScore: 1, // Max acceptable is Medium/Low
      actualScore: 3, // scale value for high
      critical: true
    });
  }

  // Category K: Autonomous Strategic Planning (Module 25)
  let roadmapConfidence: number | null = null;
  let strategySuccess: number | null = null;
  let replanningReliability: number | null = null;
  try {
    const plannerDb = getPlannerDB();
    const latestPlannerScore = plannerDb.planner_scores[0];
    if (latestPlannerScore) {
      roadmapConfidence = latestPlannerScore.overallRoadmapConfidence;
      strategySuccess = latestPlannerScore.strategySuccessRate;
      replanningReliability = latestPlannerScore.replanningReliability;
    }
  } catch (err) {
    console.warn("Failed to read planner score for certification check.", err);
  }

  // Enforce Category K Threshold conditions:
  // - roadmap confidence < 90
  // - strategy success < 90%
  // - replanning reliability < 90%
  if (roadmapConfidence !== null && roadmapConfidence < 90) {
    failures.push({
      id: `fail-category-k-roadmap-confidence-${Date.now()}`,
      category: 'Category K',
      title: 'Low Roadmap Confidence Level',
      reason: `Strategic Roadmap confidence level (${roadmapConfidence.toFixed(1)}%) is below autonomic requirements (90%).`,
      thresholdScore: 90,
      actualScore: roadmapConfidence,
      critical: true
    });
  }

  if (strategySuccess !== null && strategySuccess < 90) {
    failures.push({
      id: `fail-category-k-strategy-success-${Date.now()}`,
      category: 'Category K',
      title: 'Low Strategy Success Rate',
      reason: `Autonomous Strategy Success Rate (${strategySuccess.toFixed(1)}%) fell below requested threshold (90%).`,
      thresholdScore: 90,
      actualScore: strategySuccess,
      critical: true
    });
  }

  if (replanningReliability !== null && replanningReliability < 90) {
    failures.push({
      id: `fail-category-k-replanning-reliability-${Date.now()}`,
      category: 'Category K',
      title: 'Low Replanning Reliability index',
      reason: `Autonomic Continuous Replanning reliability coefficient (${replanningReliability.toFixed(1)}%) is below required safety margins (90%).`,
      thresholdScore: 90,
      actualScore: replanningReliability,
      critical: true
    });
  }

  // Category L: Executive Governance (Module 26)
  let govScore: number | null = null;
  let confResolutionAcc: number | null = null;
  let execReliability: number | null = null;
  let execDecisionAcc: number | null = null;
  try {
    const execDb = getExecutiveDB();
    const scores = calculateExecutiveScores(execDb);
    govScore = scores.governanceScore;
    confResolutionAcc = scores.conflictResolutionRate;
    execReliability = scores.executiveReliability;
    execDecisionAcc = scores.decisionAccuracy;
  } catch (err) {
    console.warn("Failed to read executive score for certification check.", err);
  }

  if (govScore !== null && govScore < 90) {
    failures.push({
      id: `fail-category-l-gov-score-${Date.now()}`,
      category: 'Category L',
      title: 'Low Executive Governance Score',
      reason: `Executive Governance overall score (${govScore.toFixed(1)}%) is below required safety threshold (90%).`,
      thresholdScore: 90,
      actualScore: govScore,
      critical: true
    });
  }

  if (confResolutionAcc !== null && confResolutionAcc < 90) {
    failures.push({
      id: `fail-category-l-conf-resolution-${Date.now()}`,
      category: 'Category L',
      title: 'Low Conflict Resolution Accuracy',
      reason: `Multi-agent conflict resolution accuracy rate (${confResolutionAcc.toFixed(1)}%) fell below strict governance thresholds (90%).`,
      thresholdScore: 90,
      actualScore: confResolutionAcc,
      critical: true
    });
  }

  if (execReliability !== null && execReliability < 90) {
    failures.push({
      id: `fail-category-l-reliability-${Date.now()}`,
      category: 'Category L',
      title: 'Low Executive Reliability index',
      reason: `Council decision-making reliability index (${execReliability.toFixed(1)}%) is below required guidelines (90%).`,
      thresholdScore: 90,
      actualScore: execReliability,
      critical: true
    });
  }

  if (execDecisionAcc !== null && execDecisionAcc < 90) {
    failures.push({
      id: `fail-category-l-decision-accuracy-${Date.now()}`,
      category: 'Category L',
      title: 'Low Executive Decision Accuracy',
      reason: `Consensus outcome tracking accuracy coefficient (${execDecisionAcc.toFixed(1)}%) is lower than autonomic standards (90%).`,
      thresholdScore: 90,
      actualScore: execDecisionAcc,
      critical: true
    });
  }

  // --- Category M: Strategic Doctrine Validation (Module 26 Patch B) ---
  let doctrineHealth: number | null = null;
  let constIntegrity: number | null = null;
  let conflictAcc: number | null = null;
  try {
    const docDb = getDoctrineDB();
    const docScores = calculateDoctrineScores(docDb.strategic_doctrines, docDb.doctrine_conflicts);
    doctrineHealth = docScores.overallDoctrineHealth;
    constIntegrity = docScores.constitutionIntegrity;
    conflictAcc = docScores.conflictResolutionAccuracy;
  } catch (err) {
    console.warn("Failed to load doctrine score for Category M checks.", err);
  }

  if (doctrineHealth !== null && doctrineHealth < 90) {
    failures.push({
      id: `fail-category-m-health-${Date.now()}`,
      category: 'Category M',
      title: 'Low Doctrine Health',
      reason: `Strategic doctrine overall health score (${doctrineHealth.toFixed(1)}%) fell below required certification threshold (90%).`,
      thresholdScore: 90,
      actualScore: doctrineHealth,
      critical: true
    });
  }

  if (constIntegrity !== null && constIntegrity < 90) {
    failures.push({
      id: `fail-category-m-const-${Date.now()}`,
      category: 'Category M',
      title: 'Low Constitution Integrity',
      reason: `Executive Constitution integrity coefficient (${constIntegrity.toFixed(1)}%) fell below required certification threshold (90%).`,
      thresholdScore: 90,
      actualScore: constIntegrity,
      critical: true
    });
  }

  if (conflictAcc !== null && conflictAcc < 90) {
    failures.push({
      id: `fail-category-m-conflict-${Date.now()}`,
      category: 'Category M',
      title: 'Low Doctrine Conflict Accuracy',
      reason: `Strategic doctrine conflict resolution accuracy (${conflictAcc.toFixed(1)}%) fell below required certification threshold (90%).`,
      thresholdScore: 90,
      actualScore: conflictAcc,
      critical: true
    });
  }

  // --- Category N: Strategic Policy Validation (Module 26 Patch C) ---
  let policyAlignmentScore: number | null = null;
  let policyDriftSafety: number | null = null;
  let resolvedPolicyConflictsRate: number | null = null;
  try {
    const polDb = getPolicyDB();
    const polScores = calculatePolicyScores(polDb.strategic_policies, polDb.policy_conflicts, polDb.policy_violations);
    policyAlignmentScore = polScores.policyAccuracy;
    // K4 — policyDriftRate kini bisa null (tidak ada policy ACTIVE/
    // WARNING). DULU: `100 - null` = 100, drift-safety sempurna karangan.
    // Sekarang: drift tidak terukur -> drift-safety ikut null.
    policyDriftSafety = polScores.policyDriftRate !== null ? 100 - polScores.policyDriftRate : null;
    resolvedPolicyConflictsRate = polScores.policyConflictAccuracy;
  } catch (err) {
    console.warn("Failed to load policy score for Category N checks.", err);
  }

  if (policyAlignmentScore !== null && policyAlignmentScore < 90) {
    failures.push({
      id: `fail-category-n-alignment-${Date.now()}`,
      category: 'Category N',
      title: 'Low Policy Alignment Rate',
      reason: `Overall Strategic Policy alignment index (${policyAlignmentScore.toFixed(1)}%) is below autonomic requirements (90%).`,
      thresholdScore: 90,
      actualScore: policyAlignmentScore,
      critical: true
    });
  }

  if (policyDriftSafety !== null && policyDriftSafety < 90) {
    failures.push({
      id: `fail-category-n-drift-${Date.now()}`,
      category: 'Category N',
      title: 'High Policy Drift Rate',
      reason: `Strategic policy drift-safety limits score (${policyDriftSafety.toFixed(1)}%) fell below guidelines (90%).`,
      thresholdScore: 90,
      actualScore: policyDriftSafety,
      critical: true
    });
  }

  if (resolvedPolicyConflictsRate !== null && resolvedPolicyConflictsRate < 90) {
    failures.push({
      id: `fail-category-n-conflicts-${Date.now()}`,
      category: 'Category N',
      title: 'Low Policy Conflict Resolution Rate',
      reason: `Enforce Strategic Policy conflict resolution rate (${resolvedPolicyConflictsRate.toFixed(1)}%) is below standard safety bounds (90%).`,
      thresholdScore: 90,
      actualScore: resolvedPolicyConflictsRate,
      critical: true
    });
  }

  // --- Category O: Strategic Portfolio Governance (Module 26 Patch D) ---
  let portfolioHealth: number | null = null;
  let allocationAccuracy: number | null = null;
  let riskGovernance: number | null = null;
  try {
    const portDb = getPortfolioDB();
    // K4 — DULU: bila tidak ada risiko tersimpan, dipakai objek karangan
    // (portfolioRiskIndex 10, diversificationScore 90, dst). Sekarang:
    // hitung hanya bila ada risiko nyata; bila tidak ada, skor tetap null.
    if (portDb.portfolio_risks && portDb.portfolio_risks.length > 0) {
      const portScore = calculatePortfolioScoresExt(
        portDb.strategic_portfolios,
        portDb.portfolio_allocations,
        portDb.portfolio_risks[0],
        portDb.portfolio_performance
      );
      portfolioHealth = portScore.portfolioHealth;
      allocationAccuracy = portScore.allocationAccuracy;
      riskGovernance = portScore.riskManagement;
    }
  } catch (err) {
    console.warn("Failed to load portfolio scores for Category O checks.", err);
  }

  if (portfolioHealth !== null && portfolioHealth < 90) {
    failures.push({
      id: `fail-category-o-health-${Date.now()}`,
      category: 'Category O',
      title: 'Suboptimal Portfolio Health Index',
      reason: `Ecosystem Portfolio Health index (${portfolioHealth.toFixed(1)}%) is below autonomic requirements (90%).`,
      thresholdScore: 90,
      actualScore: portfolioHealth,
      critical: true
    });
  }

  if (allocationAccuracy !== null && allocationAccuracy < 90) {
    failures.push({
      id: `fail-category-o-accuracy-${Date.now()}`,
      category: 'Category O',
      title: 'Low Capital Allocation Accuracy',
      reason: `Ecosystem capital allocation accuracy (${allocationAccuracy.toFixed(1)}%) is below standard safety bounds (90%).`,
      thresholdScore: 90,
      actualScore: allocationAccuracy,
      critical: true
    });
  }

  if (riskGovernance !== null && riskGovernance < 90) {
    failures.push({
      id: `fail-category-o-risk-${Date.now()}`,
      category: 'Category O',
      title: 'Unsecured Portfolio Risk Management',
      reason: `Ecosystem risk management score (${riskGovernance.toFixed(1)}%) failed safety thresholds (90%). Check concentrated high-risk allocations.`,
      thresholdScore: 90,
      actualScore: riskGovernance,
      critical: true
    });
  }

  // --- Category P: Executive Memory Validation (Module 27) ---
  let memoryIntegrity: number | null = null;
  let knowledgeQuality: number | null = null;
  let lessonAccuracy: number | null = null;
  let retrievalReliability: number | null = null;

  try {
    const memScores = calculateExecutiveMemoryScores();
    memoryIntegrity = memScores.memoryIntegrity;
    knowledgeQuality = memScores.knowledgeQuality;
    lessonAccuracy = memScores.lessonAccuracy;
    retrievalReliability = memScores.retrievalReliability;
  } catch (err) {
    console.warn("Failed to load memory scores for Category P checks.", err);
  }

  // Trigger certification failure if Integrity < 90, Quality < 90, Lesson Accuracy < 90, Retrieval Reliability < 90
  if (memoryIntegrity !== null && memoryIntegrity < 90) {
    failures.push({
      id: `fail-category-p-integrity-${Date.now()}`,
      category: 'Category P',
      title: 'Low Memory Integrity Threshold',
      reason: `Executive Memory structural integrity index (${memoryIntegrity.toFixed(1)}%) is below standard safety bounds (90%).`,
      thresholdScore: 90,
      actualScore: memoryIntegrity,
      critical: true
    });
  }

  if (knowledgeQuality !== null && knowledgeQuality < 90) {
    failures.push({
      id: `fail-category-p-knowledge-${Date.now()}`,
      category: 'Category P',
      title: 'Low Knowledge Quality Threshold',
      reason: `Institutional Knowledge Quality index (${knowledgeQuality.toFixed(1)}%) is below autonomic requirements (90%).`,
      thresholdScore: 90,
      actualScore: knowledgeQuality,
      critical: true
    });
  }

  if (lessonAccuracy !== null && lessonAccuracy < 90) {
    failures.push({
      id: `fail-category-p-lessons-${Date.now()}`,
      category: 'Category P',
      title: 'Low Lessons Accuracy Threshold',
      reason: `Memory Lessons-learned accuracy index (${lessonAccuracy.toFixed(1)}%) is below required safety limits (90%).`,
      thresholdScore: 90,
      actualScore: lessonAccuracy,
      critical: true
    });
  }

  if (retrievalReliability !== null && retrievalReliability < 90) {
    failures.push({
      id: `fail-category-p-retrieval-${Date.now()}`,
      category: 'Category P',
      title: 'Suboptimal Retrieval Reliability',
      reason: `Semantic memory retrieval reliability index (${retrievalReliability.toFixed(1)}%) is below autonomic thresholds (90%).`,
      thresholdScore: 90,
      actualScore: retrievalReliability,
      critical: true
    });
  }

  // 2. Master Certification Formula: Weighted average calculation (balanced allocation)
  // Nilai awal; selalu ditimpa salah satu cabang rumus berbobot di bawah.
  let overallScore = 0;
  if (typeof metrics.executiveMemory === 'number') {
    // All 16 metrics! Fully loaded organizational memory layout:
    overallScore = Math.round(
      metrics.dataIntegrity * 0.05 +
      metrics.memoryQuality * 0.05 +
      metrics.brainIntelligence * 0.05 +
      metrics.knowledgeReliability * 0.05 +
      metrics.twinAccuracy * 0.05 +
      metrics.simulationScore * 0.05 +
      metrics.executionReadiness * 0.05 +
      metrics.ceoReadiness * 0.05 +
      metrics.realityValidation * 0.06 +
      metrics.causalIntelligence * 0.06 +
      metrics.autonomousPlanning * 0.07 +
      metrics.executiveGovernance * 0.07 +
      metrics.strategicDoctrine * 0.08 +
      metrics.strategicPolicy * 0.08 +
      metrics.strategicPortfolio * 0.08 +
      metrics.executiveMemory * 0.10
    );
  } else if (typeof metrics.strategicPortfolio === 'number') {
    // All 15 metrics! Fully loaded self-optimizing system layout:
    overallScore = Math.round(
      metrics.dataIntegrity * 0.05 +
      metrics.memoryQuality * 0.05 +
      metrics.brainIntelligence * 0.05 +
      metrics.knowledgeReliability * 0.05 +
      metrics.twinAccuracy * 0.05 +
      metrics.simulationScore * 0.05 +
      metrics.executionReadiness * 0.05 +
      metrics.ceoReadiness * 0.05 +
      metrics.realityValidation * 0.07 +
      metrics.causalIntelligence * 0.07 +
      metrics.autonomousPlanning * 0.08 +
      metrics.executiveGovernance * 0.08 +
      metrics.strategicDoctrine * 0.10 +
      metrics.strategicPolicy * 0.10 +
      metrics.strategicPortfolio * 0.10
    );
  } else if (typeof metrics.strategicPolicy === 'number') {
    // All 14 metrics! Let's do a balanced weighted formula:
    overallScore = Math.round(
      metrics.dataIntegrity * 0.06 +
      metrics.memoryQuality * 0.06 +
      metrics.brainIntelligence * 0.06 +
      metrics.knowledgeReliability * 0.06 +
      metrics.twinAccuracy * 0.06 +
      metrics.simulationScore * 0.06 +
      metrics.executionReadiness * 0.06 +
      metrics.ceoReadiness * 0.06 +
      metrics.realityValidation * 0.08 +
      metrics.causalIntelligence * 0.08 +
      metrics.autonomousPlanning * 0.08 +
      metrics.executiveGovernance * 0.08 +
      metrics.strategicDoctrine * 0.10 +
      metrics.strategicPolicy * 0.10
    );
  } else if (typeof metrics.strategicDoctrine === 'number') {
    // All 13 metrics! Let's do a balanced weighted formula:
    overallScore = Math.round(
      metrics.dataIntegrity * 0.07 +
      metrics.memoryQuality * 0.07 +
      metrics.brainIntelligence * 0.07 +
      metrics.knowledgeReliability * 0.07 +
      metrics.twinAccuracy * 0.07 +
      metrics.simulationScore * 0.07 +
      metrics.executionReadiness * 0.07 +
      metrics.ceoReadiness * 0.07 +
      metrics.realityValidation * 0.07 +
      metrics.causalIntelligence * 0.07 +
      metrics.autonomousPlanning * 0.08 +
      metrics.executiveGovernance * 0.09 +
      metrics.strategicDoctrine * 0.10
    );
  } else if (typeof metrics.executiveGovernance === 'number') {
    // All 12 metrics! Let's do a weighted formula:
    overallScore = Math.round(
      metrics.dataIntegrity * 0.08 +
      metrics.memoryQuality * 0.08 +
      metrics.brainIntelligence * 0.08 +
      metrics.knowledgeReliability * 0.08 +
      metrics.twinAccuracy * 0.08 +
      metrics.simulationScore * 0.08 +
      metrics.executionReadiness * 0.08 +
      metrics.ceoReadiness * 0.08 +
      metrics.realityValidation * 0.08 +
      metrics.causalIntelligence * 0.08 +
      metrics.autonomousPlanning * 0.09 +
      metrics.executiveGovernance * 0.11
    );
  } else if (typeof metrics.autonomousPlanning === 'number' && typeof metrics.causalIntelligence === 'number') {
    // All 11 metrics! Let's do a weighted formula:
    overallScore = Math.round(
      metrics.dataIntegrity * 0.09 +
      metrics.memoryQuality * 0.09 +
      metrics.brainIntelligence * 0.09 +
      metrics.knowledgeReliability * 0.09 +
      metrics.twinAccuracy * 0.09 +
      metrics.simulationScore * 0.09 +
      metrics.executionReadiness * 0.09 +
      metrics.ceoReadiness * 0.09 +
      metrics.realityValidation * 0.09 +
      metrics.causalIntelligence * 0.09 +
      metrics.autonomousPlanning * 0.10
    );
  } else if (typeof metrics.causalIntelligence === 'number') {
    overallScore = Math.round(
      metrics.dataIntegrity * 0.10 +
      metrics.memoryQuality * 0.10 +
      metrics.brainIntelligence * 0.10 +
      metrics.knowledgeReliability * 0.10 +
      metrics.twinAccuracy * 0.10 +
      metrics.simulationScore * 0.10 +
      metrics.executionReadiness * 0.10 +
      metrics.ceoReadiness * 0.10 +
      metrics.realityValidation * 0.10 +
      metrics.causalIntelligence * 0.10
    );
  } else {
    overallScore = Math.round(
      metrics.dataIntegrity * 0.1125 +
      metrics.memoryQuality * 0.1125 +
      metrics.brainIntelligence * 0.1125 +
      metrics.knowledgeReliability * 0.1125 +
      metrics.twinAccuracy * 0.1125 +
      metrics.simulationScore * 0.1125 +
      metrics.executionReadiness * 0.1125 +
      metrics.ceoReadiness * 0.1125 +
      metrics.realityValidation * 0.10
    );
  }

  // 3. Status decision
  const hasFailures = failures.length > 0;
  const status = hasFailures ? 'failed' : 'passed';

  // 4. Certification Level Evaluation with L4 / L5 strict constraints
  let certificationLevel: CertificationLevel = 'LEVEL 0';
  
  const meetsL5 = overallScore >= 95 && !hasFailures && realityIndex >= 95 && predictionAccuracy !== null && predictionAccuracy >= 95 && !hasHighDrift && !hasMediumDrift;
  const meetsL4 = overallScore >= 90 && !hasFailures && realityIndex >= 90 && predictionAccuracy !== null && predictionAccuracy >= 90 && !hasHighDrift;

  if (meetsL5) {
    certificationLevel = 'LEVEL 5'; // Self Optimizing
  } else if (meetsL4) {
    certificationLevel = 'LEVEL 4'; // Autonomous (Strict certification match)
  } else if (overallScore >= 80) {
    certificationLevel = 'LEVEL 3'; // Semi Autonomous
  } else if (overallScore >= 70) {
    certificationLevel = 'LEVEL 2'; // Assisted
  } else if (overallScore >= 50) {
    certificationLevel = 'LEVEL 1'; // Experimental
  } else {
    certificationLevel = 'LEVEL 0'; // Not Ready
  }

  // 5. Confidence, Freshness & Dynamic Drift Indicators
  // K4 — DULU: Math.round(93 + Math.random()*4) — confidence 93–97% karangan.
  // Sekarang: persentase kategori yang benar-benar terukur dari data
  // (ukuran cakupan audit, bukan klaim akurasi).
  const _measuredScores = [causalConf, causalSuccess, roadmapConfidence, strategySuccess, replanningReliability, govScore, confResolutionAcc, execReliability, execDecisionAcc, doctrineHealth, constIntegrity, conflictAcc, policyAlignmentScore, policyDriftSafety, resolvedPolicyConflictsRate, portfolioHealth, allocationAccuracy, riskGovernance, memoryIntegrity, knowledgeQuality, lessonAccuracy, retrievalReliability, predictionAccuracy];
  const _measuredCount = _measuredScores.filter((s): s is number => typeof s === 'number').length;
  const confidence = Math.round((_measuredCount / _measuredScores.length) * 100);
  const freshness = 100; // freshly evaluated at this execution moment
  
  // Calculate variance delta from previous historical evaluations
  let drift = 0;
  const history = db.ceo_certifications || [];
  if (history.length > 0) {
    const prev = history[0];
    drift = parseFloat(Math.abs(prev.overallScore - overallScore).toFixed(2));
  }

  // Risk Index evaluation: increases with high variance, lower executing reliability or pending alerts
  const baseRisk = 100 - overallScore;
  const failureMultiplier = failures.length * 6;
  const riskIndex = Math.min(100, Math.max(0, baseRisk + failureMultiplier));

  // Gaps to reaching Level 4 Guidance compiling
  const gapsToNextLevel: string[] = [];
  if (metrics.dataIntegrity < 90) gapsToNextLevel.push("Establish robust OAuth retry safeguards to prevent token renewal lockouts.");
  if (metrics.memoryQuality < 85) gapsToNextLevel.push("Expand multi-dimensional vector coverage to bypass low confidence memory recalls.");
  if (metrics.brainIntelligence < 90) gapsToNextLevel.push("Calibrate learning patterns with cross-referenced historic performance databases.");
  if (metrics.knowledgeReliability < 85) gapsToNextLevel.push("Refine Graph node structures and relationships to reduce unmapped semantic node density gaps.");
  if (metrics.twinAccuracy < 90) gapsToNextLevel.push("Enrich the Dynamic Digital Creator Twin profile with long-form preference weights.");
  if (metrics.simulationScore < 90) gapsToNextLevel.push("Improve counterfactual forecasting algorithms to lower simulation error bounds under high risk variance.");
  if (metrics.executionReadiness < 93) gapsToNextLevel.push("Safeguard executing transactions against lockouts and increase approval alignment coefficients.");
  if (metrics.ceoReadiness < 93) gapsToNextLevel.push("Perform regular readiness audits on overall cognitive and systemic health indexes.");
  if (realityIndex < 90) gapsToNextLevel.push("Enhance reality validation indexes above 90% by linking larger samples of actual YouTube outcome videos.");
  if (predictionAccuracy !== null && predictionAccuracy < 90) gapsToNextLevel.push("Calibrate prediction accuracy rates across brain and twin simulators to reduce error delta margins below 10%.");
  if (hasHighDrift) gapsToNextLevel.push("Remediate rapid predictive and preference model drifts to lower system velocity variations.");
  if (metrics.strategicPolicy && metrics.strategicPolicy < 90) gapsToNextLevel.push("Synthesize doctrines to policies, reconcile and resolve critical overlaps, and activate policy firewalls.");
  if (metrics.strategicPortfolio && metrics.strategicPortfolio < 90) gapsToNextLevel.push("Optimize strategic initiatives, resolve over-allocation via priority-allocation, and minimize high-risk budgets.");
  if (metrics.executiveMemory && metrics.executiveMemory < 90) gapsToNextLevel.push("Close organizational knowledge discrepancies, re-validate lessons learned outcomes, and solve memory broken links.");

  if (gapsToNextLevel.length === 0 && certificationLevel === 'LEVEL 4') {
    gapsToNextLevel.push("Subsystems conform fully to LEVEL 4. To reach LEVEL 5 Self-Optimizing: elevate all audit metrics consistently above 95% threshold scores, eliminate all Medium/High drift events, and initiate continuous feedback runs.");
  }

  const effortToCloseGaps = JSON.stringify({
    'Category A: Data Integrity': '12 Engineering Hours - Implement persistent OAuth background validation tasks.',
    'Category B: Memory Quality': '16 Engineering Hours - Scale node clustering indices in Vector stores.',
    'Category C: Brain Intelligence': '20 Engineering Hours - Calibrate decision prediction intervals using deeper model runs.',
    'Category D: Knowledge Reliability': '10 Engineering Hours - Cleanse orphaned semantic tags and refresh graph density profiles.',
    'Category E: Twin Accuracy': '18 Core Hours - Run direct preference telemetry audits to minimize drift indexes.',
    'Category F: Counterfactual Simulation': '24 Engineering Hours - Tune Monte Carlo prediction loops for low error thresholds.',
    'Category G: Execution Readiness': '14 Core Hours - Establish transaction rollback locks and automated rescue queues.',
    'Category H: CEO Readiness': '8 Engineering Hours - Set up periodic cron triggers on full system sanity meters.',
    'Category I: Reality Validation': '32 Engineering Hours - Bind deep analytics streams directly into the active closed loop feedback tracker.',
    'Category N: Strategic Policy Validation': '14 Engineering Hours - Formulate automated policy generation agents, and monitor policy drifts.',
    'Category O: Strategic Portfolio Governance': '12 Engineering Hours - Resolve over-allocations, scale high-impact initiatives, and enforce risk diversification parameters.',
    'Category P: Executive Memory Validation': '10 Engineering Hours - Resolve watchdog warnings, resolve memory broker relationship discrepancies, and validate historical feedback logs.'
  }, null, 2);

  return {
    certId: `cert-${Date.now()}`,
    timestamp: new Date().toISOString(),
    overallScore,
    certificationLevel,
    status,
    metrics,
    confidence,
    freshness,
    drift,
    riskIndex,
    failures,
    gapsToNextLevel,
    effortToCloseGaps
  };
}
