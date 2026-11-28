import { BusinessObjective } from './objective-model-engine.js';
import { MultiObjectiveCandidate, generateParetoFrontierCandidates } from './pareto-frontier-engine.js';

export interface WeightScenario {
  scenarioId: string;
  name: string;
  description: string;
  weights: {
    revenue: number;
    cost: number;
    latency: number;
    retention: number;
    risk: number;
    stability: number;
  };
  recommendedCandidateId: string;
}

export function evaluateWeightScenarios(): WeightScenario[] {
  const candidates = generateParetoFrontierCandidates();

  return [
    {
      scenarioId: 'SCEN-GROWTH',
      name: 'Aggressive Market Expansion',
      description: 'Prioritizes maximum immediate revenue indexes and conversion rate triggers. High tolerance for moderate churn and latency peaks.',
      weights: {
        revenue: 0.50,
        cost: 0.10,
        latency: 0.05,
        retention: 0.25,
        risk: 0.05,
        stability: 0.05
      },
      recommendedCandidateId: 'CAND-MO-01'
    },
    {
      scenarioId: 'SCEN-BALANCED',
      name: 'Sustained Corporate Equilibrium',
      description: 'Maintains balanced focus. Limits dynamic optimization loops if retention drops or convergence times degrade.',
      weights: {
        revenue: 0.25,
        cost: 0.15,
        latency: 0.10,
        retention: 0.25,
        risk: 0.15,
        stability: 0.10
      },
      recommendedCandidateId: 'CAND-MO-02'
    },
    {
      scenarioId: 'SCEN-DEFENSIVE',
      name: 'Defensive Perimeter Guard',
      description: 'Minimizes exposure to exploit thresholds, security breaches, and price loopholes. Enforces rigid safety limits.',
      weights: {
        revenue: 0.05,
        cost: 0.15,
        latency: 0.05,
        retention: 0.25,
        risk: 0.35,
        stability: 0.15
      },
      recommendedCandidateId: 'CAND-MO-03'
    },
    {
      scenarioId: 'SCEN-LEAN',
      name: 'Lean Cost Compression',
      description: 'Optimizes monthly infrastructure bills and API execution times, accepting minor conversions limitations.',
      weights: {
        revenue: 0.15,
        cost: 0.45,
        latency: 0.15,
        retention: 0.10,
        risk: 0.05,
        stability: 0.10
      },
      recommendedCandidateId: 'CAND-MO-03'
    }
  ];
}
