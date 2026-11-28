import { SimulatedScenario, SimulationPrediction } from './simulation-types.js';
import { runScenarioGeneration } from './scenario-generator.js';
import { predictScenarioOutcome } from './outcome-predictor.js';

export interface StrategySimulationResult {
  scenario: SimulatedScenario;
  prediction: SimulationPrediction;
}

export function runStrategyPermutations(
  originalTitle: string,
  originalTopic: string,
  originalThumbStyle: string,
  originalTime: string,
  originalFormat: string,
  limitN: number = 25
): StrategySimulationResult[] {
  const tStart = Date.now();
  
  // 1. Get base discrete changes
  const baseAlternativeScenarios = runScenarioGeneration(
    originalTitle,
    originalTopic,
    originalThumbStyle,
    originalTime,
    originalFormat
  );

  // 2. Extrapolate permutation tuples if limit N exceeds discrete base array size
  const list: StrategySimulationResult[] = [];
  
  // Make sure we always include the baseline
  const baselineScenario: SimulatedScenario = {
    scenarioId: 'sc-baseline',
    title: originalTitle,
    topic: originalTopic,
    thumbnailStyle: originalThumbStyle,
    publishTime: originalTime,
    format: originalFormat,
    sourceType: 'Baseline'
  };
  const baselinePrediction = predictScenarioOutcome(baselineScenario);
  // Tanpa profil twin / data riwayat, simulasi tidak bisa jalan (null, bukan angka karangan).
  if (baselinePrediction === null) {
    return [];
  }
  list.push({ scenario: baselineScenario, prediction: baselinePrediction });

  // Add all discrete base variations
  baseAlternativeScenarios.forEach(sc => {
    const prediction = predictScenarioOutcome(sc);
    if (prediction !== null) {
      list.push({
        scenario: sc,
        prediction
      });
    }
  });

  // If we need more entries, permute them
  if (list.length < limitN) {
    const titles = Array.from(new Set(baseAlternativeScenarios.filter(s => s.sourceType === 'Title').map(s => s.title)));
    const thumbs = Array.from(new Set(baseAlternativeScenarios.filter(s => s.sourceType === 'Thumbnail').map(s => s.thumbnailStyle)));
    const times = Array.from(new Set(baseAlternativeScenarios.filter(s => s.sourceType === 'PublishTime').map(s => s.publishTime)));
    const formats = Array.from(new Set(baseAlternativeScenarios.filter(s => s.sourceType === 'Format').map(s => s.format)));
    const topics = Array.from(new Set(baseAlternativeScenarios.filter(s => s.sourceType === 'Topic').map(s => s.topic)));

    // Permute combinations until we hit limit or exhaust combinations
    let pCount = 0;
    for (const t of titles) {
      for (const th of thumbs) {
        for (const tm of times) {
          for (const f of formats) {
            for (const tp of topics) {
              if (list.length >= limitN || pCount > 200) break;
              
              const pId = `sc-permute-${pCount++}`;
              const permScenario: SimulatedScenario = {
                scenarioId: pId,
                title: t,
                topic: tp,
                thumbnailStyle: th,
                publishTime: tm,
                format: f,
                isAlternativeOf: 'original',
                sourceType: 'Title' // Mix
              };

              // Prevent duplicates
              if (!list.some(item => item.scenario.title === t && item.scenario.thumbnailStyle === th && item.scenario.publishTime === tm)) {
                const prediction = predictScenarioOutcome(permScenario);
                if (prediction !== null) {
                  list.push({
                    scenario: permScenario,
                    prediction
                  });
                }
              }
            }
          }
        }
      }
    }
  }

  // Sort by overall score descending (null = tidak terukur, dihitung 0 untuk urutan).
  const sorted = list.sort((a,b) => (b.prediction.overallScore ?? 0) - (a.prediction.overallScore ?? 0));
  
  // Slice to strict target N limit
  const finalResults = sorted.slice(0, limitN);
  
  const elapsed = Date.now() - tStart;
  console.log(`Executed strategic simulator permutation pool size ${finalResults.length} in ${elapsed}ms`);
  
  return finalResults;
}
