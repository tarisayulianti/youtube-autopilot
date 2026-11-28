import { getRealityDB, saveRealityDB } from './reality-db.js';
import { PredictionValidation, CalibrationHistory, DriftEvent } from './reality-types.js';
import { getDB, saveDB } from '../../db.js';

export function runCalibrations(val: PredictionValidation): CalibrationHistory[] {
  const db = getRealityDB();
  const rootDb = getDB() as any;
  const calibrations: CalibrationHistory[] = [];

  const addCalibrationLog = (
    targetLayer: CalibrationHistory['targetLayer'],
    modificationType: CalibrationHistory['modificationType'],
    previousValue: number,
    newValue: number,
    reason: string
  ) => {
    const log: CalibrationHistory = {
      calibrationId: `cal-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      targetLayer,
      modificationType,
      previousValue,
      newValue,
      reason
    };
    calibrations.push(log);
    db.calibration_history.unshift(log);
  };

  // Extract average error rate — hanya dari error yang terukur.
  // Tanpa error terukur tidak ada kalibrasi yang bisa dijalankan.
  const measuredErrors = [val.ctrError, val.retentionError, val.watchTimeError, val.subscriberError, val.viewsError]
    .filter((e): e is number => e !== null);
  if (measuredErrors.length === 0 || val.validationAccuracy === null) {
    return calibrations;
  }
  const avgError = measuredErrors.reduce((a, b) => a + b, 0) / measuredErrors.length;

  // REWARD SYSTEM (Accuracy >= 90%)
  if (val.validationAccuracy >= 90) {
    // 1. Brain Pattern Confidence Reward
    const prevPatternConf = rootDb.brain_calibration_confidence || 85;
    const newPatternConf = Math.min(100, prevPatternConf + 4);
    rootDb.brain_calibration_confidence = newPatternConf;
    addCalibrationLog(
      'Brain Pattern',
      'reward',
      prevPatternConf,
      newPatternConf,
      `High prediction accuracy (${val.validationAccuracy}%) observed for modular layer ${val.sourceModule}.`
    );

    // 2. Twin Preference Weights Reward
    const prevTwinWeight = rootDb.twin_calibrated_weight || 80;
    const newTwinWeight = Math.min(100, prevTwinWeight + 5);
    rootDb.twin_calibrated_weight = newTwinWeight;
    addCalibrationLog(
      'Twin Preference',
      'reward',
      prevTwinWeight,
      newTwinWeight,
      `Strengthened digital twin preferences bias based on highly congruent live channel performance.`
    );

    // 3. Knowledge Graph Confidence Reward
    const prevGraphConf = rootDb.graph_calibrated_confidence || 82;
    const newGraphConf = Math.min(100, prevGraphConf + 3);
    rootDb.graph_calibrated_confidence = newGraphConf;
    addCalibrationLog(
      'Knowledge Graph',
      'reward',
      prevGraphConf,
      newGraphConf,
      `Fortifying relational node weights following clean actualized metrics comparison.`
    );
  }

  // PENALTY SYSTEM (Error exceeding thresholds)
  if (avgError > 10) {
    let penaltyPct = 5;
    if (avgError > 20) {
      penaltyPct = 10;
    }

    // 1. Brain Pattern Confidence Penalty
    const prevPatternConf = rootDb.brain_calibration_confidence || 85;
    const newPatternConf = Math.max(20, prevPatternConf - penaltyPct);
    rootDb.brain_calibration_confidence = newPatternConf;
    addCalibrationLog(
      'Brain Pattern',
      'penalty',
      prevPatternConf,
      newPatternConf,
      `Reduced brain pattern weight by ${penaltyPct}% because prediction error rate (${avgError.toFixed(2)}%) exceeded threshold bounds.`
    );

    // 2. Twin Preference weights Penalty
    const prevTwinWeight = rootDb.twin_calibrated_weight || 80;
    const newTwinWeight = Math.max(20, prevTwinWeight - penaltyPct);
    rootDb.twin_calibrated_weight = newTwinWeight;
    addCalibrationLog(
      'Twin Preference',
      'penalty',
      prevTwinWeight,
      newTwinWeight,
      `Degraded twin preference weight by ${penaltyPct}% due to prediction drift mismatch.`
    );

    // 3. Creator simulation confidence degradation
    const prevSimConf = rootDb.simulation_calibrated_confidence || 88;
    const newSimConf = Math.max(20, prevSimConf - penaltyPct);
    rootDb.simulation_calibrated_confidence = newSimConf;
    addCalibrationLog(
      'Simulation Confidence',
      'penalty',
      prevSimConf,
      newSimConf,
      `Lowered counterfactual simulation confidence due to validation inaccuracy.`
    );

    // 4. Critical Drift Event creation for Errors > 30%
    if (avgError > 30) {
      const dbFresh = db; // local reference shadow
      const dEvent: DriftEvent = {
        eventId: `drift-err30-${Date.now()}`,
        timestamp: new Date().toISOString(),
        driftType: 'Prediction Drift',
        driftSeverity: 'high',
        driftTrend: 'downward',
        driftVelocity: parseFloat((avgError / 10).toFixed(2)),
        driftRisk: Math.min(100, Math.round(50 + avgError)),
        message: `CRITICAL DRIFT: Prediction of ${val.sourceModule} returned severe misalignment (${avgError.toFixed(1)}% error). Recalibration forced.`
      };
      dbFresh.drift_events.unshift(dEvent);
      if (dbFresh.drift_events.length > 50) {
        dbFresh.drift_events.pop();
      }
    }
  }

  // Save the master root DB object
  saveDB(rootDb);

  // Trim local history
  if (db.calibration_history.length > 100) {
    db.calibration_history.pop();
  }
  saveRealityDB({ calibration_history: db.calibration_history, drift_events: db.drift_events });

  return calibrations;
}
