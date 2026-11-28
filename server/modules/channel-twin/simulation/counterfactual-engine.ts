import { 
  SimulatedScenario, 
  SimulationPrediction, 
  TwinCounterfactualSimulation, 
  TwinStrategyTest 
} from './simulation-types.js';
import { runScenarioGeneration } from './scenario-generator.js';
import { predictScenarioOutcome } from './outcome-predictor.js';
import { runStrategyPermutations } from './strategy-simulator.js';
import { evaluateSimulationScore, feedSimulationsIntoLearningLoop } from './simulation-score.js';
import { 
  getTwinSimulations, 
  saveTwinSimulations, 
  getTwinScenarios, 
  saveTwinScenarios, 
  getTwinStrategyTests, 
  saveTwinStrategyTests 
} from './simulation-db.js';

interface SimulationWorkspaceResult {
  simulationId: string;
  originalScenario: SimulatedScenario;
  originalPrediction: SimulationPrediction;
  alternativeScenarios: SimulatedScenario[];
  predictions: { [scenarioId: string]: SimulationPrediction };
  bestScenarioId: string;
  opportunityGapPercent: number | null;
  scoreReport: any;
  runAt: string;
}

export function executeSimulationWorkspace(
  originalTitle: string,
  originalTopic: string,
  originalThumbStyle: string,
  originalTime: string,
  originalFormat: string,
  permutationLimit: number = 25
): SimulationWorkspaceResult | null {
  const runAtStr = new Date().toISOString();
  const simId = 'sim-' + Date.now();

  // 1. Establish the original/baseline scenario and predict outcome
  const originalScenario: SimulatedScenario = {
    scenarioId: `orig-${simId}`,
    title: originalTitle,
    topic: originalTopic,
    thumbnailStyle: originalThumbStyle,
    publishTime: originalTime,
    format: originalFormat,
    sourceType: 'Baseline'
  };
  const originalPrediction = predictScenarioOutcome(originalScenario);

  // Tanpa profil twin / data riwayat, simulasi tidak bisa jalan (null, bukan angka karangan).
  if (originalPrediction === null) {
    return null;
  }

  // 2. Run standard scenario generation
  const generatedScenarios = runScenarioGeneration(
    originalTitle,
    originalTopic,
    originalThumbStyle,
    originalTime,
    originalFormat
  );

  // 3. Save generated scenarios list to central database collections (twin_scenarios)
  const currentScenariosDB = getTwinScenarios();
  const scenarioAdditions = [originalScenario, ...generatedScenarios];
  saveTwinScenarios([...scenarioAdditions, ...currentScenariosDB].slice(0, 500));

  // 4. Perform Strategy Permutation simulation up to limit (e.g. 100 simulations)
  const permutationResults = runStrategyPermutations(
    originalTitle,
    originalTopic,
    originalThumbStyle,
    originalTime,
    originalFormat,
    permutationLimit
  );

  // 5. Gather predictions index map
  const predictionsMap: { [scenarioId: string]: SimulationPrediction } = {};
  permutationResults.forEach(r => {
    predictionsMap[r.scenario.scenarioId] = r.prediction;
  });

  // 6. Find best scenario recommendation by overallScore
  if (permutationResults.length === 0) {
    return null;
  }
  const bestResult = permutationResults[0]; // sorted descending
  const bestScenario = bestResult.scenario;
  const bestPrediction = bestResult.prediction;

  // 7. Calculate overall opportunity gap differential
  const scoreReport = evaluateSimulationScore(originalPrediction, bestPrediction);
  const gapPercentageDecimal = scoreReport.opportunityGapEstimate;

  // 8. Bundle full metadata payload
  const activeSimulation: TwinCounterfactualSimulation = {
    simulationId: simId,
    originalScenario,
    originalPrediction,
    alternativeScenarios: permutationResults.map(r => r.scenario),
    predictions: predictionsMap,
    bestScenarioId: bestScenario.scenarioId,
    opportunityGapPercent: gapPercentageDecimal,
    runAt: runAtStr
  };

  // Save trace back to simulations database (twin_simulations)
  const currentSims = getTwinSimulations();
  currentSims.unshift(activeSimulation);
  saveTwinSimulations(currentSims.slice(0, 100)); // bound database

  // 9. Generate strategy test trace (twin_strategy_tests)
  const ctrBonus = (bestPrediction.ctr !== null && originalPrediction.ctr !== null)
    ? parseFloat((bestPrediction.ctr - originalPrediction.ctr).toFixed(1))
    : null;
  const activeTest: TwinStrategyTest = {
    testId: 'test-' + Date.now(),
    name: `Permutation Sandbox Test (L=${permutationLimit})`,
    scenarioCount: permutationResults.length,
    bestSelection: bestScenario.title,
    averageCtrBonus: ctrBonus,
    testedAt: runAtStr,
    riskTierImpact: (bestPrediction.ctr !== null && originalPrediction.ctr !== null && bestPrediction.ctr > originalPrediction.ctr + 3) ? 'ELEVATED PERFORMANCE' : 'OPTIMIZED STYLE'
  };
  const currentTests = getTwinStrategyTests();
  currentTests.unshift(activeTest);
  saveTwinStrategyTests(currentTests.slice(0, 50));

  // 10. TRIGGER LEARNING LOOP COUPLING BACK-FEED
  feedSimulationsIntoLearningLoop(
    originalTitle,
    bestScenario.title,
    gapPercentageDecimal,
    scoreReport.accuracyEstimate
  );

  return {
    simulationId: simId,
    originalScenario,
    originalPrediction,
    alternativeScenarios: permutationResults.map(r => r.scenario),
    predictions: predictionsMap,
    bestScenarioId: bestScenario.scenarioId,
    opportunityGapPercent: gapPercentageDecimal,
    scoreReport,
    runAt: runAtStr
  };
}
