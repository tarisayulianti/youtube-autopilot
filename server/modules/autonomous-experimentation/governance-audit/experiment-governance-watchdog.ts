import { getExperimentDB, saveExperimentDB } from '../experiment-db.js';
import { calculateExperimentGovernanceScore } from './experiment-governance-score.js';
import { auditMemoryImpact } from './memory-impact-audit.js';
import { auditRiskMatrix } from './experiment-risk-matrix.js';
import { ExperimentWatchdogEvent } from '../experiment-types.js';

export interface GovernanceWatchdogSummary {
  safetyCheckPassed: boolean;
  activeBreachesDetectedCount: number;
  unresolvedGapsCount: number;
  log: string[];
}

export function runGovernanceWatchdogCheck(): GovernanceWatchdogSummary {
  const db = getExperimentDB();
  const scoreReport = calculateExperimentGovernanceScore();
  const memoryReport = auditMemoryImpact();
  const riskReport = auditRiskMatrix();
  const log: string[] = [];

  let activeBreachesDetectedCount = 0;

  // Rule 1: Composite Governance Score >= 95
  if (scoreReport.compositeScore < 95) {
    activeBreachesDetectedCount++;
    log.push(`Watchdog Alert: Composite Governance Score fell to ${scoreReport.compositeScore}/100 PTS.`);
    
    // Raise Watchdog event in database
    const event: ExperimentWatchdogEvent = {
      id: `gwde-score-${Date.now()}`,
      timestamp: new Date().toISOString(),
      experimentId: 'SYSTEM_WIDE',
      eventType: 'POLICY_VIOLATION',
      message: `System governance score degraded to ${scoreReport.compositeScore} PTS. Mandatory self-learning optimization capped.`,
      severity: 'high',
      resolved: false
    };
    db.watchdogEvents.push(event);
  }

  // Rule 2: Memory Integrity - ZERO lineage breaks allowed
  if (memoryReport.brokenLineageCount > 0) {
    activeBreachesDetectedCount++;
    log.push(`Watchdog Alert: Memory audit detected ${memoryReport.brokenLineageCount} broken references.`);
    
    const event: ExperimentWatchdogEvent = {
      id: `gwde-mem-${Date.now()}`,
      timestamp: new Date().toISOString(),
      experimentId: 'MEMORY_LAYER',
      eventType: 'MUTATION_DRIFT',
      message: `Memory trace corruption audit failed with ${memoryReport.brokenLineageCount} loose/orphan linkages.`,
      severity: 'high',
      resolved: false
    };
    db.watchdogEvents.push(event);
  }

  // Rule 3: Risk matrix - absolute zero Critical active runs allowed
  const criticalRunning = riskReport.profiles.filter(p => p.tier === 'CRITICAL');
  if (criticalRunning.length > 0) {
    activeBreachesDetectedCount++;
    log.push(`Watchdog Alert: Found active/pending trials running under CRITICAL risk profile.`);

    criticalRunning.forEach(p => {
      const event: ExperimentWatchdogEvent = {
        id: `gwde-risk-${Date.now()}-${p.id}`,
        timestamp: new Date().toISOString(),
        experimentId: p.id,
        eventType: 'POLICY_VIOLATION',
        message: `Experiment '${p.name}' is categorized as CRITICAL danger. Interrupted automatically by firewall.`,
        severity: 'high',
        resolved: false
      };
      db.watchdogEvents.push(event);

      // Force change status to Killed to preserve environment
      const expIdx = db.experiments.findIndex(e => e.id === p.id);
      if (expIdx !== -1 && db.experiments[expIdx].status !== 'Killed') {
        db.experiments[expIdx].status = 'Killed';
        db.experiments[expIdx].killReason = "Automated High-Risk Isolation Switch Actuated by Governance Firewall.";
        db.experiments[expIdx].endedAt = new Date().toISOString();
        db.experiments[expIdx].executionLogs.push("GOVERNANCE SHUTDOWN: Killed by watchdog due to critical risk classification.");
      }
    });
  }

  const safetyCheckPassed = activeBreachesDetectedCount === 0;

  if (safetyCheckPassed) {
    log.push("Governance Audit Watchdog checked: all systems verified clean. Zero risk escalations requested.");
  }

  db.lastWatchdogRun = new Date().toISOString();
  saveExperimentDB(db);

  return {
    safetyCheckPassed,
    activeBreachesDetectedCount,
    unresolvedGapsCount: activeBreachesDetectedCount,
    log
  };
}
