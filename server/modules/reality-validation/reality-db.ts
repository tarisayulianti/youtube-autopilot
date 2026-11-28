import { getDB, saveDB } from '../../db.js';
import { RealityValidationDB } from './reality-types.js';

export function getRealityDB(): RealityValidationDB {
  const db = getDB() as any;
  if (!db.prediction_records) {
    db.prediction_records = [];
  }
  if (!db.actual_outcomes) {
    db.actual_outcomes = [];
  }
  if (!db.prediction_validations) {
    db.prediction_validations = [];
  }
  if (!db.calibration_history) {
    db.calibration_history = [];
  }
  if (!db.drift_events) {
    db.drift_events = [];
  }
  if (!db.reality_audits) {
    db.reality_audits = [];
  }
  if (db.realityLastWatchdogRun === undefined) {
    db.realityLastWatchdogRun = null;
  }
  return {
    prediction_records: db.prediction_records,
    actual_outcomes: db.actual_outcomes,
    prediction_validations: db.prediction_validations,
    calibration_history: db.calibration_history,
    drift_events: db.drift_events,
    reality_audits: db.reality_audits,
    lastWatchdogRun: db.realityLastWatchdogRun
  };
}

export function saveRealityDB(data: Partial<RealityValidationDB>): void {
  const db = getDB() as any;
  if (data.prediction_records !== undefined) db.prediction_records = data.prediction_records;
  if (data.actual_outcomes !== undefined) db.actual_outcomes = data.actual_outcomes;
  if (data.prediction_validations !== undefined) db.prediction_validations = data.prediction_validations;
  if (data.calibration_history !== undefined) db.calibration_history = data.calibration_history;
  if (data.drift_events !== undefined) db.drift_events = data.drift_events;
  if (data.reality_audits !== undefined) db.reality_audits = data.reality_audits;
  if (data.lastWatchdogRun !== undefined) db.realityLastWatchdogRun = data.lastWatchdogRun;
  saveDB(db);
}
