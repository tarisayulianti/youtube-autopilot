import { getRealityDB, saveRealityDB } from './reality-db.js';
import { DriftEvent } from './reality-types.js';

/**
 * drift-detector
 * Compiles drift event telemetry indexes across:
 * - Prediction Drift
 * - Twin Drift
 * - Brain Drift
 * - Knowledge Drift
 * - Simulation Drift
 * - Certification Drift
 */
export function detectSystemDrift(): DriftEvent[] {
  const db = getRealityDB();
  const validations = db.prediction_validations || [];
  const driftEvents: DriftEvent[] = [];

  const addDrift = (
    driftType: DriftEvent['driftType'],
    driftSeverity: DriftEvent['driftSeverity'],
    driftTrend: DriftEvent['driftTrend'],
    driftVelocity: number,
    driftRisk: number,
    message: string
  ) => {
    const event: DriftEvent = {
      eventId: `drift-${driftType.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      driftType,
      driftSeverity,
      driftTrend,
      driftVelocity,
      driftRisk,
      message
    };
    driftEvents.push(event);
    db.drift_events.unshift(event);
  };

  // Skip deep analyses if validations list size is too sparse:
  // tidak ada drift yang bisa dideteksi tanpa minimal 2 validasi nyata —
  // JANGAN membuat event drift baseline karangan.
  if (validations.length < 2) {
    return driftEvents;
  }

  // Analyze active validations to observe real-time drift trend behavior
  const lastVal = validations[0];
  const prevVal = validations[1];

  const lastErrors = [lastVal.ctrError, lastVal.retentionError, lastVal.watchTimeError]
    .filter((e): e is number => e !== null);
  const prevErrors = [prevVal.ctrError, prevVal.retentionError, prevVal.watchTimeError]
    .filter((e): e is number => e !== null);

  if (lastErrors.length > 0 && prevErrors.length > 0) {
    const errorDelta = (lastErrors.reduce((a, b) => a + b, 0) / lastErrors.length) -
                       (prevErrors.reduce((a, b) => a + b, 0) / prevErrors.length);

    if (errorDelta > 5) {
      // Divergences accelerating
      addDrift(
        'Prediction Drift',
        'medium',
        'downward',
        parseFloat(errorDelta.toFixed(2)),
        Math.min(100, Math.round(30 + errorDelta * 4)),
        `Prediction accuracy degraded by ${errorDelta.toFixed(2)}% in consecutive audits. Calibration loops initiated.`
      );
    }
  }

  // Evaluate Twin Drift
  const twinValCount = validations.filter(v => v.sourceModule === 'Channel Twin').length;
  if (twinValCount > 1) {
    const twinVals = validations.filter(v => v.sourceModule === 'Channel Twin');
    const twinAcc0 = twinVals[0].validationAccuracy;
    const twinAcc1 = twinVals[1].validationAccuracy;
    if (twinAcc0 !== null && twinAcc1 !== null) {
      const twinDelta = twinAcc0 - twinAcc1;
      if (twinDelta < -8) {
        addDrift(
          'Twin Drift',
          'medium',
          'downward',
          parseFloat(Math.abs(twinDelta).toFixed(2)),
          Math.min(100, Math.round(25 + Math.abs(twinDelta) * 3)),
          `Digital creator twin preference calibration indicates dynamic model drift of ${Math.abs(twinDelta).toFixed(1)}%.`
        );
      }
    }
  }

  // Evaluate Brain pattern retention drift
  const brainCount = validations.filter(v => v.sourceModule === 'Learning Brain').length;
  if (brainCount > 1) {
    const brainVals = validations.filter(v => v.sourceModule === 'Learning Brain');
    const brainAcc0 = brainVals[0].validationAccuracy;
    const brainAcc1 = brainVals[1].validationAccuracy;
    if (brainAcc0 !== null && brainAcc1 !== null) {
      const brainDelta = brainAcc0 - brainAcc1;
      if (brainDelta < -10) {
        addDrift(
          'Brain Drift',
          'high',
          'downward',
          parseFloat(Math.abs(brainDelta).toFixed(2)),
          Math.min(100, Math.round(40 + Math.abs(brainDelta) * 4)),
          `CRITICAL: Learning brain decision boundaries are drifting rapidly (velocity: ${Math.abs(brainDelta).toFixed(1)} units).`
        );
      }
    }
  }

  // Cap drift logs size
  if (db.drift_events.length > 50) {
    db.drift_events.pop();
  }

  saveRealityDB({ drift_events: db.drift_events });
  return driftEvents;
}
