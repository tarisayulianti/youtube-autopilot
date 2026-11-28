import { aggregateOptimizationCandidates } from '../strategy-orchestrator/candidate-aggregation-engine.js';
import { compileCouncilSimulationReport } from '../council-simulator/council-simulator.js';
import { compileExecutiveRecommendationReport } from '../executive-recommendation/executive-recommendation-engine.js';
import { compileApprovalGateReport } from '../approval-gate/executive-approval-gate.js';

export interface GovernanceEvent {
  id: string;
  timestamp: string;
  sourceModule: 'M3_CANDIDATE' | 'M8_SANDBOX' | 'M9_ORCHESTRATOR' | 'M10_COUNCIL' | 'M11_RECOMMENDATION' | 'M12_APPROVAL';
  eventType: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  payload: any;
}

/**
 * Subscribes to M.3 through M.12 and maps static state outputs into a continuous, real-time-like Event Stream.
 */
export function ingestGovernanceSignals(): GovernanceEvent[] {
  const events: GovernanceEvent[] = [];
  const now = new Date();

  try {
    // 1. Ingest M.3 / M.9 Candidate Aggregation Signals
    const aggregated = aggregateOptimizationCandidates();
    aggregated.forEach((agg, idx) => {
      const offsetMs = idx * 2500;
      events.push({
        id: `EV-M3-${agg.candidate.candidateId}-${idx}`,
        timestamp: new Date(now.getTime() - offsetMs).toISOString(),
        sourceModule: 'M3_CANDIDATE',
        eventType: 'CANDIDATE_REGISTRATION',
        severity: 'INFO',
        payload: {
          candidateId: agg.candidate.candidateId,
          simulatedRoiPct: agg.sandboxTelemetry.simulatedCompoundingGainPct,
          baselineStability: agg.sandboxTelemetry.finalStabilityScore
        }
      });
    });

    // 2. Ingest M.10 Digital Council Simulations
    const councilReport = compileCouncilSimulationReport();
    councilReport.projections.forEach((proj: any, idx: number) => {
      const offsetMs = idx * 4000 + 1000;
      events.push({
        id: `EV-M10-PROJ-${proj.packageId}`,
        timestamp: new Date(now.getTime() - offsetMs).toISOString(),
        sourceModule: 'M10_COUNCIL',
        eventType: 'COUNCIL_DEBATE_SCENARIO',
        severity: proj.robustnessScore < 80 ? 'WARNING' : 'INFO',
        payload: {
          packageId: proj.packageId,
          expectedRoiPct: proj.expectedCase.projectedRoiPct,
          worstCaseHazardRiskPct: proj.worstCase.hazardRiskPct,
          robustnessScore: proj.robustnessScore,
          verdict: proj.robustnessScore >= 80 ? 'VIABLE' : 'RISKY'
        }
      });
    });

    // 3. Ingest M.11 Executive Recommendation Outputs
    const recommendationReport = compileExecutiveRecommendationReport();
    recommendationReport.rankings.forEach((rank: any, idx: number) => {
      const verdict = recommendationReport.verdicts.find((v: any) => v.candidateId === rank.candidateId);
      const offsetMs = idx * 6000 + 2000;
      events.push({
        id: `EV-M11-REC-${rank.candidateId}`,
        timestamp: new Date(now.getTime() - offsetMs).toISOString(),
        sourceModule: 'M11_RECOMMENDATION',
        eventType: 'SYNTHESIS_RECOMMENDATION',
        severity: verdict?.verdict === 'REJECT' ? 'CRITICAL' : verdict?.verdict === 'NEEDS_REVIEW' ? 'WARNING' : 'INFO',
        payload: {
          candidateId: rank.candidateId,
          rank: rank.rank,
          weightedScore: rank.weightedScore,
          verdict: verdict?.verdict || 'NEEDS_REVIEW'
        }
      });
    });

    // 4. Ingest M.12 Approval Gate Authorization Entries
    const gateReport = compileApprovalGateReport();
    gateReport.ledger.forEach((entry: any, idx: number) => {
      const offsetMs = idx * 8000 + 3000;
      events.push({
        id: `EV-M12-APPR-${entry.candidateId}`,
        timestamp: new Date(now.getTime() - offsetMs).toISOString(),
        sourceModule: 'M12_APPROVAL',
        eventType: 'AUTHORIZATION_LEDGER_COMMIT',
        severity: entry.authorizationState === 'REJECTED' ? 'CRITICAL' : entry.authorizationState === 'CONDITIONALLY_APPROVED' ? 'WARNING' : 'INFO',
        payload: {
          candidateId: entry.candidateId,
          authorizationState: entry.authorizationState,
          signatureHash: entry.cryptographicSignature
        }
      });
    });

  } catch (error) {
    console.warn('Governance Signal Ingestion Warning:', error);
  }

  // Sort events chronologically to simulate a live event log feed
  return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}
