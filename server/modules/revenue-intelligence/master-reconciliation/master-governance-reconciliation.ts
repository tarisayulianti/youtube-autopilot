import { performGovernanceConflictAudit, ConflictRecord } from './governance-conflict-audit.js';
import { performAuthorityHierarchyAudit, AuthorityHierarchyReport } from './authority-hierarchy-audit.js';
import { performWatchdogTopologyAudit, WatchdogTopologyReport } from './watchdog-topology-audit.js';
import { performFeedbackLoopStabilityAudit, StabilityAuditReport } from './feedback-loop-stability-audit.js';
import { performCertificationReconciliation, CertificationReconciliationReport } from './certification-reconciliation-audit.js';

export interface EcosystemAuditResult {
  timestamp: string;
  verdict: 'MODULE 29 CERTIFIED COMPLETE' | 'MODULE 29 CERTIFICATION FAILED';
  conflicts: ConflictRecord[];
  hierarchy: AuthorityHierarchyReport;
  topology: WatchdogTopologyReport;
  stability: StabilityAuditReport;
  certification: CertificationReconciliationReport;
  overallScore: number;
  level5Verdict: 'LEVEL_5_COMPLIANT' | 'LEVEL_5_DIVERGENT';
}

export function performMasterGovernanceReconciliation(): EcosystemAuditResult {
  const conflicts = performGovernanceConflictAudit();
  const hierarchy = performAuthorityHierarchyAudit();
  const topology = performWatchdogTopologyAudit();
  const stability = performFeedbackLoopStabilityAudit();
  const certification = performCertificationReconciliation();

  // Determine master decision
  const hasCriticalConflict = conflicts.some(c => c.severity === 'HIGH' || c.severity === 'CRITICAL');
  const isHierarchyConsistent = hierarchy.isHierarchyConsistent;
  const isWatchdogConflicting = topology.conflictsIdentified;
  const isLoopUnstable = stability.overallSystemStability === 'COMPROMISED';
  const isCertBypassed = !certification.isHierarchyProtected;

  const passesAllChecks = !hasCriticalConflict && isHierarchyConsistent && !isWatchdogConflicting && !isLoopUnstable && !isCertBypassed;
  const verdict = passesAllChecks ? 'MODULE 29 CERTIFIED COMPLETE' : 'MODULE 29 CERTIFICATION FAILED';

  // Calculate composite score
  const conflictScore = 100 - (conflicts.filter(c => c.severity !== 'NOT_DETECTED').length * 5);
  const hierarchyScore = isHierarchyConsistent ? 100 : 70;
  const topologyScore = 100 - (topology.totalDeadWatchdogs * 10);
  // HONESTY (Worker 4b): stabilityScore hanya dihitung dari gain yang
  // benar-benar terukur (number). DULU: (1 - null) * 100 diam-diam
  // bernilai 100 — gain yang belum terukur ikut menyumbang skor
  // sempurna. Sekarang: bila tidak ada satu pun gain terukur, komponen
  // stabilitas dikeluarkan dari rata-rata (bukan diasumsikan 100).
  const measuredGains = stability.measuredLoops
    .map(l => l.measuredGain)
    .filter((g): g is number => typeof g === 'number');
  const stabilityScore = measuredGains.length > 0
    ? measuredGains.reduce((acc, g) => acc + (1 - g) * 100, 0) / measuredGains.length
    : null;
  const certificationScore = certification.categoryStatuses.reduce((acc, cat) => acc + cat.measuredScore, 0) / certification.categoryStatuses.length;

  const scoreParts = [conflictScore, hierarchyScore, topologyScore, certificationScore];
  if (stabilityScore != null) scoreParts.push(stabilityScore);
  const overallScore = Math.round(scoreParts.reduce((acc, s) => acc + s, 0) / scoreParts.length);

  return {
    timestamp: new Date().toISOString(),
    verdict,
    conflicts,
    hierarchy,
    topology,
    stability,
    certification,
    overallScore,
    level5Verdict: (overallScore >= 90 && passesAllChecks) ? 'LEVEL_5_COMPLIANT' : 'LEVEL_5_DIVERGENT'
  };
}
