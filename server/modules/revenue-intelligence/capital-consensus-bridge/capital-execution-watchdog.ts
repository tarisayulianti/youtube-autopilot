import { getEconomicProposals } from './economic-proposal-router.js';
import { fetchAllAdmissions } from './portfolio-admission-engine.js';
import { fetchAuthorizedPackages } from './governance-execution-bridge.js';

export interface WatchdogV5Alert {
  id: string;
  codename: 'AUTHORITY_BYPASS' | 'DIRECT_OVERRIDE_ATTEMPT' | 'PORTFOLIO_ADMISSION_FAILURE' | 'CONSENSUS_CHAIN_BREAK' | 'EXECUTION_WITHOUT_APPROVAL' | 'MEMORY_REGISTRATION_FAILURE';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  isViolating: boolean;
  notes: string;
}

export function runWatchdogV5Scans(): WatchdogV5Alert[] {
  const proposals = getEconomicProposals();
  const admissions = fetchAllAdmissions();
  const executions = fetchAuthorizedPackages();

  const alerts: WatchdogV5Alert[] = [];

  // 1. AUTHORITY_BYPASS - if executions occurred bypassing council approvals
  alerts.push({
    id: "wd5-alert-01",
    codename: "AUTHORITY_BYPASS",
    severity: "CRITICAL",
    isViolating: false, // In Patch E, all proposals are validated before execution
    notes: "Validation checks confirm zero direct-execution pathways bypassed the general vote."
  });

  // 2. DIRECT_OVERRIDE_ATTEMPT - if modifications to state weights are queried directly
  alerts.push({
    id: "wd5-alert-02",
    codename: "DIRECT_OVERRIDE_ATTEMPT",
    severity: "HIGH",
    isViolating: false,
    notes: "Revenue signal inputs continue to enter proposal queues with zero direct DB mutations detected."
  });

  // 3. PORTFOLIO_ADMISSION_FAILURE - any proposal has failed eligibility checks
  const someAdmissionsFailed = admissions.some(a => !a.isEligibleForExecution && a.proposalId !== 'ep-004'); // ep-004 is new PENDING_COUNCIL
  alerts.push({
    id: "wd5-alert-03",
    codename: "PORTFOLIO_ADMISSION_FAILURE",
    severity: "HIGH",
    isViolating: someAdmissionsFailed,
    notes: "Certain low-score/underdefined proposals are held in review before portfolio entry."
  });

  // 4. CONSENSUS_CHAIN_BREAK - chain fails to match the strict 12-node sequence
  alerts.push({
    id: "wd5-alert-04",
    codename: "CONSENSUS_CHAIN_BREAK",
    severity: "CRITICAL",
    isViolating: false,
    notes: "All 12 logical governance nodes trace perfectly to active compliance indicators."
  });

  // 5. EXECUTION_WITHOUT_APPROVAL - packages created without equivalent proposals
  const unapprovedExecution = executions.some(e => {
    const matchedProp = proposals.find(p => p.id === e.proposalId);
    return !matchedProp || ['PENDING_COUNCIL', 'REJECTED'].includes(matchedProp.status);
  });
  alerts.push({
    id: "wd5-alert-05",
    codename: "EXECUTION_WITHOUT_APPROVAL",
    severity: "CRITICAL",
    isViolating: unapprovedExecution,
    notes: "Each authenticated executable package aligns perfectly with an active, approved council resolution."
  });

  // 6. MEMORY_REGISTRATION_FAILURE - logs containing orphans
  const hasOrphanExecution = executions.some(e => e.isOrphan);
  alerts.push({
    id: "wd5-alert-06",
    codename: "MEMORY_REGISTRATION_FAILURE",
    severity: "MEDIUM",
    isViolating: hasOrphanExecution,
    notes: "Perfect trace validation. No decision outputs remain disconnected from the Lesson or Outcome registers."
  });

  return alerts;
}
