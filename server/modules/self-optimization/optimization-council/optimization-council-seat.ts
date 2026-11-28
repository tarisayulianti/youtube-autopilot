import { CouncilAgendaItem } from './optimization-council-engine.js';

export type VotingStance = 'APPROVE' | 'REJECT' | 'ABSTAIN' | 'ESCALATE';

export interface CouncilSeatVote {
  seatId: string;
  seatName: string;
  stance: VotingStance;
  confidenceRating: number; // 0-100
  reasoning: string;
}

export interface CouncilDelegateSeat {
  seatId: string;
  seatName: string;
  focusArea: string;
  evaluate(item: CouncilAgendaItem): CouncilSeatVote;
}

export const COUNCIL_DELEGATES: CouncilDelegateSeat[] = [
  {
    seatId: 'SEAT-CEO-ADV',
    seatName: 'A.I. Strategic CEO Advisor',
    focusArea: 'Doctrine alignment, systemic synergy, executive focus',
    evaluate(item: CouncilAgendaItem): CouncilSeatVote {
      const isExtremeRisk = item.candidate.riskRating.scoreValue >= 75;
      const isCriticalImpact = item.candidate.expectedImpact.impactTier === 'CRITICAL';
      
      let stance: VotingStance = 'APPROVE';
      let reasoning = `Proposal alignment matches structural CEO objectives. Priority score of ${item.candidate.ranking.overallPriorityScore} indicates solid systemic return.`;

      if (isExtremeRisk) {
        stance = 'ESCALATE';
        reasoning = `Flagged extreme risk score (${item.candidate.riskRating.scoreValue}). Demands higher constitutional clearance before voting authorization.`;
      } else if (isCriticalImpact) {
        stance = 'APPROVE';
        reasoning = `High impact proposal (${item.candidate.expectedImpact.impactTier}) offers strong performance ratios matching strategic priorities.`;
      }

      return {
        seatId: this.seatId,
        seatName: this.seatName,
        stance,
        confidenceRating: Math.round(item.candidate.confidenceScore * 0.95),
        reasoning
      };
    }
  },
  {
    seatId: 'SEAT-REV-DIR',
    seatName: 'Sponsorship & Direct Yield Director',
    focusArea: 'RPM, programmatic revenue, placement optimization',
    evaluate(item: CouncilAgendaItem): CouncilSeatVote {
      const isRevenueModule = item.candidate.sourceModule === 'Revenue Engine';
      
      let stance: VotingStance = 'APPROVE';
      let reasoning = 'Neutral feedback on non-revenue adjustments, giving support to keep system fluid.';

      if (isRevenueModule) {
        stance = 'APPROVE';
        reasoning = `Enthusiastically approves ${item.id}. Optimizing revenue parameters directly improves programmatic direct baseline yields.`;
      } else if (item.candidate.sourceModule === 'Experiment Engine') {
        stance = 'ABSTAIN';
        reasoning = 'No direct visual yield effect. Abstaining to allow safety and database modules to govern parameter convergence.';
      }

      return {
        seatId: this.seatId,
        seatName: this.seatName,
        stance,
        confidenceRating: isRevenueModule ? 98 : 75,
        reasoning
      };
    }
  },
  {
    seatId: 'SEAT-DB-ARCH',
    seatName: 'Core Database & Memory Architect',
    focusArea: 'Storage consistency, memory synchronization correctness',
    evaluate(item: CouncilAgendaItem): CouncilSeatVote {
      const isMemoryModule = item.candidate.sourceModule === 'Memory Engine';
      
      let stance: VotingStance = 'APPROVE';
      let reasoning = 'Data schema looks compliant with existing SQLite/Drizzle indexing constraints.';

      if (isMemoryModule) {
        if (item.candidate.candidateId === 'PC-ME-445') {
          stance = 'APPROVE';
          reasoning = 'Urgent similarity formatting normalization eliminates contradictory duplication trails inside vector indices. Extremely high value.';
        } else {
          stance = 'APPROVE';
          reasoning = 'Structured memory persistence ensures consistent knowledge lineage.';
        }
      }

      return {
        seatId: this.seatId,
        seatName: this.seatName,
        stance,
        confidenceRating: isMemoryModule ? 96 : 80,
        reasoning
      };
    }
  },
  {
    seatId: 'SEAT-COMP-OFF',
    seatName: 'Chief Constitutional Compliance Officer',
    focusArea: 'Strict Read-Only enforcement, doctrine integrity',
    evaluate(item: CouncilAgendaItem): CouncilSeatVote {
      // CC Officer rejects any proposal that violates standard governance safety
      const hasConflicts = item.preCouncilGovernanceStatus === 'FAILED_AUDIT';
      
      let stance: VotingStance = 'APPROVE';
      let reasoning = 'The proposal conforms fully to the read-only constitutional safeguards. Zero write operations are authorized.';

      if (hasConflicts) {
        stance = 'REJECT';
        reasoning = `Governance audit fails the baseline compliance check (Status: ${item.preCouncilGovernanceStatus}). Cannot approve under constitutional safety terms.`;
      }

      return {
        seatId: this.seatId,
        seatName: this.seatName,
        stance,
        confidenceRating: 99,
        reasoning
      };
    }
  }
];
