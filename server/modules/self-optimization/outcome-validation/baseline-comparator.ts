import { CapturedOutcome } from './outcome-capture-engine.js';

export interface ComparisonReport {
  candidateId: string;
  metricLabel: string;
  beforeValue: string;
  afterValue: string;
  variancePct: number;
  significanceLevel: 'HIGH' | 'MEDIUM' | 'LOW' | 'INSIGNIFICANT';
  isValidated: boolean;
}

export function compareBaselines(outcomes: CapturedOutcome[]): ComparisonReport[] {
  return outcomes.map(outcome => {
    let significance: ComparisonReport['significanceLevel'] = 'LOW';
    const absoluteDiff = Math.abs(outcome.percentageChange);

    if (absoluteDiff > 30) {
      significance = 'HIGH';
    } else if (absoluteDiff > 10) {
      significance = 'MEDIUM';
    } else if (absoluteDiff > 3) {
      significance = 'LOW';
    } else {
      significance = 'INSIGNIFICANT';
    }

    return {
      candidateId: outcome.candidateId,
      metricLabel: `${outcome.sourceModule} - ${outcome.targetMetricName}`,
      beforeValue: outcome.baselineValue.toFixed(4),
      afterValue: outcome.observedValue.toFixed(4),
      variancePct: outcome.percentageChange,
      significanceLevel: significance,
      isValidated: true
    };
  });
}
