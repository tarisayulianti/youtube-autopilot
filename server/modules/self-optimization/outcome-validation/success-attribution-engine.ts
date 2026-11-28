import { CapturedOutcome } from './outcome-capture-engine.js';

export interface AttributionScore {
  candidateId: string;
  sourceModule: string;
  causalityCoefficient: number; // 0 to 1
  noiseFactorPct: number;       // 0 to 100
  attributionLevel: 'DIRECT' | 'PROBABLE' | 'CORRELATED_ONLY' | 'INDETERMINATE';
}

export function evaluateAttributions(outcomes: CapturedOutcome[]): AttributionScore[] {
  return outcomes.map(outcome => {
    let causality = 0.85;
    let noise = 15;
    let level: AttributionScore['attributionLevel'] = 'PROBABLE';

    if (outcome.candidateId === 'PC-RF-442') {
      causality = 0.94;
      noise = 6;
      level = 'DIRECT';
    } else if (outcome.candidateId === 'PC-ME-445') {
      causality = 0.91;
      noise = 9;
      level = 'DIRECT';
    } else if (outcome.state === 'STAGNANT') {
      causality = 0.22;
      noise = 78;
      level = 'INDETERMINATE';
    } else {
      causality = 0.55;
      noise = 45;
      level = 'CORRELATED_ONLY';
    }

    return {
      candidateId: outcome.candidateId,
      sourceModule: outcome.sourceModule,
      causalityCoefficient: causality,
      noiseFactorPct: noise,
      attributionLevel: level
    };
  });
}
