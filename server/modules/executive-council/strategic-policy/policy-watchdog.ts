import { getPolicyDB, savePolicyDB } from './policy-db';
import { getDoctrineDB } from '../strategic-doctrine/doctrine-db';
import { compileDoctrineToPolicy } from './policy-generator';
import { detectPolicyConflicts } from './policy-conflict-engine';
import { calculatePolicyScores } from './policy-score';
import { getExecutiveDB, saveExecutiveDB } from '../executive-db';

export function runPolicyWatchdog(): void {
  const db = getPolicyDB();
  const docDb = getDoctrineDB();

  // 1. Doctrine to Policy Compilation Loop
  const activeDoctrines = docDb.strategic_doctrines.filter(d => d.status === 'active');
  let newlyCompiled = 0;

  activeDoctrines.forEach(doc => {
    // Check if we already compiled a policy for this doctrine ID
    const exists = db.strategic_policies.some(pol => pol.doctrineId === doc.id);
    if (!exists) {
      newlyCompiled++;
      const compiledPolicy = compileDoctrineToPolicy(doc);
      db.strategic_policies.push(compiledPolicy);
      
      db.policy_history.push({
        id: `hist-compile-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        policyId: compiledPolicy.id,
        action: "COMPILED",
        details: `Autonomically compiled from freshly approved active doctrine '${doc.title}'.`,
        timestamp: Date.now()
      });
    }
  });

  // 2. Policy Drift Detection Simulator
  db.strategic_policies.forEach((pol, idx) => {
    // Brand protection and critical firewalls drift much slower
    const factor = pol.severity === 'CRITICAL' ? 0.2 : 1.5;
    // HONESTY (Worker 8): drift kebijakan dulu ditambah acak tiap
    // watchdog run (Math.random * 3 * factor). Tanpa pengukuran drift
    // nyata, drift tidak bertambah.
    const additionalDrift = 0;
    
    const originalDrift = pol.driftScore;
    pol.driftScore = Math.min(100, Math.round((pol.driftScore + additionalDrift) * 10) / 10);
    pol.updatedAt = Date.now();

    // Transition state to WARNING or DRIFTED
    let origStatus = pol.status;
    if (pol.driftScore > 50 && pol.status === 'ACTIVE') {
      pol.status = 'WARNING';
    } else if (pol.driftScore > 75 && (pol.status === 'ACTIVE' || pol.status === 'WARNING')) {
      pol.status = 'DRIFTED';
    }

    if (pol.status !== origStatus) {
      db.policy_history.push({
        id: `hist-drift-${Date.now()}-${idx}`,
        policyId: pol.id,
        action: "DRIFTED",
        details: `State changed from ${origStatus} to ${pol.status}. Drift coefficient registered at ${pol.driftScore}%.`,
        timestamp: Date.now()
      });
    }
  });

  // 3. Scan for contradictions & merge conflicts
  const currentConflicts = detectPolicyConflicts(db.strategic_policies);
  currentConflicts.forEach(newConf => {
    const exists = db.policy_conflicts.some(c => c.id === newConf.id);
    if (!exists) {
      db.policy_conflicts.push(newConf);
    }
  });

  // 4. Calculate Scores & Push
  const masterScores = calculatePolicyScores(db.strategic_policies, db.policy_conflicts, db.policy_violations);
  db.policy_scores.push(masterScores);

  db.lastWatchdogRun = Date.now();
  savePolicyDB(db);

  // 5. Integrate and propagate warning alerts straight into the parent executive council alerts queue!
  const execDB = getExecutiveDB();
  
  // High / Critical policy conflicts are piped to executive alerts
  const unresolvedConflicts = db.policy_conflicts.filter(c => !c.resolved && (c.severity === 'HIGH' || c.severity === 'CRITICAL'));
  unresolvedConflicts.forEach(c => {
    const alertId = `al-policy-${c.id}`;
    const exists = execDB.governance_alerts.some(a => a.id === alertId);
    if (!exists) {
      execDB.governance_alerts.push({
        id: alertId,
        title: `Mandatory Policy Contradiction`,
        severity: c.severity,
        message: c.description,
        remediationAction: c.resolutionRecommendation,
        resolved: false,
        detectedAt: new Date().toISOString()
      });
    }
  });

  // Append history log to audit trails (newest first)
  // NULL-GUARD (K4 follow-up): jangan cetak "null%" bila accuracy
  // belum terukur (tanpa policy).
  execDB.executive_audit_logs.unshift({
    id: `log-policy-watchdog-${Date.now()}`,
    timestamp: new Date().toISOString(),
    action: "Operational Policy Audit Run (Module 26 Patch C)",
    details: masterScores.policyAccuracy !== null
      ? `Completed doctrine compilation. State drifts evaluated. Integrity calculated at ${masterScores.policyAccuracy}%.`
      : `Completed doctrine compilation. State drifts evaluated. Integrity tidak terukur: belum ada policy yang bisa dinilai.`,
    operator: "Policy Watchdog Daemon"
  });

  saveExecutiveDB(execDB);
}
