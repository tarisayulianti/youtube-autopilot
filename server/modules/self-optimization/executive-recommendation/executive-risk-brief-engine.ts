import { aggregateOptimizationCandidates } from '../strategy-orchestrator/candidate-aggregation-engine.js';

export interface RiskBrief {
  candidateId: string;
  benefits: string[];
  risks: string[];
  vulnerabilityFactor: number; // 0-100 rating
  safeguardRequirements: string[];
}

/**
 * Creates qualitative and quantitative risk brief cards for all target candidates.
 */
export function generateRiskBriefs(): RiskBrief[] {
  const aggregated = aggregateOptimizationCandidates();

  return aggregated.map(agg => {
    const candidateId = agg.candidate.candidateId;
    const benefits: string[] = [];
    const risks: string[] = [];
    const safeguardRequirements: string[] = [];
    let vulnerabilityFactor = 30;

    // Build discrete profiles
    if (candidateId === 'PC-RF-442') {
      benefits.push('Generates dynamic micro-revenue uplift of up to +13.5%.', 'Shortens experiment loop cycles safely.');
      risks.push('Induces minor frequency jitter in baseline cohort tracking.', 'Potential user-facing latency increments.');
      safeguardRequirements.push('Enforce standard Category V latency check (cap at <=20ms).');
      vulnerabilityFactor = 35;
    } else if (candidateId === 'PC-PF-443') {
      benefits.push('Maximizes capital allocation efficiency over 48-hour periods.', 'Smooths validation latency buffers.');
      risks.push('Risk of dynamic portfolio drift under rapid market volume shifts.', 'High-frequency feedback loop triggers.');
      safeguardRequirements.push('Integrate automated 15% volatility rollbacks as certified in Category AB.');
      vulnerabilityFactor = 68;
    } else if (candidateId === 'PC-EX-444') {
      benefits.push('Fixes statistical variance decay across long cohorts.', 'Increases general metadata reliability.');
      risks.push('Slightly lowers short-term experiment throughput speed.', 'Demands higher telemetry collection resources.');
      safeguardRequirements.push('Verify cohort size does not fall below 1,000 active sessions.');
      vulnerabilityFactor = 15;
    } else { // PC-ME-445
      benefits.push('Saves structural memory indexing overheads.', 'Eradicates historical metadata duplicates.');
      risks.push('Increases initial off-peak query processing times (temporary).');
      safeguardRequirements.push('Run memory sweeps strictly during low-traffic windows (02:00-04:00 UTC).');
      vulnerabilityFactor = 8;
    }

    return {
      candidateId,
      benefits,
      risks,
      vulnerabilityFactor,
      safeguardRequirements
    };
  });
}
