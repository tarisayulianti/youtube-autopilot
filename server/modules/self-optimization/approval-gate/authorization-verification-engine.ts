import { evaluateGovernanceAlignment } from '../executive-recommendation/governance-alignment-engine.js';
import { compileExecutiveRecommendationReport } from '../executive-recommendation/executive-recommendation-engine.js';

export interface PrerequisiteCheckcard {
  candidateId: string;
  categoryVPassed: boolean;
  categoryWPassed: boolean;
  categoryXPassed: boolean;
  categoryZPassed: boolean;
  categoryAAPassed: boolean;
  categoryABPassed: boolean;
  categoryACPassed: boolean;
  prerequisitesMet: boolean;
}

/**
 * Runs historical and system-level compliance sweeps on active recommendations.
 */
export function verifyPrerequisiteCertifications(): PrerequisiteCheckcard[] {
  const recommendationReport = compileExecutiveRecommendationReport();
  const isACPassed = recommendationReport.categoryAC.overallVerdict === 'CERTIFIED';
  
  const alignments = evaluateGovernanceAlignment();

  return alignments.map(align => {
    const candidateId = align.candidateId;

    // Direct extraction
    const categoryVPassed = align.categoryVCompliance;
    const categoryWPassed = align.categoryWCompliance;
    const categoryXPassed = align.categoryXCompliance;
    const categoryZPassed = align.categoryZCompliance;
    const categoryAAPassed = align.categoryAACompliance;
    const categoryABPassed = align.categoryABCompliance;
    const categoryACPassed = isACPassed;

    const prerequisitesMet = 
      categoryVPassed &&
      categoryWPassed &&
      categoryXPassed &&
      categoryZPassed &&
      categoryAAPassed &&
      categoryABPassed &&
      categoryACPassed;

    return {
      candidateId,
      categoryVPassed,
      categoryWPassed,
      categoryXPassed,
      categoryZPassed,
      categoryAAPassed,
      categoryABPassed,
      categoryACPassed,
      prerequisitesMet
    };
  });
}
