import { CouncilAgendaItem } from './optimization-council-engine.js';
import { COUNCIL_DELEGATES, CouncilSeatVote, VotingStance } from './optimization-council-seat.js';

export type QuorumType = 'SIMPLE_MAJORITY' | 'QUALIFIED_MAJORITY' | 'SUPERMAJORITY';

export interface VotingTally {
  approveCount: number;
  rejectCount: number;
  abstainCount: number;
  escalateCount: number;
  totalVotes: number;
  quorumSatisfied: boolean;
  passRatioPct: number;
  outcome: 'PASSED' | 'REJECTED' | 'ESCALATED' | 'NO_QUORUM';
  quorumTypeEnforced: QuorumType;
}

export interface ProposalVoteResult {
  agendaItemId: string;
  proposalId: string;
  votes: CouncilSeatVote[];
  tally: VotingTally;
  narrativeSummary: string;
}

export function compileProposalVoting(item: CouncilAgendaItem): ProposalVoteResult {
  // Collect votes from all active council seats
  const votes = COUNCIL_DELEGATES.map(delegate => delegate.evaluate(item));

  let approveCount = 0;
  let rejectCount = 0;
  let abstainCount = 0;
  let escalateCount = 0;

  votes.forEach(vt => {
    if (vt.stance === 'APPROVE') approveCount++;
    else if (vt.stance === 'REJECT') rejectCount++;
    else if (vt.stance === 'ABSTAIN') abstainCount++;
    else if (vt.stance === 'ESCALATE') escalateCount++;
  });

  const totalVotes = votes.length;
  // Quorum constraint: We need at least 3 delegates present or casting votes (all 4 are online here!)
  const quorumSatisfied = totalVotes >= 3;

  // Determine Quorum Enforced type based on proposal characteristics
  let quorumTypeEnforced: QuorumType = 'SIMPLE_MAJORITY';
  if (item.requiresSupermajority) {
    quorumTypeEnforced = 'SUPERMAJORITY';
  } else if (item.candidate.expectedImpact.impactTier === 'MEDIUM') {
    quorumTypeEnforced = 'QUALIFIED_MAJORITY';
  }

  // Calculate pass ratio out of Approve/Reject (simple majority) or total active seats (super)
  let passRatioPct = 0;
  if (quorumTypeEnforced === 'SUPERMAJORITY') {
    passRatioPct = Math.round((approveCount / totalVotes) * 100);
  } else if (quorumTypeEnforced === 'QUALIFIED_MAJORITY') {
    passRatioPct = Math.round((approveCount / totalVotes) * 100);
  } else {
    // Simple Majority is Approve vs Reject
    const activeDecisionVotes = approveCount + rejectCount;
    passRatioPct = activeDecisionVotes > 0 ? Math.round((approveCount / activeDecisionVotes) * 100) : 0;
  }

  let outcome: 'PASSED' | 'REJECTED' | 'ESCALATED' | 'NO_QUORUM' = 'REJECTED';

  if (!quorumSatisfied) {
    outcome = 'NO_QUORUM';
  } else if (escalateCount > 0) {
    outcome = 'ESCALATED'; // Escalate immediately routes back to higher governance review
  } else {
    if (quorumTypeEnforced === 'SUPERMAJORITY') {
      outcome = passRatioPct >= 75 ? 'PASSED' : 'REJECTED';
    } else if (quorumTypeEnforced === 'QUALIFIED_MAJORITY') {
      outcome = passRatioPct >= 60 ? 'PASSED' : 'REJECTED';
    } else {
      outcome = approveCount > rejectCount ? 'PASSED' : 'REJECTED';
    }
  }

  // Generate an elegant reasoning narrative
  let narrativeSummary = '';
  if (outcome === 'PASSED') {
    narrativeSummary = `Proposal passed with ${approveCount} approvals out of ${totalVotes} seats, meeting the ${quorumTypeEnforced} threshold of ${passRatioPct}%.`;
  } else if (outcome === 'ESCALATED') {
    narrativeSummary = `Proposal ESCALATED due to manual override flagged by delegate. Required high level clearance bounds.`;
  } else {
    narrativeSummary = `Proposal was REJECTED as it failed to capture the needed ${quorumTypeEnforced} ratio (${passRatioPct}% attained).`;
  }

  return {
    agendaItemId: item.id,
    proposalId: item.candidate.candidateId,
    votes,
    tally: {
      approveCount,
      rejectCount,
      abstainCount,
      escalateCount,
      totalVotes,
      quorumSatisfied,
      passRatioPct,
      outcome,
      quorumTypeEnforced
    },
    narrativeSummary
  };
}
