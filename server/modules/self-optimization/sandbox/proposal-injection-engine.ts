import { SandboxClonedState } from './sandbox-state-cloner.js';
import { OptimizationCandidate } from '../candidate-generator/optimization-candidate-generator.js';

export interface InjectedProposalRecord {
  proposalId: string;
  sourceModule: string;
  injectedTimestamp: string;
  success: boolean;
  notes: string;
}

/**
 * Safely injects an Optimization Candidate from Module 30C into a cloned state.
 * Mutates ONLY the cloned state. Extremely isolated.
 */
export function injectProposalIntoSandbox(
  clonedState: SandboxClonedState,
  proposal: OptimizationCandidate
): InjectedProposalRecord {
  let notes = '';
  let success = false;

  switch (proposal.candidateId) {
    case 'PC-RF-442': {
      // Revenue Engine Optimization
      clonedState.revenue.experimentRunsPerWeek = 5;
      clonedState.revenue.dynamicSplitThresholdMinPct = 30;
      clonedState.revenue.dynamicSplitThresholdMaxPct = 60;
      notes = 'Injected Revenue Strategy target parameters: frequency raised to 5 runs/wk, split levels expanded to 30%-60%.';
      success = true;
      break;
    }

    case 'PC-PF-443': {
      // Portfolio Governance Optimization
      clonedState.portfolio.reallocationIntervalDays = 2;
      clonedState.portfolio.tailRiskMitigationActive = true;
      notes = 'Injected Portfolio Strategy params: reduced reallocation intervals to 2 days, enabled active tail-risk mitigation.';
      success = true;
      break;
    }

    case 'PC-EX-444': {
      // Experiment Engine Optimization
      clonedState.experiment.transitionDecayIntervalHours = 48;
      notes = 'Injected Experiment Strategy decay properties: transition delay set to 48 hours for expedited learning.';
      success = true;
      break;
    }

    case 'PC-ME-445': {
      // Memory Engine Optimization
      clonedState.memory.similarityFormattingEnforced = true;
      notes = 'Injected Vector Memory constraint properties: similarity formatting actively enforced.';
      success = true;
      break;
    }

    default: {
      notes = `Unknown proposal ID (${proposal.candidateId}). Generic baseline mapping applied with no direct parameter adjustments.`;
      success = true;
      break;
    }
  }

  return {
    proposalId: proposal.candidateId,
    sourceModule: proposal.sourceModule,
    injectedTimestamp: new Date().toISOString(),
    success,
    notes
  };
}
