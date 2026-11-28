export interface SimulatedScenario {
  scenarioId: string;
  title: string;
  topic: string;
  thumbnailStyle: string;
  publishTime: string; // e.g. "19:00 UTC", "12:00 UTC"
  format: string; // e.g. "Tutorial", "Case Study", "List", "Vulnerability / Story"
  isAlternativeOf?: string; // originalScenarioId or raw title reference
  sourceType: 'Title' | 'Thumbnail' | 'PublishTime' | 'Topic' | 'Format' | 'Baseline';
}

export interface SimulationPrediction {
  // null = tidak ada data riwayat untuk mensimulasikan metrik ini.
  ctr: number | null; // 0 - 100 percentage
  retention: number | null; // 0 - 100 percentage
  watchTime: number | null; // minutes or score representation
  subscriberGain: number | null; // forecast count
  engagementRate: number | null; // 0 - 100 percentage
  acceptanceProbability: number; // 0 - 1.0 multiplier
  overallScore: number | null; // composite index
}

export interface TwinCounterfactualSimulation {
  simulationId: string;
  originalScenario: SimulatedScenario;
  originalPrediction: SimulationPrediction;
  alternativeScenarios: SimulatedScenario[];
  predictions: { [scenarioId: string]: SimulationPrediction };
  bestScenarioId: string;
  // null = gap CTR tidak terukur (CTR simulasi null).
  opportunityGapPercent: number | null; // delta between best and original (e.g. +31%)
  runAt: string;
}

export interface TwinStrategyTest {
  testId: string;
  name: string; // e.g., "AI Strategy Trial"
  scenarioCount: number;
  bestSelection: string;
  // null = bonus CTR tidak terukur.
  averageCtrBonus: number | null;
  testedAt: string;
  riskTierImpact: string;
}

export interface CounterfactualDB {
  twin_simulations: TwinCounterfactualSimulation[];
  twin_scenarios: SimulatedScenario[];
  twin_strategy_tests: TwinStrategyTest[];
}
