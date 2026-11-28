import { getRealityDB, saveRealityDB } from './reality-db.js';
import { collectActualOutcome } from './outcome-collector.js';
import { validatePrediction } from './validation-engine.js';
import { runCalibrations } from './calibration-engine.js';
import { detectSystemDrift } from './drift-detector.js';
import { calculateRealityIndex } from './feedback-score.js';
import { registerPrediction } from './prediction-tracker.js';
import { RealityAuditReport } from './reality-types.js';

export function runRealityValidationAudit(): RealityAuditReport {
  const db = getRealityDB();

  // 1. Seed fallback prediction templates if list is currently empty to guarantee clean data visualizations
  if (db.prediction_records.length === 0) {
    registerPrediction('Learning Brain', 6.8, 56.2, 340, 110, 8900, 88, { note: 'Initial learning baseline seed' });
    registerPrediction('Channel Twin', 7.4, 58.0, 315, 140, 9200, 90, { note: 'Twin profile match seed' });
    registerPrediction('Counterfactual Simulator', 6.5, 54.5, 300, 105, 8750, 85, { note: 'Simulation baseline seed' });
  }

  // 2. Fetch the latest actual outcomes from the collector
  const outcome = collectActualOutcome();

  // 3. Compile error margins across pending predictions
  const pending = db.prediction_records.slice(0, 5);
  for (const pred of pending) {
    // Check if this prediction was already validated to prevent duplication
    const exits = db.prediction_validations.some(v => v.predictionId === pred.predictionId);
    if (!exits) {
      const validationResult = validatePrediction(pred, outcome);
      runCalibrations(validationResult);
    }
  }

  // 4. Trigger drift analysis algorithms
  detectSystemDrift();

  // 5. Consolidate full score indexes
  const auditReport = calculateRealityIndex();

  // 6. Record inside the reality audits collections
  db.reality_audits.unshift(auditReport);
  if (db.reality_audits.length > 25) {
    db.reality_audits.pop();
  }

  saveRealityDB({ reality_audits: db.reality_audits });
  return auditReport;
}
