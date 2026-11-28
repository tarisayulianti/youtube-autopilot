import { compileGovernanceStreamReport } from '../governance-stream/governance-stream.js';
import { executeSemanticFolding } from './semantic-folding-engine.js';

export interface DistilledInsight {
  insightId: string;
  headline: string;
  detail: string;
  severity: 'OPTIMAL' | 'DEVIANT' | 'SEVERE';
  impactFactor: number; // 0 to 10
  actionTriggered: string;
}

/**
 * Distills raw telemetry queues down to concentrated insights, emphasizing structural patterns and safety boundaries.
 */
export function distillInsights(): DistilledInsight[] {
  const report = compileGovernanceStreamReport();
  const folded = executeSemanticFolding();
  const insights: DistilledInsight[] = [];

  // Check stability from executive summary
  const stability = report.executiveSummary.systemStabilityPct;
  if (stability < 85) {
    insights.push({
      insightId: 'DIST-INSIGHT-01',
      headline: 'Extreme Volatility Spikes Observed',
      detail: `The system stability index has dipped to ${stability}%. Multiple M.12 Ledger commit sequence alerts remain active.`,
      severity: 'SEVERE',
      impactFactor: 8.8,
      actionTriggered: 'ADVISORY: Prevent state progression. Re-execute the Sandbox simulation.'
    });
  } else if (stability < 92) {
    insights.push({
      insightId: 'DIST-INSIGHT-01',
      headline: 'Consensus Coherence Under Benchmark',
      detail: `The system stability index is currently ${stability}%. Drift check flags subtle divergence in strategic council agreements.`,
      severity: 'DEVIANT',
      impactFactor: 5.4,
      actionTriggered: 'ADVISORY: Engage tactical buffer limits on recommendations.'
    });
  } else {
    insights.push({
      insightId: 'DIST-INSIGHT-01',
      headline: 'High Compliance Structural Convergence',
      detail: `All telemetry bounds are running exceptionally clear. Continuous stability registered at ${stability}%.`,
      severity: 'OPTIMAL',
      impactFactor: 2.1,
      actionTriggered: 'NONE'
    });
  }

  // Generate insights based on folded patterns
  folded.forEach((fold, idx) => {
    if (fold.patternType === 'CONCORD_DRIFT' && fold.criticalityScore > 70) {
      insights.push({
        insightId: `DIST-INSIGHT-FOLD-${idx}`,
        headline: 'Systemic Drift Pattern Identified',
        detail: `Aggregated ${fold.foldedCount} redundant signals into one persistent drift category with critical rating ${fold.criticalityScore}%.`,
        severity: 'DEVIANT',
        impactFactor: 6.2,
        actionTriggered: 'ADVISORY: Suggest immediate council reset or mediator intervention.'
      });
    } else if (fold.patternType === 'DECISION_QUORUM') {
      insights.push({
        insightId: `DIST-INSIGHT-FOLD-${idx}`,
        headline: 'Consolidated Decision Lineage Verified',
        detail: 'Unified Phase M.10-M.12 historical decision structures under Level 5 compliance matrices.',
        severity: 'OPTIMAL',
        impactFactor: 1.5,
        actionTriggered: 'NONE'
      });
    }
  });

  // Keep a maximum of 10 to 50 distilled insights to enforce strict memory conservation
  return insights.slice(0, 10);
}
