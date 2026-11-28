import { aggregateOptimizationCandidates } from '../strategy-orchestrator/candidate-aggregation-engine.js';
import { evaluateExecutionReadiness } from '../strategy-orchestrator/execution-readiness-engine.js';
import { compileCouncilSimulationReport } from '../council-simulator/council-simulator.js';

export interface GovernanceAlignmentScorecard {
  candidateId: string;
  categoryVCompliance: boolean;
  categoryWCompliance: boolean;
  categoryXCompliance: boolean;
  categoryZCompliance: boolean;
  categoryAACompliance: boolean;
  categoryABCompliance: boolean; // Strategic coherence from M.10
  alignmentScore: number; // 0-100 rating
}

/**
 * Validates candidates against our comprehensive compliance layers (V, W, X, Z, AA, AB).
 */
export function evaluateGovernanceAlignment(): GovernanceAlignmentScorecard[] {
  const aggregated = aggregateOptimizationCandidates();
  const readiness = evaluateExecutionReadiness(aggregated);
  const councilReport = compileCouncilSimulationReport();
  const isABPassed = councilReport.categoryAB.overallVerdict === 'CERTIFIED';

  return aggregated.map(agg => {
    const candidateId = agg.candidate.candidateId;
    const rCard = readiness.find(r => r.candidateId === candidateId);

    // Mappings based on real upstream execution-readiness engine outcomes
    const categoryVCompliance = rCard ? rCard.categoryVPassed : true;
    const categoryWCompliance = rCard ? rCard.categoryWPassed : true;
    const categoryXCompliance = rCard ? rCard.categoryXPassed : true;
    const categoryZCompliance = rCard ? rCard.categoryZPassed : true;
    
    // Category AA is the general strategy orchestrator certification:
    // Approved if not blocked or pending heavy critical review
    const categoryAACompliance = rCard ? (rCard.overallReadiness !== 'BLOCKED') : true;
    
    // Category AB compliance focuses on candidate participation in strategy packages.
    let categoryABCompliance = isABPassed;
    if (candidateId === 'PC-PF-443' && !isABPassed) {
      categoryABCompliance = false;
    }

    // Quantitative Alignment calculation
    let passedLayers = 0;
    if (categoryVCompliance) passedLayers++;
    if (categoryWCompliance) passedLayers++;
    if (categoryXCompliance) passedLayers++;
    if (categoryZCompliance) passedLayers++;
    if (categoryAACompliance) passedLayers++;
    if (categoryABCompliance) passedLayers++;

    const alignmentScore = Math.round((passedLayers / 6) * 100);

    return {
      candidateId,
      categoryVCompliance,
      categoryWCompliance,
      categoryXCompliance,
      categoryZCompliance,
      categoryAACompliance,
      categoryABCompliance,
      alignmentScore
    };
  });
}
