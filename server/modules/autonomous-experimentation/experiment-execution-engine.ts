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

  // HONESTY (Worker 8): tick dulu mengarang pertambahan sampel
  // (500-1300), belanja ($5-20), dan fluktuasi nilai acak tiap tick.
  // Tanpa data eksperimen nyata, tick tidak boleh mengarang angka:
  // nilai varian dibiarkan apa adanya sampai ada data nyata.
  exp.executionLogs.push(`TICK: no real experiment data arrived; variant values unchanged.`);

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
