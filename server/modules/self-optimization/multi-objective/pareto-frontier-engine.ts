export interface MultiObjectiveCandidate {
  candidateId: string;
  name: string;
  scores: {
    revenue: number;    // OBJ-REV (higher is better)
    cost: number;       // OBJ-CST (lower is better)
    latency: number;    // OBJ-LAT (lower is better)
    retention: number;  // OBJ-RET (higher is better)
    risk: number;       // OBJ-RSK (lower is better)
    stability: number;  // OBJ-STB (higher is better)
  };
  isParetoOptimal: boolean;
  description: string;
  compromiseRatio: number; // calculated degree of satisfaction of constraints
}

export function generateParetoFrontierCandidates(): MultiObjectiveCandidate[] {
  return [
    {
      candidateId: 'CAND-MO-01',
      name: 'Aggressive Revenue Maximizer',
      scores: {
        revenue: 96.2,
        cost: 45.5,
        latency: 180,
        retention: 82.4,
        risk: 18.2,
        stability: 91.5
      },
      isParetoOptimal: true,
      description: 'Prioritizes maximum price elasticity offsets. Accepts increased risk boundaries and lower subscription retention margins.',
      compromiseRatio: 74
    },
    {
      candidateId: 'CAND-MO-02',
      name: 'Balanced Sentinel Stability',
      scores: {
        revenue: 86.8,
        cost: 38.0,
        latency: 220,
        retention: 91.2,
        risk: 9.2,
        stability: 98.4
      },
      isParetoOptimal: true,
      description: 'Maintains optimal compromise across all objectives. Excellent for production baselines.',
      compromiseRatio: 92
    },
    {
      candidateId: 'CAND-MO-03',
      name: 'Ultra-Secure Cost Shield',
      scores: {
        revenue: 72.0,
        cost: 28.5,
        latency: 280,
        retention: 89.5,
        risk: 6.8,
        stability: 95.0
      },
      isParetoOptimal: true,
      description: 'Minimizes risk exposure and monthly cloud costs. Limits dynamic elasticity campaigns entirely.',
      compromiseRatio: 81
    },
    {
      candidateId: 'CAND-MO-04',
      name: 'Sub-Optimal Test Configuration',
      scores: {
        revenue: 75.0,
        cost: 48.0,
        latency: 320,
        retention: 80.0,
        risk: 16.5,
        stability: 88.0
      },
      isParetoOptimal: false, // Dominated by CAND-MO-02 (higher revenue, lower cost, lower latency, higher retention, lower risk, higher stability)
      description: 'Uncalibrated baseline settings that suffer from logical over-allocations.',
      compromiseRatio: 48
    }
  ];
}
