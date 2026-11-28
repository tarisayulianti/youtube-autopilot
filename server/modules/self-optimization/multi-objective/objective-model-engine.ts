export interface BusinessObjective {
  id: string;
  name: string;
  category: 'REVENUE' | 'COST' | 'LATENCY' | 'RETENTION' | 'RISK' | 'STABILITY';
  currentValue: number;
  targetValue: number;
  unit: string;
  direction: 'MAXIMIZE' | 'MINIMIZE';
  importanceWeight: number; // 0.0 to 1.0
  description: string;
}

export function getCompetingObjectives(): BusinessObjective[] {
  return [
    {
      id: 'OBJ-REV',
      name: 'Gross Revenue Index',
      category: 'REVENUE',
      currentValue: 84.5,
      targetValue: 95.0,
      unit: 'index',
      direction: 'MAXIMIZE',
      importanceWeight: 0.35,
      description: 'Maximizes checkout conversions and premium pricing subscription elasticity multipliers.'
    },
    {
      id: 'OBJ-CST',
      name: 'Infrastructure Overhead Cost',
      category: 'COST',
      currentValue: 42.1,
      targetValue: 30.0,
      unit: 'k$/mo',
      direction: 'MINIMIZE',
      importanceWeight: 0.15,
      description: 'Reduces compute and analytical modeling overhead without impacting transaction reliability.'
    },
    {
      id: 'OBJ-LAT',
      name: 'Dynamic Paywall Response Latency',
      category: 'LATENCY',
      currentValue: 240,
      targetValue: 150,
      unit: 'ms',
      direction: 'MINIMIZE',
      importanceWeight: 0.10,
      description: 'Optimizes content retrieval latency bounds and API overhead in dynamic layout pipelines.'
    },
    {
      id: 'OBJ-RET',
      name: 'Cohort Subscription Retention',
      category: 'RETENTION',
      currentValue: 88.2,
      targetValue: 92.5,
      unit: '%',
      direction: 'MAXIMIZE',
      importanceWeight: 0.20,
      description: 'Maintains long-term renewal and re-engagement index ratios for cohort categories.'
    },
    {
      id: 'OBJ-RSK',
      name: 'System Vulnerability Risk Score',
      category: 'RISK',
      currentValue: 14.8,
      targetValue: 8.0,
      unit: '%',
      direction: 'MINIMIZE',
      importanceWeight: 0.10,
      description: 'Measures exposure to security exploits, price cannibalization, and dynamic configuration overflows.'
    },
    {
      id: 'OBJ-STB',
      name: 'System Convergence Stability',
      category: 'STABILITY',
      currentValue: 96.4,
      targetValue: 99.0,
      unit: '%',
      direction: 'MAXIMIZE',
      importanceWeight: 0.10,
      description: 'Guarantees convergence limit bounds of dynamic tuning feedback loops without infinite oscillation.'
    }
  ];
}
