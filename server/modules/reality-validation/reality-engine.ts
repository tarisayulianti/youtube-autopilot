import { getRealityDB, saveRealityDB } from './reality-db.js';
import { collectActualOutcome } from './outcome-collector.js';
import { validatePrediction } from './validation-engine.js';
import { runCalibrations } from './calibration-engine.js';
import { detectSystemDrift } from './drift-detector.js';
import { calculateRealityIndex } from './feedback-score.js';
import { RealityAuditReport } from './reality-types.js';

export function runRealityValidationAudit(): RealityAuditReport {
  const db = getRealityDB();

  // TIDAK ada seed prediksi hardcode: audit jalan dengan daftar kosong bila
  // belum ada prediksi nyata (tidak ada yang divalidasi, tidak ada yang dikalibrasi).

  // 2. Fetch the latest actual outcomes from the collector (null = belum ada data nyata).
  const outcome = collectActualOutcome();

  // 3. Compile error margins across pending predictions — hanya bila ada outcome nyata.
  if (outcome !== null) {
    const pending = db.prediction_records.slice(0, 5);
    for (const pred of pending) {
      // Check if this prediction was already validated to prevent duplication
      const exits = db.prediction_validations.some(v => v.predictionId === pred.predictionId);
      if (!exits) {
        const validationResult = validatePrediction(pred, outcome);
        runCalibrations(validationResult);
      }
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
