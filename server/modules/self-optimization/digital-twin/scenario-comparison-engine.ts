import { getEnterpriseState, EnterpriseSectorState } from './enterprise-state-engine.js';
import { runSimulation, SimulationResult, SimulationParameters } from './simulation-engine.js';

export interface ScenarioComparison {
  scenarioName: string;
  description: string;
  parameters: SimulationParameters;
  results: SimulationResult;
}

const scenarioDefinitions: { name: string; description: string; params: SimulationParameters }[] = [
  {
    name: 'Scenario A: Aggressive Expansion',
    description: 'High budget expansion coupled with dynamic marketing demand spike and higher conversion efficiency.',
    params: {
      budgetAdjustmentPercent: 20,
      capacityAdjustmentFTE: 2,
      revenueShockPercent: 0,
      demandIncreasePercent: 35,
      latencySpikeMS: 15,
      conversionRateAdjustmentPercent: 0.6
    }
  },
  {
    name: 'Scenario B: Macro Headwinds',
    description: '15% revenue drop coupled with severe budget constraints and reduced staffing levels.',
    params: {
      budgetAdjustmentPercent: -15,
      capacityAdjustmentFTE: -1,
      revenueShockPercent: -15,
      demandIncreasePercent: -10,
      latencySpikeMS: 0,
      conversionRateAdjustmentPercent: -0.4
    }
  },
  {
    name: 'Scenario C: Infrastructure Saturation',
    description: 'Severe latency degradation paired with slight conversion drop due to performance bottlenecks.',
    params: {
      budgetAdjustmentPercent: 5,
      capacityAdjustmentFTE: 0,
      revenueShockPercent: 0,
      demandIncreasePercent: 20,
      latencySpikeMS: 280,
      conversionRateAdjustmentPercent: -0.5
    }
  },
  {
    name: 'Best Case Scenario',
    description: 'Favorable tailwinds: demand surges, latency goes down, and zero operational bottlenecks occur.',
    params: {
      budgetAdjustmentPercent: 10,
      capacityAdjustmentFTE: 1.5,
      revenueShockPercent: 15,
      demandIncreasePercent: 50,
      latencySpikeMS: -20,
      conversionRateAdjustmentPercent: 1.2
    }
  },
  {
    name: 'Worst Case Scenario',
    description: 'Global revenue shock, deep budget cuts, severe systems latency spikes, and system overload.',
    params: {
      budgetAdjustmentPercent: -35,
      capacityAdjustmentFTE: -3,
      revenueShockPercent: -35,
      demandIncreasePercent: -20,
      latencySpikeMS: 450,
      conversionRateAdjustmentPercent: -1.5
    }
  }
];

export function compareScenarios(): ScenarioComparison[] {
  return scenarioDefinitions.map(def => {
    const results = runSimulation(def.params);
    return {
      scenarioName: def.name,
      description: def.description,
      parameters: def.params,
      results
    };
  });
}
