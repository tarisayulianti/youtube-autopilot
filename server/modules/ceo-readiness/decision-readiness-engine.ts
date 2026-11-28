import { 
  CEOReadinessReport, 
  AuditMetrics, 
  FailureAnalytic, 
  CEORecommendation,
  CeoMaturityHistoryLog
} from './readiness-types.js';

import { auditPredictionAccuracy } from './prediction-audit.js';
import { auditTwinAccuracy } from './twin-audit.js';
import { auditSimulationAccuracy } from './simulation-audit.js';
import { auditPatternStability } from './pattern-stability-audit.js';
import { auditKnowledgeConfidence } from './knowledge-graph-audit.js';
import { auditBrainHealth } from './brain-health-audit.js';
import { 
  auditDataQuality, 
  auditSystemReliability, 
  calculateOverallReadinessScore, 
  mapMaturityLevel 
} from './readiness-score-engine.js';

import { getReadinessDB, saveReadinessDB } from './readiness-db.js';
import { auditExecutionReadiness } from '../execution-engine/execution-score.js';

/**
 * executeCeoReadinessAudit
 * Compiles a comprehensive real-time audit report, evaluates triggers & thresholds, and logs traces.
 */
export function executeCeoReadinessAudit(forceFresh: boolean = false): CEOReadinessReport {
  const db = getReadinessDB();

  // 1. Return cached report if run in high-volume, unless forceFresh is set (Scalable 100k+ calculations rule)
  if (!forceFresh && db.ceo_readiness_reports && db.ceo_readiness_reports.length > 0) {
    const latest = db.ceo_readiness_reports[0];
    const reportTime = new Date(latest.auditDate).getTime();
    const nowTime = Date.now();
    // Cache for 10 seconds in development to avoid excessive compute during polling
    if (nowTime - reportTime < 10000) {
      return latest;
    }
  }

  // 2. Perform independent category sub-audits
  const predAudit = auditPredictionAccuracy();
  const twinAudit = auditTwinAccuracy();
  const simAudit = auditSimulationAccuracy();
  const stabAudit = auditPatternStability();
  const graphAudit = auditKnowledgeConfidence();
  const healthAudit = auditBrainHealth();
  const dataAudit = auditDataQuality();
  const reliabilityAudit = auditSystemReliability();
  const execAudit = auditExecutionReadiness();

  // 3. Assemble Audit Metrics
  const metrics: AuditMetrics = {
    predictionAccuracy: predAudit.score,
    twinAccuracy: twinAudit.score,
    simulationAccuracy: simAudit.score,
    patternStability: stabAudit.score,
    knowledgeConfidence: graphAudit.score,
    brainHealth: healthAudit.score,
    dataQuality: dataAudit.score,
    reliability: reliabilityAudit.score,
    // K4 — executionReadiness opsional: bila audit eksekusi null (belum
    // ada data eksekusi), kategori ini tidak dihitung (skor keseluruhan
    // memakai bobot 8 kategori, lihat calculateOverallReadinessScore).
    ...(execAudit ? { executionReadiness: execAudit.score } : {}),
  };

  const overallScore = calculateOverallReadinessScore(metrics);
  const maturityLevel = mapMaturityLevel(overallScore);

  // 4. Failure Diagnostics Scanner (Check against formal category targets)
  const failures: FailureAnalytic[] = [];
  const recommendations: CEORecommendation[] = [];

  // Failure Triggers
  if (metrics.predictionAccuracy < 90) {
    failures.push({
      id: 'f-pred-' + Date.now(),
      category: 'Prediction Accuracy',
      title: 'Prediction Deficit Detected in Dynamic Trait Matrices',
      reason: `Historical prediction error metrics show a MAPE delta below the mandatory 90% threshold (Current: ${metrics.predictionAccuracy}%).`,
      severity: 'WARNING',
      priority: 'MEDIUM',
      estimatedRecoveryImpact: 4
    });
    recommendations.push({
      id: 'r-pred-' + Date.now(),
      title: 'Optimize Trait Vectors',
      action: 'Run recursive training backpropagation iterations over last 50 actual candidate uploads to calibrate learning bias weights.',
      targetMetric: 'predictionAccuracy',
      priority: 'HIGH',
      estimatedImpactHours: 2
    });
  }

  if (metrics.twinAccuracy < 90) {
    failures.push({
      id: 'f-twin-' + Date.now(),
      category: 'Channel Twin Accuracy',
      title: 'Aesthetic Alignment Drift Detected in Twin Profile',
      reason: `Channel Twin classification mismatch rates exceed tolerance levels (Current: ${metrics.twinAccuracy}%).`,
      severity: 'WARNING',
      priority: 'MEDIUM',
      estimatedRecoveryImpact: 3
    });
  }

  if (metrics.simulationAccuracy < 85) {
    failures.push({
      id: 'f-sim-' + Date.now(),
      category: 'Counterfactual Simulation',
      title: 'Simulation Recall Level Fluctuation',
      reason: `Expected gain variance and format trial accuracy is below the 85% requirement.`,
      severity: 'INFO',
      priority: 'LOW',
      estimatedRecoveryImpact: 2
    });
  }

  if (metrics.patternStability < 80) {
    failures.push({
      id: 'f-stab-' + Date.now(),
      category: 'Pattern Stability',
      title: 'Active Pattern Drift and High Confidence Decay',
      reason: `High fluctuation in user choice logs and meta consistency index is lower than the mandatory 80% mark.`,
      severity: 'CRITICAL',
      priority: 'HIGH',
      estimatedRecoveryImpact: 8
    });
    recommendations.push({
      id: 'r-stab-' + Date.now(),
      title: 'Reinforced Rule Validation',
      action: 'Verify or flag the top 10 core candidate decision blocks as verified rules in brain_patterns database.',
      targetMetric: 'patternStability',
      priority: 'HIGH',
      estimatedImpactHours: 4
    });
  }

  if (metrics.knowledgeConfidence < 85) {
    failures.push({
      id: 'f-graph-' + Date.now(),
      category: 'Knowledge Graph Confidence',
      title: 'Relational Confidence Sink',
      reason: `Graph node and edge weights are showing temporary accuracy decay.`,
      severity: 'WARNING',
      priority: 'MEDIUM',
      estimatedRecoveryImpact: 5
    });
  }

  if (metrics.brainHealth < 90) {
    failures.push({
      id: 'f-brain-' + Date.now(),
      category: 'Brain Health',
      title: 'Training Freshness Fatigue',
      reason: `Low continuous feedback iteration patterns logged recently.`,
      severity: 'INFO',
      priority: 'LOW',
      estimatedRecoveryImpact: 3
    });
  }

  if (metrics.dataQuality < 95) {
    failures.push({
      id: 'f-dq-' + Date.now(),
      category: 'Data Quality',
      title: 'Orphan Metadata Elements Found',
      reason: `Orphan or null elements detected across dynamic sandbox simulations history logs.`,
      severity: 'CRITICAL',
      priority: 'HIGH',
      estimatedRecoveryImpact: 6
    });
  }

  if (metrics.reliability < 95) {
    failures.push({
      id: 'f-rel-' + Date.now(),
      category: 'System Reliability',
      title: 'Service Call Deficiencies Detected',
      reason: `Anomalies during webhook routing validations.`,
      severity: 'CRITICAL',
      priority: 'HIGH',
      estimatedRecoveryImpact: 10
    });
  }

  // Fallback Recommendations if platform is extremely healthy
  if (recommendations.length === 0) {
    recommendations.push({
      id: 'r-gen-opt-' + Date.now(),
      title: 'Continuous Sandbox Stress Training',
      action: 'Execute high-throughput simulated trials with N=100 configuration cycles to increase database pattern volume.',
      targetMetric: 'brainHealth',
      priority: 'LOW',
      estimatedImpactHours: 1
    });
    recommendations.push({
      id: 'r-gen-clean-' + Date.now(),
      title: 'Run Storage Garbage Collection',
      action: 'Surgical drop of expired sandbox simulation records older than 30 days of creation.',
      targetMetric: 'dataQuality',
      priority: 'LOW',
      estimatedImpactHours: 0.5
    });
  }

  // 5. Construct Report Structure
  const report: CEOReadinessReport = {
    reportId: 'rep-' + Date.now(),
    auditDate: new Date().toISOString(),
    overallScore,
    maturityLevel,
    metrics,
    predictionDetails: predAudit.details,
    twinDetails: twinAudit.details,
    simulationDetails: simAudit.details,
    stabilityDetails: stabAudit.details,
    knowledgeDetails: graphAudit.details,
    brainDetails: healthAudit.details,
    dataQualityDetails: dataAudit.details,
    reliabilityDetails: reliabilityAudit.details,
    executionDetails: {
      score: execAudit.score,
      queueReliability: execAudit.queueReliability,
      executionReliability: execAudit.executionReliability,
      approvalStability: execAudit.approvalStability,
      actionSuccessRate: execAudit.actionSuccessRate,
      executionRiskIndex: execAudit.executionRiskIndex,
    },
    failures,
    recommendations
  };

  // 6. DB Updates & History delta tracing
  db.ceo_readiness_reports.unshift(report);
  if (db.ceo_readiness_reports.length > 50) {
    db.ceo_readiness_reports.pop();
  }

  // Update central failure & recommendation arrays for historical listing
  db.ceo_readiness_failures = failures;
  db.ceo_readiness_recommendations = recommendations;

  // Audit History Progression Tracing
  const historyEntry: CeoMaturityHistoryLog = {
    date: new Date().toISOString().split('T')[0],
    overallScore,
    maturityLevel
  };

  // Add history but avoid duplicates for the same day to maintain clear chronological timeline charts
  const alreadyToday = db.ceo_readiness_history.some(h => h.date === historyEntry.date);
  if (!alreadyToday) {
    db.ceo_readiness_history.unshift(historyEntry);
  } else {
    // update today's log directly
    const index = db.ceo_readiness_history.findIndex(h => h.date === historyEntry.date);
    if (index !== -1) {
      db.ceo_readiness_history[index] = historyEntry;
    }
  }

  // Keep history compact
  if (db.ceo_readiness_history.length > 30) {
    db.ceo_readiness_history.pop();
  }

  // Maintain list of metrics over time for easy graphing
  db.ceo_readiness_scores.unshift(overallScore);
  if (db.ceo_readiness_scores.length > 100) {
    db.ceo_readiness_scores.pop();
  }

  saveReadinessDB(db);

  return report;
}
