import { getDoctrineDB, saveDoctrineDB } from './doctrine-db';
import { evolveStrategicDoctrines } from './doctrine-evolution-engine';
import { detectDoctrineConflicts } from './doctrine-conflict-engine';
import { calculateDoctrineScores } from './doctrine-score';
import { ExecutiveConstitution, DoctrineConflict } from './strategic-types';
import { getExecutiveDB, saveExecutiveDB } from '../executive-db';

export function runDoctrineWatchdog(): void {
  const db = getDoctrineDB();
  
  // 1. Evolve existing doctrines (Freshness, Confidence, Support)
  const { evolvedDoctrines, transitions } = evolveStrategicDoctrines(
    db.strategic_doctrines,
    db.doctrine_evolution_history
  );
  db.strategic_doctrines = evolvedDoctrines;
  db.doctrine_evolution_history.push(...transitions);

  // 2. Detect any new conflicts
  const currentConflicts = detectDoctrineConflicts(evolvedDoctrines);
  
  // Merge conflicts: if it doesn't exist by id, add it
  currentConflicts.forEach(newConf => {
    const exists = db.doctrine_conflicts.some(c => c.id === newConf.id);
    if (!exists) {
      db.doctrine_conflicts.push(newConf);
    }
  });

  // 3. Rebuild Executive Constitution articles from top-3 Active Doctrines
  const activeDoctrines = evolvedDoctrines
    .filter(d => d.status === 'active')
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3);

  const updatedConstitution: ExecutiveConstitution[] = activeDoctrines.map((doc, index) => ({
    id: `const-article-${index + 1}`,
    articleNumber: index + 1,
    articleText: doc.description.slice(0, 150) + "...",
    derivedFromDoctrineId: doc.id,
    createdAt: Date.now()
  }));
  db.executive_constitutions = updatedConstitution;

  // 4. Recalculate Global Scores
  const newScores = calculateDoctrineScores(evolvedDoctrines, db.doctrine_conflicts);
  db.doctrine_scores.push(newScores);

  db.lastWatchdogRun = Date.now();
  saveDoctrineDB(db);

  // 5. Integrate and propagate warning alerts straight into the parent executive council alerts queue!
  const execDB = getExecutiveDB();
  
  // If there are unresolved high-severity conflicts, push warning alerts
  const unresolvedHighConflicts = db.doctrine_conflicts.filter(c => !c.resolved && (c.severity === 'CRITICAL' || c.severity === 'HIGH'));
  unresolvedHighConflicts.forEach(c => {
    const alertId = `al-doctrine-${c.id}`;
    const exists = execDB.governance_alerts.some(a => a.id === alertId);
    if (!exists) {
      execDB.governance_alerts.push({
        id: alertId,
        title: `Strategic Contradiction: ${c.severity} Dispute`,
        severity: c.severity,
        message: c.description,
        remediationAction: c.resolutionRecommendation,
        resolved: false,
        detectedAt: new Date().toISOString()
      });
    }
  });

  // Append audit trail log (newest first)
  // NULL-GUARD (K4 follow-up): jangan cetak "null%" bila health belum
  // terukur (tanpa doktrin).
  execDB.executive_audit_logs.unshift({
    id: `log-doctrine-watchdog-${Date.now()}`,
    timestamp: new Date().toISOString(),
    action: "Governance Watchdog Run (Module 26 Patch B)",
    details: newScores.overallDoctrineHealth !== null
      ? `Executed doctrine evolution. Status checks completed successfully. Health Index calculated at ${newScores.overallDoctrineHealth}%.`
      : `Executed doctrine evolution. Status checks completed successfully. Health Index tidak terukur: belum ada doktrin yang bisa dinilai.`,
    operator: "Watchdog Daemon"
  });

  saveExecutiveDB(execDB);
}
