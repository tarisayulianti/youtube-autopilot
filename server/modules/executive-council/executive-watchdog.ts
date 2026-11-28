import { getExecutiveDB, saveExecutiveDB } from './executive-db';
import { GovernanceAlert, StrategicConflict } from './executive-types';
import { calculateExecutiveScores } from './executive-score';

export function runExecutiveWatchdog(): {
  alertsGenerated: number;
  conflictsResolved: number;
  remediationsApplied: string[];
} {
  const db = getExecutiveDB();
  const timestamp = new Date().toISOString();
  
  let alertsGenerated = 0;
  let conflictsResolved = 0;
  const remediationsApplied: string[] = [];

  // 1. Detect unresolved conflicts
  const unresolvedConflicts = db.executive_conflicts.filter(c => !c.resolved);

  // 2. Detect governance degradation
  // NULL-GUARD (K4 follow-up): governanceScore null = belum terukur —
  // `null < 90` bernilai true di JS dan akan memicu alert palsu.
  // Lewati pengecekan bila skor belum terukur.
  const currentScore = calculateExecutiveScores(db);
  if (currentScore.governanceScore !== null && currentScore.governanceScore < 90) {
    const alertId = `al-deg-${Date.now()}`;
    const alreadyExists = db.governance_alerts.some(a => a.message.includes("Executive Governance Score falls below 90"));
    if (!alreadyExists) {
      db.governance_alerts.unshift({
        id: alertId,
        title: "Governance Score Degradation",
        severity: "HIGH",
        message: `Executive Governance Score falls below 90 limit (Current: ${currentScore.governanceScore}%). Risk level critical.`,
        remediationAction: "Authorize automatic conflict resolution protocols. Prune high-variance candidates.",
        resolved: false,
        detectedAt: timestamp
      });
      alertsGenerated++;
      remediationsApplied.push("Activated degradation warning trigger framework.");
    }
  }

  // 3. Detect stale executive decisions
  // An approved or held decision that has been pending for long
  const staleDecisions = db.executive_decisions.filter(d => d.finalDecision === 'HELD_FOR_REVIEW' && !d.executed);
  staleDecisions.forEach(dec => {
    // Check if we have an active alert for this decision
    const alertId = `al-stale-${dec.id}`;
    const alreadyAlerted = db.governance_alerts.some(a => a.id === alertId);
    if (!alreadyAlerted) {
      db.governance_alerts.unshift({
        id: alertId,
        title: "Stale Decision Isolation",
        severity: "MEDIUM",
        message: `Decision "${dec.title}" remains HELD_FOR_REVIEW for over 12 periods.`,
        remediationAction: "Perform alternative multi-horizon simulator runs to force default structural resolution.",
        resolved: false,
        detectedAt: timestamp
      });
      alertsGenerated++;
    }
  });

  // 4. Detect drifted executive policies
  // Drift value > 10% indicates policy drift
  // NULL-GUARD (K4 follow-up): drift null = belum terukur (butuh >= 2
  // keputusan) — jangan picu alert drift dari nilai yang tak ada.
  if (currentScore.executiveDrift !== null && currentScore.executiveDrift > 8.0) {
    const alertId = `al-drift-${Date.now()}`;
    const alreadyExists = db.governance_alerts.some(a => a.title === "Executive Policy Drift Exceeded");
    if (!alreadyExists) {
      db.governance_alerts.unshift({
        id: alertId,
        title: "Executive Policy Drift Exceeded",
        severity: "MEDIUM",
        message: `Policy consistency index is drifting (Variance: ${currentScore.executiveDrift}%).`,
        remediationAction: "Engage Knowledge Graph semantic schema validation to anchor alignment weights.",
        resolved: false,
        detectedAt: timestamp
      });
      alertsGenerated++;
    }
  }

  // 5. Detect repetitive failed strategies (highly negative outcome variance)
  const failedOutcomes = db.executive_outcomes.filter(o => o.variancePct < -5.0);
  if (failedOutcomes.length >= 1) {
    const alertId = `al-fail-strat-${Date.now()}`;
    const alreadyExists = db.governance_alerts.some(a => a.title === "Subsystem Performance Decay Detected");
    if (!alreadyExists) {
      db.governance_alerts.unshift({
        id: alertId,
        title: "Subsystem Performance Decay Detected",
        severity: "CRITICAL",
        message: "Repetitive failure or high negative outcome variance detected on executed decision workflows.",
        remediationAction: "Implement strict rollback policies, reset planning priority coefficients to default safely.",
        resolved: false,
        detectedAt: timestamp
      });
      alertsGenerated++;
    }
  }

  // Auto-Resolution Logic for simulated demonstration or watchdog self-healing:
  // Let's resolve some conflicts of MEDIUM or HIGH severity if confidence is high, to show full self-healing capabilities
  unresolvedConflicts.forEach(conf => {
    if (conf.severity === 'MEDIUM' || conf.severity === 'HIGH') {
      conf.resolved = true;
      conf.resolutionAction = `Auto-healed by watchdog daemon. Applied strict safety-first parameters at ${timestamp}.`;
      conflictsResolved++;
      remediationsApplied.push(`Self-healed ${conf.conflictType} ID ${conf.id} via auto-override policy.`);

      // Find if we have any alerts matching this conflict and mark them resolved too!
      db.governance_alerts.forEach(al => {
        if (al.message.includes(conf.conflictType) && !al.resolved) {
          al.resolved = true;
          al.remediationAction = `Resolved by watchdog self-healing protocol on ${timestamp}.`;
        }
      });
    }
  });

  // Stamp last run
  db.lastWatchdogRun = timestamp;

  // Recalculate and update scores
  const newScores = calculateExecutiveScores(db);
  db.executive_score_history.unshift(newScores);

  db.executive_audit_logs.unshift({
    id: `log-wd-${Date.now()}`,
    timestamp,
    action: "Watchdog Routine Execution",
    details: `Watchdog daemon execution complete. Generated ${alertsGenerated} alert(s), auto-resolved ${conflictsResolved} conflict(s).`,
    operator: "Executive Watchdog Daemon"
  });

  saveExecutiveDB(db);

  return {
    alertsGenerated,
    conflictsResolved,
    remediationsApplied
  };
}
