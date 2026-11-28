export interface CapturedOutcome {
  candidateId: string;
  sourceModule: string;
  executionTimestamp: string;
  targetMetricName: string;
  baselineValue: number;
  observedValue: number;
  percentageChange: number;
  state: 'SUCCESS' | 'PARTIAL_SUCCESS' | 'FAILURE' | 'STAGNANT';
}

export function captureExecutedOutcomes(): CapturedOutcome[] {
  // Passively holds captured simulation metrics for executed proposals (e.g. from historical test runs or playground integrations)
  return [
    {
      candidateId: 'PC-RF-442',
      sourceModule: 'Revenue Engine',
      executionTimestamp: '2026-06-15T12:00:00Z',
      targetMetricName: 'RPM Slope Degradation Index',
      baselineValue: 0.65,
      observedValue: 0.58,
      percentageChange: -10.77, // A lower index of slope degradation is good (success)
      state: 'SUCCESS'
    },
    {
      candidateId: 'PC-PF-443',
      sourceModule: 'Portfolio Governance',
      executionTimestamp: '2026-06-16T14:30:00Z',
      targetMetricName: 'Subsystem Concentration Index',
      baselineValue: 0.52,
      observedValue: 0.49,
      percentageChange: -5.77, // Reduced concentration creep (success)
      state: 'SUCCESS'
    },
    {
      candidateId: 'PC-EX-444',
      sourceModule: 'Experiment Engine',
      executionTimestamp: '2026-06-17T09:15:00Z',
      targetMetricName: 'Failed Run Repetition Threshold',
      baselineValue: 0.48,
      observedValue: 0.47,
      percentageChange: -2.08, // Minor change (neutral/stagnant)
      state: 'STAGNANT'
    },
    {
      candidateId: 'PC-ME-445',
      sourceModule: 'Memory Engine',
      executionTimestamp: '2026-06-18T18:45:00Z',
      targetMetricName: 'Lesson Mutex Contradiction Rate',
      baselineValue: 0.38,
      observedValue: 0.15,
      percentageChange: -60.52, // Major reduction in contradiction loops (highly successful)
      state: 'SUCCESS'
    }
  ];
}
