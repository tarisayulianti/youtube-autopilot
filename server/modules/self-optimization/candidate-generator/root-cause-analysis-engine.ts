export interface RootCauseTree {
  symptom: string;
  directCause: string;
  rootCausalFactor: string;
  relevanceScore: number; // 0 to 1
}

export function analyzeRootCause(moduleName: string, driftType: string): RootCauseTree {
  switch (moduleName) {
    case 'Revenue Engine':
      return {
        symptom: 'RPM declined continuously (-14%) for over 90 days.',
        directCause: 'Programmatic ad-server saturation coupled with static ad-placement priority slots.',
        rootCausalFactor: 'Lack of programmatic split-testing speed and restrictive cohort sampling configurations.',
        relevanceScore: 0.96
      };
    case 'Portfolio Governance':
      return {
        symptom: 'Portfolio diversification allocations lagged behind dynamic YouTube momentum.',
        directCause: 'Diversification safety rebalancing weights are hard-coded to flat parameters.',
        rootCausalFactor: 'Static Strategic Doctrine buffers do not recalculate relative value limits in high volatility regimes.',
        relevanceScore: 0.91
      };
    case 'Experiment Engine':
      return {
        symptom: 'Sponsorship direct bid split-tests failed baseline significance repeated times.',
        directCause: 'Locked cohort target alphas require excessive sample convergence intervals.',
        rootCausalFactor: 'Symmetric high confidence bounds delay transition times unnecessarily from 72h down to 48h.',
        relevanceScore: 0.88
      };
    case 'Memory Engine':
      return {
        symptom: 'Dual dynamic lesson parameters on partner RPM decay contradict previous lessons.',
        directCause: 'Metadata formats aren\'t rigidly uniform for vectorized similarity scans.',
        rootCausalFactor: 'Embedding schemas permit unstructured duplicates within semantic search ranges.',
        relevanceScore: 0.84
      };
    default:
      return {
        symptom: `Identified deviation inside Module ${moduleName}.`,
        directCause: `Minor operational variance matching type: ${driftType}.`,
        rootCausalFactor: 'Standard environmental volatility needing passive observation adjustments.',
        relevanceScore: 0.75
      };
  }
}
