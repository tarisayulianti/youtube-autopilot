import { compileReconciliationReport } from '../memory-reconciliation/memory-reconciliation-orchestrator.js';

export interface BiasDampener {
  dampeningCoefficient: number; // e.g. 0.85
  suppressionPercent: number; // 0 to 100
  compressionBiasThreshold: number; // 0 to 100
  detectedBiasFrequency: number; // count
  isSuppressionActive: boolean;
  mitigationActionNotes: string;
}

/**
 * Calculates current suppression metrics for compression-induced semantic biases.
 */
export function calculateBiasDampening(): BiasDampener {
  const reconReport = compileReconciliationReport();
  const divergenceIndex = reconReport.consensusMetrics.divergenceIndex;

  // Let's determine how strong of dampening coefficient is required
  const dampeningCoefficient = divergenceIndex > 25 ? 0.95 : 0.85;
  const suppressionPercent = Math.max(90, Math.min(100, Math.round(100 - (divergenceIndex * 0.15))));
  const compressionBiasThreshold = 30; // Maximum allowed divergence before penalty
  
  const detectedBiasFrequency = reconReport.driftAnomalies.filter(a => a.anomalyType === 'DISTORTION').length;
  const isSuppressionActive = divergenceIndex > 15;

  const mitigationActionNotes = isSuppressionActive
    ? `DAMPING SYSTEM ENGAGED: Applied suppression coefficient of ${dampeningCoefficient} to temper over-generalization curves.`
    : 'System semantic variance is completely stable. Suppression algorithm is in passive standby mode.';

  return {
    dampeningCoefficient,
    suppressionPercent,
    compressionBiasThreshold,
    detectedBiasFrequency,
    isSuppressionActive,
    mitigationActionNotes
  };
}
