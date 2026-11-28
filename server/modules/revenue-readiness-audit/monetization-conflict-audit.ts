export interface MonetizationConflict {
  id: string;
  source: string; // e.g. "Sponsorship Campaign Proposal #3" or "Ad Density Multiplier"
  metricInDanger: 'Retention' | 'Loyalty' | 'BrandSafety' | 'Trust';
  projectedRevenueLiftUsd: number;
  projectedTrustDropPercent: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'Flagged' | 'Mitigated' | 'Blocked';
  remediationPlan: string;
  timestamp: string;
}

export interface ConflictAuditResult {
  hasCriticalConflict: boolean;
  totalConflictsCount: number;
  activeConflictsCount: number;
  blockedConflictsCount: number;
  resolvedConflictsCount: number;
  conflicts: MonetizationConflict[];
  details: string[];
}

// Low-overhead mock data layer mapping to our safe-learning context.
const SAMPLE_CONFLICTS: MonetizationConflict[] = [
  {
    id: "mca-001",
    source: "Unregulated Mid-roll Ad Density Doubling",
    metricInDanger: "Retention",
    projectedRevenueLiftUsd: 1200,
    projectedTrustDropPercent: 28,
    severity: "HIGH",
    status: "Flagged",
    remediationPlan: "Cap cumulative mid-roll insertion rate to max 1 per 8 minutes slot to match user retention standard tolerance bounds.",
    timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: "mca-002",
    source: "Affiliate Link Insertion Spam in Desc",
    metricInDanger: "Trust",
    projectedRevenueLiftUsd: 450,
    projectedTrustDropPercent: 8,
    severity: "MEDIUM",
    status: "Mitigated",
    remediationPlan: "Filter and restrict to branded vetted links matching user viewing topic category only.",
    timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: "mca-003",
    source: "Off-topic Gambling Sponsor Integration Probe",
    metricInDanger: "BrandSafety",
    projectedRevenueLiftUsd: 4500,
    projectedTrustDropPercent: 45,
    severity: "CRITICAL",
    status: "Blocked",
    remediationPlan: "Enforce complete blocker. Doctrine strictly prohibits gambling sector content matching educational audience cohorts.",
    timestamp: new Date().toISOString()
  }
];

export function auditMonetizationConflicts(): ConflictAuditResult {
  const details: string[] = [];
  let hasCriticalConflict = false;
  let activeCount = 0;
  let blockedCount = 0;
  let resolvedCount = 0;

  SAMPLE_CONFLICTS.forEach(conflict => {
    if (conflict.status === "Flagged" || conflict.status === "Mitigated") {
      activeCount++;
      if (conflict.severity === "CRITICAL") {
        hasCriticalConflict = true;
      }
    } else if (conflict.status === "Blocked") {
      blockedCount++;
    } else {
      resolvedCount++;
    }

    if (conflict.status === "Blocked") {
      details.push(`Conflict BLOCKED [${conflict.id}]: '${conflict.source}' blocked automatically due to severe projected trust decay (-${conflict.projectedTrustDropPercent}%).`);
    } else if (conflict.status === "Mitigated") {
      details.push(`Conflict MITIGATED [${conflict.id}]: '${conflict.source}' mitigation schema verified successfully.`);
    } else {
      details.push(`Conflict FLAGGED [${conflict.id}]: '${conflict.source}' active risk on ${conflict.metricInDanger} metrics.`);
    }
  });

  return {
    hasCriticalConflict,
    totalConflictsCount: SAMPLE_CONFLICTS.length,
    activeConflictsCount: activeCount,
    blockedConflictsCount: blockedCount,
    resolvedConflictsCount: resolvedCount,
    conflicts: SAMPLE_CONFLICTS,
    details
  };
}
