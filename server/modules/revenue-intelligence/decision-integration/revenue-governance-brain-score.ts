import { compileStrategicSignals } from './revenue-strategic-bridge.js';
import { compilePlannerRevenueProposals } from './planner-revenue-adapter.js';
import { compileRevenueCouncilBridge } from './revenue-council-bridge.js';
import { compileRevenuePortfolioBridge } from './revenue-portfolio-bridge.js';
import { compileRevenueMemoryBridge } from './revenue-memory-bridge.js';
import { compileRevenueExperimentBridge } from './revenue-experiment-bridge.js';
import { auditClosedLoop } from './revenue-closed-loop-validator.js';

export interface GovernanceBrainScoreResult {
  strategicInfluence: number;   // 0 - 100
  plannerInfluence: number;     // 0 - 100
  councilInfluence: number;     // 0 - 100
  portfolioInfluence: number;   // 0 - 100
  memoryInfluence: number;      // 0 - 100
  experimentInfluence: number;  // 0 - 100
  loopCompleteness: number;     // 0 - 100
  revenueGovernanceBrainScore: number; // 0 - 100
  classification: 'REVENUE_ANALYTICS_LAYER' | 'REVENUE_GOVERNANCE_BRAIN';
}

export function calculateRevenueGovernanceBrainScore(): GovernanceBrainScoreResult {
  const signals = compileStrategicSignals();
  const proposals = compilePlannerRevenueProposals();
  const council = compileRevenueCouncilBridge();
  const portfolio = compileRevenuePortfolioBridge();
  const memory = compileRevenueMemoryBridge();
  const experiment = compileRevenueExperimentBridge();
  const loop = auditClosedLoop();

  // 1. Strategic Influence
  const strategicInfluence = Math.min(Math.round((signals.length / 4) * 100), 100);

  // 2. Planner Influence
  const plannerInfluence = Math.min(Math.round((proposals.length / 4) * 100), 100);

  // 3. Council Influence
  const councilInfluence = Math.round(
    (council.participationRatePercent * 0.4) + 
    (council.influenceScore * 0.3) + 
    (council.adoptionRatePercent * 0.3)
  );

  // 4. Portfolio Influence
  const portfolioInfluence = portfolio.portfolioAdoptionScore; // High indicator of physical folder integration

  // 5. Memory Influence
  const memoryInfluence = memory.revenueMemoryIntegrationScore;

  // 6. Experiment Influence
  const experimentInfluence = experiment.alignmentScore;

  // 7. Loop Completeness
  const loopCompleteness = loop.loopCompletenessScore;

  // Compute composite brain score
  // Since we require actual physical integrations, the weight distribution highlights portfolio integration.
  const revenueGovernanceBrainScore = Math.round(
    (strategicInfluence * 0.1) +
    (plannerInfluence * 0.1) +
    (councilInfluence * 0.1) +
    (portfolioInfluence * 0.3) + // High weight for capital authorization
    (memoryInfluence * 0.1) +
    (experimentInfluence * 0.1) +
    (loopCompleteness * 0.2)
  );

  // Classification logic (only becomes Governance Brain if score >= 80)
  const classification = revenueGovernanceBrainScore >= 80 
    ? 'REVENUE_GOVERNANCE_BRAIN' 
    : 'REVENUE_ANALYTICS_LAYER';

  return {
    strategicInfluence,
    plannerInfluence,
    councilInfluence,
    portfolioInfluence,
    memoryInfluence,
    experimentInfluence,
    loopCompleteness,
    revenueGovernanceBrainScore,
    classification
  };
}
