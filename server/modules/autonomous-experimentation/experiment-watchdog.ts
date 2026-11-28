import { getExperimentDB, saveExperimentDB } from './experiment-db.js';
import { executeImmediateKillSwitch } from './experiment-kill-switch.js';

export interface WatchdogAuditSummary {
  alertsRaised: number;
  experimentsTerminated: number;
  recommendations: string[];
}

export function runExperimentWatchdogAudit(): WatchdogAuditSummary {
  const db = getExperimentDB();
  let alertsRaised = 0;
  let experimentsTerminated = 0;
  const recommendations: string[] = [];

  // Iterate active experiments and audit
  db.experiments.forEach(exp => {
    if (exp.status !== 'Running') return;

    // Check 1: Severe Underperformance (extremely negative lift e.g., < -30%)
    if (exp.liftPercent <= -30) {
      alertsRaised++;
      const reason = `Severe Underperformance Alert: Experiment CTR/Retention dropped sharply to ${exp.liftPercent}% negative lift. Automatic kill switch triggered to save audience metrics.`;
      executeImmediateKillSwitch(exp.id, reason);
      experimentsTerminated++;
      recommendations.push(`TERMINATED [id: ${exp.id}]: Exceeded performance depletion allowance.`);
    }

    // Check 2: Unacceptable Risk Levels (risk score > 80)
    else if (exp.riskScore >= 80) {
      alertsRaised++;
      const reason = `Excessive Risk Threshold Breached: Selected design poses risk of ${exp.riskScore}/100 PTS which exceeds standard 80 Limit. Interrupted automatically.`;
      executeImmediateKillSwitch(exp.id, reason);
      experimentsTerminated++;
      recommendations.push(`TERMINATED [id: ${exp.id}]: Violated maximum risk guidelines.`);
    }

    // Check 3: Budget Overrun
    else {
      const totalSpent = exp.variants.reduce((acc, v) => acc + v.cumulativeBudgetSpent, 0);
      if (totalSpent >= exp.budgetLimit) {
        alertsRaised++;
        const reason = `Budget Cap Exceeded: Cumulative spend ($${totalSpent}) bypassed safety budget boundary of $${exp.budgetLimit}.`;
        executeImmediateKillSwitch(exp.id, reason);
        experimentsTerminated++;
        recommendations.push(`TERMINATED [id: ${exp.id}]: Budget overshoot remediation.`);
      }
    }
  });

  db.lastWatchdogRun = new Date().toISOString();
  saveExperimentDB(db);

  return {
    alertsRaised,
    experimentsTerminated,
    recommendations
  };
}
