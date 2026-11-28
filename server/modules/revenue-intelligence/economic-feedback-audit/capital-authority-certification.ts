import { calculateCategorySScore } from '../capital-authority/capital-authority-score.js';
import { capitalAuthorityDB } from '../capital-authority/capital-authority-db.js';

export interface ChainVerificationReport {
  isProposalIngested: boolean;
  isCouncilReviewed: boolean;
  isDoctrineValidated: boolean;
  isPolicyValidated: boolean;
  isPortfolioAdmitted: boolean;
  isExecutionLogged: boolean;
  isChainIntact: boolean;
  breakPointStep?: string;
}

export function verifyCapitalAuthorityChain(): ChainVerificationReport {
  const proposals = capitalAuthorityDB.getProposals();
  const cSScore = calculateCategorySScore();

  if (proposals.length === 0) {
    return {
      isProposalIngested: false,
      isCouncilReviewed: false,
      isDoctrineValidated: false,
      isPolicyValidated: false,
      isPortfolioAdmitted: false,
      isExecutionLogged: false,
      isChainIntact: false,
      breakPointStep: "Ingestion Core"
    };
  }

  // Probe the status profile of existing items
  const hasExecuted = proposals.some(p => p.status === 'EXECUTED');
  const hasCouncilReviewed = proposals.some(p => p.status === 'COUNCIL_REVIEW' || p.status === 'EXECUTED');
  const scoreHealthy = cSScore.compositeScore > 90;

  return {
    isProposalIngested: true,
    isCouncilReviewed: hasCouncilReviewed,
    isDoctrineValidated: scoreHealthy,
    isPolicyValidated: scoreHealthy,
    isPortfolioAdmitted: hasExecuted,
    isExecutionLogged: hasExecuted,
    isChainIntact: hasExecuted && scoreHealthy,
    breakPointStep: !scoreHealthy ? "Doctrine Alignment (Category S Failure)" : undefined
  };
}
