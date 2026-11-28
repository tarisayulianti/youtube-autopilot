import { capitalAuthorityDB } from './capital-authority-db.js';
import { CapitalAllocationProposal } from './capital-authority-types.js';

export interface GovernanceStepTrace {
  step: string;
  guardianEntity: string;
  isPassed: boolean;
  timestamp: string;
  verdictMarkdown: string;
}

export interface ProposalGovernanceTrace {
  proposalId: string;
  traces: GovernanceStepTrace[];
  isFullyAuthorized: boolean;
}

export function compileGovernanceTraceForProposal(id: string): ProposalGovernanceTrace {
  const proposals = capitalAuthorityDB.getProposals();
  const prop = proposals.find(p => p.id === id);

  if (!prop) {
    return { proposalId: id, traces: [], isFullyAuthorized: false };
  }

  // Define steps according to the required sequential flow
  const traces: GovernanceStepTrace[] = [
    {
      step: '1. Ingestion',
      guardianEntity: 'Revenue Intelligence Sensor Guild',
      isPassed: true,
      timestamp: prop.createdAt,
      verdictMarkdown: `Analyzed CPM/RPM and registered opportunity for shifting budget by ${prop.recommendedShiftPercent}% safely.`
    },
    {
      step: '2. Proposal Registration',
      guardianEntity: 'Capital Authority Registry',
      isPassed: true,
      timestamp: prop.createdAt,
      verdictMarkdown: `Proposal loaded dynamically with status: ${prop.status}`
    },
    {
      step: '3. Legislative Review',
      guardianEntity: 'Executive Council Cabinet Seat',
      isPassed: prop.status !== 'PENDING' && prop.status !== 'REJECTED',
      timestamp: prop.status !== 'PENDING' ? prop.createdAt : 'Awaiting Vote Approval',
      verdictMarkdown: prop.status === 'PENDING' 
        ? 'Awaiting legislative seat scheduling on Council board.'
        : 'Approved by Revenue Intelligence Delegate with recommendation stance.'
    },
    {
      step: '4. Doctrine Alignment check',
      guardianEntity: 'Strategic Doctrine Engine (26B)',
      isPassed: !['PENDING', 'COUNCIL_REVIEW', 'REJECTED'].includes(prop.status),
      timestamp: !['PENDING', 'COUNCIL_REVIEW', 'REJECTED'].includes(prop.status) ? prop.updatedAt : 'Awaiting check',
      verdictMarkdown: !['PENDING', 'COUNCIL_REVIEW', 'REJECTED'].includes(prop.status)
        ? 'Verified that shift complies with primary content ROI expansion targets.'
        : 'Awaiting upstream council legislative clearance.'
    },
    {
      step: '5. Policy Compliance scan',
      guardianEntity: 'Governance Policy Guard (26C)',
      isPassed: !['PENDING', 'COUNCIL_REVIEW', 'DOCTRINE_VALIDATED', 'REJECTED'].includes(prop.status),
      timestamp: !['PENDING', 'COUNCIL_REVIEW', 'DOCTRINE_VALIDATED', 'REJECTED'].includes(prop.status) ? prop.updatedAt : 'Awaiting check',
      verdictMarkdown: !['PENDING', 'COUNCIL_REVIEW', 'DOCTRINE_VALIDATED', 'REJECTED'].includes(prop.status)
        ? 'Verified that overall target weight fits standard advertiser safety caps.'
        : 'Prerequisite doctrine clearance outstanding.'
    },
    {
      step: '6. Portfolio Admission',
      guardianEntity: 'Strategic Portfolio Governance (26D)',
      isPassed: ['PORTFOLIO_ADMITTED', 'EXECUTED'].includes(prop.status),
      timestamp: ['PORTFOLIO_ADMITTED', 'EXECUTED'].includes(prop.status) ? prop.updatedAt : 'Awaiting admission',
      verdictMarkdown: ['PORTFOLIO_ADMITTED', 'EXECUTED'].includes(prop.status)
        ? 'Admitted into portfolio recommendation outputs under allocation-engine.'
        : 'Awaiting policy validation.'
    },
    {
      step: '7. Closed-Loop Execution',
      guardianEntity: 'Institutional Execution Engine',
      isPassed: prop.status === 'EXECUTED',
      timestamp: prop.status === 'EXECUTED' ? prop.updatedAt : 'Awaiting execution confirmation',
      verdictMarkdown: prop.status === 'EXECUTED'
        ? 'Allocations applied. Logged in Memory lessons database and recorded in experimental pipelines.'
        : 'Scheduled for execution upon upcoming operational ticker cycle.'
    }
  ];

  const isFullyAuthorized = prop.status === 'EXECUTED';

  return {
    proposalId: id,
    traces,
    isFullyAuthorized
  };
}

export function executeAuthorityProposalSync(id: string): boolean {
  return capitalAuthorityDB.updateProposalStatus(id, 'EXECUTED');
}
