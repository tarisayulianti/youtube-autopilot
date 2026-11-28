import { runSimulation, SimulationResult, SimulationParameters } from './simulation-engine.js';

export interface StressTestCase {
  testId: string;
  name: string;
  scenarioType: 'TRAFFIC_SPIKE' | 'REVENUE_DROP' | 'CLOUD_FAILURE' | 'BUDGET_REDUCTION' | 'HIRING_FREEZE' | 'OPERATIONAL_OVERLOAD';
  description: string;
  inputParameters: SimulationParameters;
  outcome: SimulationResult;
  vulnerabilityStatus: 'SECURE' | 'VULNERABLE' | 'FAIL_STATE' | 'UNKNOWN';
  vulnerabilityDetails: string;
}

const stressTestDefinitions: { id: string; name: string; type: StressTestCase['scenarioType']; desc: string; params: SimulationParameters }[] = [
  {
    id: 'STRESS-01',
    name: 'Virtual Organic Traffic Surge (3x Load)',
    type: 'TRAFFIC_SPIKE',
    desc: 'Simulate high volume spike in requests without horizontal node scaling enabled.',
    params: {
      budgetAdjustmentPercent: 10,
      capacityAdjustmentFTE: 0,
      revenueShockPercent: 0,
      demandIncreasePercent: 180,
      latencySpikeMS: 380,
      conversionRateAdjustmentPercent: -1.2
    }
  },
  {
    id: 'STRESS-02',
    name: 'Macro Market Compression Collapse',
    type: 'REVENUE_DROP',
    desc: 'Simulate instant 30% reduction in transactional yields from core payment routes.',
    params: {
      budgetAdjustmentPercent: -10,
      capacityAdjustmentFTE: -1,
      revenueShockPercent: -30,
      demandIncreasePercent: -15,
      latencySpikeMS: 0,
      conversionRateAdjustmentPercent: -0.5
    }
  },
  {
    id: 'STRESS-03',
    name: 'Virtual Multi-Region Cloud Failover Outage',
    type: 'CLOUD_FAILURE',
    desc: 'Simulate primary routing cluster isolation and fallback sequence delays.',
    params: {
      budgetAdjustmentPercent: 0,
      capacityAdjustmentFTE: 0,
      revenueShockPercent: -5,
      demandIncreasePercent: 0,
      latencySpikeMS: 850,
      conversionRateAdjustmentPercent: -2.0
    }
  },
  {
    id: 'STRESS-04',
    name: 'Drastic R&D Capital Reduction Override',
    type: 'BUDGET_REDUCTION',
    desc: 'Simulate 40% operating capital clawback constraints.',
    params: {
      budgetAdjustmentPercent: -40,
      capacityAdjustmentFTE: -3,
      revenueShockPercent: -10,
      demandIncreasePercent: 0,
      latencySpikeMS: 40,
      conversionRateAdjustmentPercent: -0.3
    }
  },
  {
    id: 'STRESS-05',
    name: 'Enterprise Structural Talent Hiring Freeze',
    type: 'HIRING_FREEZE',
    desc: 'Simulate active team saturation with no added staffing resources permitted during growth.',
    params: {
      budgetAdjustmentPercent: 0,
      capacityAdjustmentFTE: -2,
      revenueShockPercent: 0,
      demandIncreasePercent: 40,
      latencySpikeMS: 50,
      conversionRateAdjustmentPercent: 0
    }
  },
  {
    id: 'STRESS-06',
    name: 'Sandbox Concurrent Test Suite Saturation',
    type: 'OPERATIONAL_OVERLOAD',
    desc: 'Simulate 80 parallel test instances overloading SRE capacity.',
    params: {
      budgetAdjustmentPercent: 5,
      capacityAdjustmentFTE: 0,
      revenueShockPercent: 0,
      demandIncreasePercent: 95,
      latencySpikeMS: 180,
      conversionRateAdjustmentPercent: -0.8
    }
  }
];

export function runStressTests(): StressTestCase[] {
  return stressTestDefinitions.map(def => {
    const outcome = runSimulation(def.params);

    // NULL-GUARD: tanpa baseline terukur, kerentanan tidak dapat
    // dinilai — UNKNOWN (bukan SECURE palsu dari perbandingan null).
    if (
      outcome.simulatedState.infrastructureLatencyMS === null ||
      outcome.simulatedState.governanceScore === null ||
      outcome.simulatedState.revenueMonthlyUSD === null ||
      outcome.simulatedState.costsMonthlyUSD === null ||
      outcome.unmetCapacityFTE === null
    ) {
      return {
        testId: def.id,
        name: def.name,
        scenarioType: def.type,
        description: def.desc,
        inputParameters: def.params,
        outcome,
        vulnerabilityStatus: 'UNKNOWN' as const,
        vulnerabilityDetails: 'Belum ada data: baseline belum terukur, kerentanan tidak dapat dinilai.'
      };
    }

    // Determine vulnerability
    let vulnerabilityStatus: StressTestCase['vulnerabilityStatus'] = 'SECURE';
    let vulnerabilityDetails = 'Systems and operational bounds remain structurally aligned.';

    if (def.type === 'CLOUD_FAILURE' || outcome.simulatedState.infrastructureLatencyMS > 500) {
      vulnerabilityStatus = 'FAIL_STATE';
      vulnerabilityDetails = 'Severe latency thresholds crossed. High-volume packet loss risks routing loop locks.';
    } else if (outcome.simulatedState.governanceScore < 75 || outcome.unmetCapacityFTE > 4.5) {
      vulnerabilityStatus = 'VULNERABLE';
      vulnerabilityDetails = 'Excessive operational workload strain and regulatory margin compliance violation detected.';
    } else if (outcome.simulatedState.revenueMonthlyUSD < outcome.simulatedState.costsMonthlyUSD) {
      vulnerabilityStatus = 'VULNERABLE';
      vulnerabilityDetails = 'Cashflow negative state reached under simulated operating envelope.';
    }

    return {
      testId: def.id,
      name: def.name,
      scenarioType: def.type,
      description: def.desc,
      inputParameters: def.params,
      outcome,
      vulnerabilityStatus,
      vulnerabilityDetails
    };
  });
}
