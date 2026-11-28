import { auditMonetizationConflicts } from './monetization-conflict-audit.js';

export interface TrustVsRevenueResult {
  trustPreservationScore: number; // 0 - 100
  ratioIndex: number; // optimal should be near 1.0; low value signals severe revenue extraction at the cost of trust.
  projectedTrustImpact: 'Positive' | 'Neutral' | 'Degrading' | 'Critical';
  score: number;
  details: string[];
}

export function auditTrustVsRevenue(): TrustVsRevenueResult {
  const conflictReport = auditMonetizationConflicts();
  const details: string[] = [];

  // Base trust starts at 100% capacity
  let trustPreservationScore = 100;
  let totalProjectedImpact = 0;

  conflictReport.conflicts.forEach(c => {
    // Accumulate negative trust impacts of non-blocked channels
    if (c.status !== 'Blocked') {
      totalProjectedImpact += c.projectedTrustDropPercent;
    }
  });

  trustPreservationScore = Math.max(0, 100 - totalProjectedImpact);

  // Define impact bands
  let projectedTrustImpact: 'Positive' | 'Neutral' | 'Degrading' | 'Critical' = 'Neutral';
  if (totalProjectedImpact >= 35) {
    projectedTrustImpact = 'Critical';
    details.push(`Trust Hazard Warning: Aggregate projected negative trust impact is severe (-${totalProjectedImpact}%). Immediate monetization limit adjustments required.`);
  } else if (totalProjectedImpact >= 15) {
    projectedTrustImpact = 'Degrading';
    details.push(`Trust Erosion Risk: Aggregate trust decay is active (-${totalProjectedImpact}%). Moderation filters applied.`);
  } else {
    projectedTrustImpact = 'Positive';
    details.push("Overall audience trust parameters remain highly safeguarded within optimal baseline boundaries.");
  }

  // Calculate ratio index (Preserved Trust vs Extractable Revenue representation)
  const ratioIndex = parseFloat((trustPreservationScore / 100).toFixed(2));

  return {
    trustPreservationScore,
    ratioIndex,
    projectedTrustImpact,
    score: trustPreservationScore,
    details
  };
}
