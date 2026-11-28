import { getExperimentDB, saveExperimentDB } from './experiment-db.js';
import { Experiment } from './experiment-types.js';

export function startExperimentExecution(experimentId: string): boolean {
  const db = getExperimentDB();
  const expIndex = db.experiments.findIndex(e => e.id === experimentId);
  if (expIndex === -1) return false;

  const exp = db.experiments[expIndex];
  if (exp.status !== 'Proposed') return false;

  exp.status = 'Running';
  exp.startedAt = new Date().toISOString();
  exp.executionLogs.push(`Moved from Proposed state to Active Execution at ${exp.startedAt}`);

  // Set initial mock base rates
  exp.variants.forEach(v => {
    v.sampleSize = 100;
    v.cumulativeBudgetSpent = 5.00;
    v.currentValue = exp.targetMetric === 'CTR' ? 4.0 : exp.targetMetric === 'Retention' ? 35.0 : 1.5;
  });

  // Find hypothesis and setStatus -> Active
  const hyp = db.hypotheses.find(h => h.id === exp.hypothesisId);
  if (hyp) {
    hyp.status = 'Active';
  }

  saveExperimentDB(db);
  return true;
}

export function iterateExperimentTick(experimentId: string): Experiment | null {
  const db = getExperimentDB();
  const expIndex = db.experiments.findIndex(e => e.id === experimentId);
  if (expIndex === -1) return null;

  const exp = db.experiments[expIndex];
  if (exp.status !== 'Running') return null;

  // Add sample size and spend some budget
  exp.variants.forEach(v => {
    const additionalSample = Math.floor(500 + Math.random() * 800);
    const additionalSpent = parseFloat((5.00 + Math.random() * 15.00).toFixed(2));
    v.sampleSize += additionalSample;
    v.cumulativeBudgetSpent = parseFloat((v.cumulativeBudgetSpent + additionalSpent).toFixed(2));

    // Shift average slightly towards target
    const fluctuation = (Math.random() - 0.4) * 0.15; // slightly positive drift
    v.currentValue = parseFloat((v.currentValue + fluctuation).toFixed(2));
    if (v.currentValue < 0) v.currentValue = 0;
  });

  const control = exp.variants.find(v => v.isControl);
  const variant = exp.variants.find(v => !v.isControl);

  if (control && variant) {
    const diff = variant.currentValue - control.currentValue;
    const base = control.currentValue || 1.0;
    const lift = parseFloat(((diff / base) * 100).toFixed(2));
    exp.liftPercent = lift;

    // Simulate Confidence Level rising alongside sample size
    const samples = control.sampleSize + variant.sampleSize;
    let confidence = 50 + (samples / 60000) * 45;
    if (confidence > 99.8) confidence = 99.8;
    exp.currentConfidenceLevel = parseFloat(confidence.toFixed(1));

    exp.executionLogs.push(`TICK: Sample Count reaches ${samples}. Calculated relative lift index: ${lift > 0 ? '+' : ''}${lift}%. Current confidence calculated at ${exp.currentConfidenceLevel}%`);
  }

  // Check budget boundary
  const totalBudgetSpent = exp.variants.reduce((acc, v) => acc + v.cumulativeBudgetSpent, 0);
  if (totalBudgetSpent >= exp.budgetLimit) {
    exp.executionLogs.push(`TICK EXCEPTION: Cumulative budget of $${totalBudgetSpent} exceeded set strict limit bounds of $${exp.budgetLimit}.`);
  }

  saveExperimentDB(db);
  return exp;
}
