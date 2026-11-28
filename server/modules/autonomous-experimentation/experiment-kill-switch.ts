import { getExperimentDB, saveExperimentDB } from './experiment-db.js';
import { ExperimentWatchdogEvent } from './experiment-types.js';

export function executeImmediateKillSwitch(experimentId: string, reason: string): boolean {
  const db = getExperimentDB();
  const index = db.experiments.findIndex(e => e.id === experimentId);
  if (index === -1) return false;

  const exp = db.experiments[index];
  if (exp.status === 'Killed') return true; // already killed

  exp.status = 'Killed';
  exp.killReason = reason;
  exp.endedAt = new Date().toISOString();
  exp.executionLogs.push(`CRITICAL ALERT: Emergency Kill Switch Triggered! Message: ${reason}`);

  // Raise watchdog event
  const eventId = `wde-ks-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const event: ExperimentWatchdogEvent = {
    id: eventId,
    timestamp: new Date().toISOString(),
    experimentId,
    eventType: 'KILL_SWITCH_ACT',
    message: `Kill Switched Experiment '${exp.name}': ${reason}`,
    severity: 'high',
    resolved: false
  };

  db.watchdogEvents.push(event);

  // Re-verify hypothesis status -> Rejected/Backlog
  const hyp = db.hypotheses.find(h => h.id === exp.hypothesisId);
  if (hyp) {
    hyp.status = 'Rejected';
  }

  saveExperimentDB(db);
  return true;
}
