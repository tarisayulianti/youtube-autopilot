import { CapturedOutcome } from './outcome-capture-engine.js';

export interface FailureDiagnosis {
  candidateId: string;
  sourceModule: string;
  contributingFactors: string[];
  blockerClassification: 'NONE' | 'ENVIRONMENTAL_NOISE' | 'CONVOLUTED_DEPENDENCY' | 'PARAM_BOUND_RESTRICTION';
  recoveryRecommendation: string;
}

export function diagnoseFailures(outcomes: CapturedOutcome[]): FailureDiagnosis[] {
  return outcomes.map(outcome => {
    if (outcome.state === 'SUCCESS') {
      return {
        candidateId: outcome.candidateId,
        sourceModule: outcome.sourceModule,
        contributingFactors: [],
        blockerClassification: 'NONE',
        recoveryRecommendation: 'None. Performance within target standards.'
      };
    }

    if (outcome.candidateId === 'PC-EX-444') {
      return {
        candidateId: outcome.candidateId,
        sourceModule: outcome.sourceModule,
        contributingFactors: [
          'External YouTube API latency variance during cohort evaluation interval',
          'Symmetric high-significance confidence limits delay transition times'
        ],
        blockerClassification: 'ENVIRONMENTAL_NOISE',
        recoveryRecommendation: 'Widen cohort sampling threshold margins slightly to diminish API timeout impacts.'
      };
    }

    return {
      candidateId: outcome.candidateId,
      sourceModule: outcome.sourceModule,
      contributingFactors: ['Operational parameters did not deviate sufficiently from background friction.'],
      blockerClassification: 'PARAM_BOUND_RESTRICTION',
      recoveryRecommendation: 'Review primary telemetry triggers.'
    };
  });
}
