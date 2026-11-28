export interface ObjectiveTradeoff {
  sourceObjectiveId: string;
  targetObjectiveId: string;
  relationshipType: 'STRONG_NEGATIVE' | 'NEGATIVE' | 'NEUTRAL' | 'POSITIVE' | 'STRONG_POSITIVE';
  correlationCoefficient: number; // -1.0 to +1.0
  description: string;
  conflictSeverity: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
}

export function computeObjectiveTradeoffs(): ObjectiveTradeoff[] {
  return [
    {
      sourceObjectiveId: 'OBJ-REV',
      targetObjectiveId: 'OBJ-RET',
      relationshipType: 'NEGATIVE',
      correlationCoefficient: -0.65,
      description: 'Maximizing dynamic pricing bounds leads to subscription fatigue and decays churn resilience metrics.',
      conflictSeverity: 'MEDIUM'
    },
    {
      sourceObjectiveId: 'OBJ-REV',
      targetObjectiveId: 'OBJ-RSK',
      relationshipType: 'STRONG_NEGATIVE',
      correlationCoefficient: 0.78, // Positive coefficient but conflicting direction (maximize rev vs minimize risk)
      description: 'Aggressive pricing loops increase vulnerability to price exploits and cohort cannibalization.',
      conflictSeverity: 'HIGH'
    },
    {
      sourceObjectiveId: 'OBJ-CST',
      targetObjectiveId: 'OBJ-LAT',
      relationshipType: 'NEGATIVE',
      correlationCoefficient: -0.45,
      description: 'Scaling down infrastructure compute pools increases response execution duration overhead.',
      conflictSeverity: 'LOW'
    },
    {
      sourceObjectiveId: 'OBJ-RET',
      targetObjectiveId: 'OBJ-STB',
      relationshipType: 'STRONG_POSITIVE',
      correlationCoefficient: 0.82,
      description: 'Stable feedback loops and uniform experience thresholds preserve customer trust and lifetime retention.',
      conflictSeverity: 'NONE'
    },
    {
      sourceObjectiveId: 'OBJ-LAT',
      targetObjectiveId: 'OBJ-RSK',
      relationshipType: 'POSITIVE',
      correlationCoefficient: 0.55,
      description: 'Extremely low response latency bounds demand simplified validation flows, raising perimeter security risks.',
      conflictSeverity: 'MEDIUM'
    }
  ];
}
