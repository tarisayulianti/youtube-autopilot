import { StrategyPackage } from './strategy-package-builder.js';
import { aggregateOptimizationCandidates } from '../strategy-orchestrator/candidate-aggregation-engine.js';

export interface ScenarioResult {
  scenarioType: 'BEST_CASE' | 'EXPECTED_CASE' | 'WORST_CASE';
  projectedRoiPct: number;
  residualStabilityPct: number;
  hazardRiskPct: number;
}

export interface PackageScenarioProjection {
  packageId: string;
  bestCase: ScenarioResult;
  expectedCase: ScenarioResult;
  worstCase: ScenarioResult;
  robustnessScore: number; // 0-100 indicating resilience under worst-case
}

/**
 * Runs deterministic multi-scenario predictive models over Strategy Packages.
 */
export function simulateMultiScenarios(packages: StrategyPackage[]): PackageScenarioProjection[] {
  const aggregated = aggregateOptimizationCandidates();

  return packages.map(pkg => {
    let baseRoi = 0;
    let baseStability = 100;
    
    // Estimate baseline based on membership
    pkg.members.forEach(mId => {
      if (mId === 'PC-RF-442') { baseRoi += 13.5; baseStability -= 4; }
      else if (mId === 'PC-PF-443') { baseRoi += 8.2; baseStability -= 8; }
      else if (mId === 'PC-EX-444') { baseRoi += 4.1; baseStability -= 1; }
      else if (mId === 'PC-ME-445') { baseRoi += 2.0; baseStability -= 0; }
    });

    let bestCase: ScenarioResult;
    let expectedCase: ScenarioResult;
    let worstCase: ScenarioResult;

    switch (pkg.packageId) {
      case 'ALPHA':
        bestCase = {
          scenarioType: 'BEST_CASE',
          projectedRoiPct: Math.round(baseRoi * 1.3),
          residualStabilityPct: 96,
          hazardRiskPct: 8
        };
        expectedCase = {
          scenarioType: 'EXPECTED_CASE',
          projectedRoiPct: Math.round(baseRoi),
          residualStabilityPct: 92,
          hazardRiskPct: 15
        };
        worstCase = {
          scenarioType: 'WORST_CASE',
          projectedRoiPct: 4, // Aligned with Strategy Alpha Worsts
          residualStabilityPct: 84,
          hazardRiskPct: 28
        };
        break;

      case 'BETA':
        bestCase = {
          scenarioType: 'BEST_CASE',
          projectedRoiPct: Math.round(baseRoi * 1.25),
          residualStabilityPct: 94,
          hazardRiskPct: 15
        };
        expectedCase = {
          scenarioType: 'EXPECTED_CASE',
          projectedRoiPct: Math.round(baseRoi),
          residualStabilityPct: 89,
          hazardRiskPct: 22
        };
        worstCase = {
          scenarioType: 'WORST_CASE',
          projectedRoiPct: -4, // Slidings due to validation bottlenecks
          residualStabilityPct: 78,
          hazardRiskPct: 45
        };
        break;

      case 'GAMMA':
        bestCase = {
          scenarioType: 'BEST_CASE',
          projectedRoiPct: Math.round(baseRoi * 1.6),
          residualStabilityPct: 88,
          hazardRiskPct: 35
        };
        expectedCase = {
          scenarioType: 'EXPECTED_CASE',
          projectedRoiPct: Math.round(baseRoi),
          residualStabilityPct: 74,
          hazardRiskPct: 55
        };
        worstCase = {
          scenarioType: 'WORST_CASE',
          projectedRoiPct: -14, // Heavy loop oscillation losses!
          residualStabilityPct: 51,
          hazardRiskPct: 88
        };
        break;

      case 'DELTA':
      default:
        bestCase = {
          scenarioType: 'BEST_CASE',
          projectedRoiPct: Math.round(baseRoi * 1.1),
          residualStabilityPct: 99,
          hazardRiskPct: 2
        };
        expectedCase = {
          scenarioType: 'EXPECTED_CASE',
          projectedRoiPct: Math.round(baseRoi),
          residualStabilityPct: 98,
          hazardRiskPct: 4
        };
        worstCase = {
          scenarioType: 'WORST_CASE',
          projectedRoiPct: 1, 
          residualStabilityPct: 95,
          hazardRiskPct: 9
        };
        break;
    }

    // Robustness score mapped as: 
    // worstCase.residualStabilityPct penalized heavily if ROI drops negative or hazards spike.
    let robustnessScore = worstCase.residualStabilityPct;
    if (worstCase.projectedRoiPct < 0) {
      robustnessScore -= Math.abs(worstCase.projectedRoiPct) * 1.5;
    }
    robustnessScore = Math.max(10, Math.min(100, Math.round(robustnessScore)));

    return {
      packageId: pkg.packageId,
      bestCase,
      expectedCase,
      worstCase,
      robustnessScore
    };
  });
}
