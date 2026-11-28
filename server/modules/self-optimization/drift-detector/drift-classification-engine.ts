export interface DriftClassification {
  category: 'NOISE' | 'SHORT_TERM_FLUCTUATION' | 'SYSTEMIC_DRIFT' | 'CRITICAL_DEGRADATION';
  interpretation: string;
  recommendedActionPolicy: string;
}

export function classifyTemporalBehavior(
  durationDays: number,
  severity: 'LOW' | 'MEDIUM' | 'HIGH'
): DriftClassification {
  if (durationDays <= 7) {
    return {
      category: 'NOISE',
      interpretation: 'Normal high-frequency fluctuation. Short-term spikes or weekend dips requiring no systematic modifications.',
      recommendedActionPolicy: 'Log and ignore. Prevent micro-reactive loops.'
    };
  }

  if (durationDays <= 30) {
    if (severity === 'LOW') {
      return {
        category: 'NOISE',
        interpretation: 'Expected periodic oscillations or seasonal factors.',
        recommendedActionPolicy: 'No actions approved. Keep watching.'
      };
    }
    return {
      category: 'SHORT_TERM_FLUCTUATION',
      interpretation: 'Medium term deviations that might require parameter calibration if they persist.',
      recommendedActionPolicy: 'Prepare safety analysis. Issue temporary low-priority advisory.'
    };
  }

  if (durationDays <= 90) {
    if (severity === 'LOW' || severity === 'MEDIUM') {
      return {
        category: 'SYSTEMIC_DRIFT',
        interpretation: 'Established long-term divergence aligning with drift indicators rather than noise.',
        recommendedActionPolicy: 'Flag to Council as optimization candidate. Recommend simulation in playground.'
      };
    }
    return {
      category: 'CRITICAL_DEGRADATION',
      interpretation: 'Accelerated downward trends or core structural instability over standard evaluation window.',
      recommendedActionPolicy: 'Immediate structural warnings generated. Prepare major corrective recommendation pack.'
    };
  }

  // 180 days or more
  return {
    category: severity === 'HIGH' ? 'CRITICAL_DEGRADATION' : 'SYSTEMIC_DRIFT',
    interpretation: 'Macro-environmental baseline shift. Permanent divergence from initial operational models.',
    recommendedActionPolicy: 'Compile comprehensive Doctrine update recommendations. Must be manually voted and signed off by the Executive Council.'
  };
}
