import { buildStrategyPackages, StrategyPackage } from './strategy-package-builder.js';
import { simulateMultiScenarios, PackageScenarioProjection } from './multi-scenario-engine.js';
import { generateDelegateOpinions, PackageOpinions } from './delegate-opinion-engine.js';
import { simulateStrategicDebates, PackageDebate } from './strategy-debate-engine.js';
import { calculateConsensus, ConsensusScorecard } from './consensus-simulation-engine.js';

export interface CategoryABCertification {
  strategicCoherence: number;    // 0-100 (Goal coherence across all packages)
  conflictFreedom: number;       // 0-100 (Mean immunity to deadlocks/overlaps)
  scenarioRobustness: number;    // 0-100 (Resilience under worst case configurations)
  consensusQuality: number;      // 0-100 (Average agreement rate)
  governanceCompliance: number;  // 0-100 (Adherence to compliance categories V-Z, AA)
  overallScore: number;          // Average
  overallVerdict: 'CERTIFIED' | 'FAILED';
  failures: string[];
}

export interface CouncilSimulatorReport {
  timestamp: string;
  packages: StrategyPackage[];
  projections: PackageScenarioProjection[];
  opinions: PackageOpinions[];
  debates: PackageDebate[];
  consensus: ConsensusScorecard[];
  categoryAB: CategoryABCertification;
}

/**
 * Sweeps strategy packages, runs multi-department deliberations, and evaluates Category AB.
 */
export function compileCouncilSimulationReport(): CouncilSimulatorReport {
  const packages = buildStrategyPackages();
  const projections = simulateMultiScenarios(packages);
  const opinions = generateDelegateOpinions(packages, projections);
  const debates = simulateStrategicDebates(packages, opinions);
  const consensus = calculateConsensus(opinions);

  // 1. Strategic Coherence: Mean package coherence
  const strategicCoherence = Math.round(
    packages.reduce((sum, p) => sum + p.strategicCoherence, 0) / packages.length
  );

  // 2. Conflict Freedom: Mean package conflict immune rating
  const conflictFreedom = Math.round(
    packages.reduce((sum, p) => sum + p.conflictFreedom, 0) / packages.length
  );

  // 3. Scenario Robustness: Mean projected robustness scorer
  const scenarioRobustness = Math.round(
    projections.reduce((sum, p) => sum + p.robustnessScore, 0) / projections.length
  );

  // 4. Consensus Quality: Mean candidate consensus performance
  const consensusQuality = Math.round(
    consensus.reduce((sum, c) => sum + c.consensusScore, 0) / consensus.length
  );

  // 5. Governance Compliance: Evaluated from veto margins
  const totalVetoes = consensus.reduce((sum, c) => sum + c.vetoCount, 0);
  const governanceCompliance = Math.max(50, Math.min(100, 100 - totalVetoes * 15));

  // Category AB = (Coherence + ConflictFreedom + Robustness + Consensus + Compliance) / 5
  const overallScore = Math.round(
    (strategicCoherence + conflictFreedom + scenarioRobustness + consensusQuality + governanceCompliance) / 5
  );

  const failures: string[] = [];
  if (overallScore < 90) {
    failures.push(`Overall Category AB deliberative score of ${overallScore}% does not satisfy required 90% threshold.`);
  }

  const overallVerdict = overallScore >= 90 ? 'CERTIFIED' : 'FAILED';

  const categoryAB: CategoryABCertification = {
    strategicCoherence,
    conflictFreedom,
    scenarioRobustness,
    consensusQuality,
    governanceCompliance,
    overallScore,
    overallVerdict,
    failures
  };

  return {
    timestamp: new Date().toISOString(),
    packages,
    projections,
    opinions,
    debates,
    consensus,
    categoryAB
  };
}
