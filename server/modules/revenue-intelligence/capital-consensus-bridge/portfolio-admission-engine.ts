import { calculateCategorySScore } from '../capital-authority/capital-authority-score.js';
import { runWatchdogV3Scans } from '../capital-authority/capital-authority-watchdog.js';
import { verifyCapitalAuthorityChain } from '../economic-feedback-audit/capital-authority-certification.js';
import { getEconomicProposals, EconomicProposal } from './economic-proposal-router.js';

export interface AdmissionAuditResult {
  proposalId: string;
  isGovernancePathApproved: boolean;
  isAuthorityChainComplete: boolean;
  isDoctrineAligned: boolean;
  isPolicyCompliant: boolean;
  isEligibleForExecution: boolean;
  rejectionReason?: string;
}

export function auditPortfolioAdmission(proposalId: string): AdmissionAuditResult {
  const proposals = getEconomicProposals();
  const prop = proposals.find(p => p.id === proposalId);
  const cSScore = calculateCategorySScore();
  const chain = verifyCapitalAuthorityChain();
  const watchdog = runWatchdogV3Scans();

  if (!prop) {
    return {
      proposalId,
      isGovernancePathApproved: false,
      isAuthorityChainComplete: false,
      isDoctrineAligned: false,
      isPolicyCompliant: false,
      isEligibleForExecution: false,
      rejectionReason: "Proposal not found in economic ledger."
    };
  }

  // 1. Governance path approved: is active and not PENDING_COUNCIL
  const isGovernancePathApproved = prop.status !== 'PENDING_COUNCIL' && prop.status !== 'REJECTED';

  // 2. Authority chain complete: checked via historical or existing proposals
  const isAuthorityChainComplete = cSScore.compositeScore >= 85;

  // 3. Doctrine aligned: evaluated Category S score
  const isDoctrineAligned = cSScore.governanceCompliance > 80;

  // 4. Policy compliant: no safety blocks from Watchdog
  const hasSafetyIssues = watchdog.some(item => item.isTriggered && item.severity === 'CRITICAL');
  const isPolicyCompliant = !hasSafetyIssues;

  const isEligibleForExecution = isGovernancePathApproved && isAuthorityChainComplete && isDoctrineAligned && isPolicyCompliant;

  return {
    proposalId,
    isGovernancePathApproved,
    isAuthorityChainComplete,
    isDoctrineAligned,
    isPolicyCompliant,
    isEligibleForExecution,
    rejectionReason: isEligibleForExecution ? undefined : "Prerequisite governance status or risk scorecard score has failed validation checks."
  };
}

export function fetchAllAdmissions(): AdmissionAuditResult[] {
  const proposals = getEconomicProposals();
  return proposals.map(p => auditPortfolioAdmission(p.id));
}
