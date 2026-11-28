import { CEOGoal, getGoals, saveGoal } from './executive-db.js';

export function evaluateGoals(): CEOGoal[] {
  const existing = getGoals();
  if (existing.length > 0) {
    return existing;
  }

  const defaultGoals: CEOGoal[] = [
    {
      id: 'gol-1',
      missionId: 'msn-2',
      name: 'Reach 500,000 Subscribers',
      target: '500,000 Subs',
      current: '215,000 Subs',
      gap: '285,000 Subs',
      eta: 'Q1 2027',
      confidence: 91,
      priority: 'CRITICAL',
      progressPercentage: 43.0
    },
    {
      id: 'gol-2',
      missionId: 'msn-1',
      name: 'Achieve Monthly Revenue Target',
      target: 'Rp150.000.000 ($10,000 USD)',
      current: 'Rp90.937.500 ($6,062 USD)',
      gap: 'Rp59.062.500 ($3,938 USD)',
      eta: 'Q4 2026',
      confidence: 94,
      priority: 'CRITICAL',
      progressPercentage: 60.6
    },
    {
      id: 'gol-3',
      missionId: 'msn-3',
      name: 'Maintain Average Channel CTR',
      target: '10.0%',
      current: '7.8%',
      gap: '2.2%',
      eta: 'Q3 2026',
      confidence: 88,
      priority: 'HIGH',
      progressPercentage: 78.0
    },
    {
      id: 'gol-4',
      missionId: 'msn-3',
      name: 'Audience Retention Benchmark',
      target: '60.0%',
      current: '54.2%',
      gap: '5.8%',
      eta: 'Q4 2026',
      confidence: 89,
      priority: 'HIGH',
      progressPercentage: 90.3
    },
    {
      id: 'gol-5',
      missionId: 'msn-1',
      name: 'Average Channel RPM Benchmark',
      target: 'Rp40.000 ($8.00 USD)',
      current: 'Rp24.250 ($4.85 USD)',
      gap: 'Rp15.750 ($3.15 USD)',
      eta: 'Q4 2026',
      confidence: 92,
      priority: 'HIGH',
      progressPercentage: 60.6
    }
  ];

  defaultGoals.forEach(g => saveGoal(g));
  return defaultGoals;
}
