import { KPIDefinition, getKPIRegistry } from './executive-kpi-registry-engine.js';
import { calculateExecutiveKPISummaries } from './kpi-aggregation-engine.js';

export interface WatchdogAuditIssue {
  issueId: string;
  category: 'MISSING_KPI' | 'CONFLICTING_KPI' | 'STALE_METRIC' | 'BROKEN_DEPENDENCY' | 'CERTIFICATION_INCONSISTENCY';
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  description: string;
  impactAnalysis: string;
  remedyAction: string;
}

export interface ExecutiveWatchdogReport {
  integrityScore: number; // 0 - 100
  auditPassed: boolean;
  issues: WatchdogAuditIssue[];
  checksExecuted: string[];
}

export function executeExecutiveWatchdogAudit(): ExecutiveWatchdogReport {
  const kpis = getKPIRegistry();
  const summaries = calculateExecutiveKPISummaries();
  const issues: WatchdogAuditIssue[] = [];

  const checksExecuted = [
    'MISSING_KPI_DETECTOR',
    'CONFLICTING_TARGET_RESOLVER',
    'STALE_FEED_MONITOR',
    'CROSS_DEPENDENCY_VALIDATOR',
    'CERTIFICATION_INTEGRITY_SENTINEL'
  ];

  // 1. Missing KPI Check
  // Let's verify that key modules like M.1 Drift Scanner are covered.
  const hasM1ScannerKPI = kpis.some(k => k.originModule.includes('M.1'));
  if (!hasM1ScannerKPI) {
    issues.push({
      issueId: 'AUD-MIS-01',
      category: 'MISSING_KPI',
      severity: 'WARNING',
      title: 'Missing M.1 Drift Scanner Metrics',
      description: 'The executive registry has no explicit metric monitoring automated concept drift index outputs from Module M.1.',
      impactAnalysis: 'Unmonitored feature drift can bypass the advisory safety layers, reducing predictive simulation trust.',
      remedyAction: 'Provision and bind "KPI-DRF-01 (Feature Drift Index)" from Module M.1 to the global registry.'
    });
  }

  // 2. Conflicting KPI Check
  // Subscription Lift (KPI-REV-01) and Delivery Latency (KPI-LAT-01) - higher subscription lift model computation could conflict with strict latency budgets.
  const revKPI = kpis.find(k => k.kpiId === 'KPI-REV-01');
  const latKPI = kpis.find(k => k.kpiId === 'KPI-LAT-01');
  if (revKPI && latKPI && revKPI.currentValue > 12 && latKPI.currentValue > latKPI.targetValue) {
    issues.push({
      issueId: 'AUD-CON-01',
      category: 'CONFLICTING_KPI',
      severity: 'INFO',
      title: 'Resource Allocation Objective Tension',
      description: 'Active subscription elasticity models (KPI-REV-01) are operating at maximum load, which matches a minor latency bleed of 165ms (KPI-LAT-01) vs 150ms max targets.',
      impactAnalysis: 'Excessive model computation at edge servers compromises microservice response times.',
      remedyAction: 'Calibrate multi-objective optimization weights to re-balance execution cost budgets.'
    });
  }

  // 3. Stale Metric Check
  // If lastUpdated timestamp exceeds staleThresholdDays
  const now = new Date();
  kpis.forEach(kpi => {
    const lastUpdateDate = new Date(kpi.lastUpdated);
    const diffMs = now.getTime() - lastUpdateDate.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (diffDays > kpi.staleThresholdDays) {
      issues.push({
        issueId: `AUD-STL-${kpi.kpiId}`,
        category: 'STALE_METRIC',
        severity: 'WARNING',
        title: `Stale Data Feed: ${kpi.name}`,
        description: `The data feed for "${kpi.name}" was last updated ${diffDays.toFixed(1)} days ago, exceeding the threshold of ${kpi.staleThresholdDays} days.`,
        impactAnalysis: 'Using outdated evaluation criteria can lead to distorted or misleading predictive model decisions.',
        remedyAction: `Trigger an automated synchronization pulse for metric ${kpi.kpiId} or request supervisor sync.`
      });
    }
  });

  // 4. Broken Dependency Check
  // Check if pipeline velocity is extremely low while revenue goals are unachieved
  const velocityKPI = kpis.find(k => k.kpiId === 'KPI-PRF-01');
  if (velocityKPI && velocityKPI.currentValue < 1.3 && summaries.overallPerformance < 95) {
    issues.push({
      issueId: 'AUD-DEP-01',
      category: 'BROKEN_DEPENDENCY',
      severity: 'WARNING',
      title: 'Stalled Initiative Lifecycle Progression',
      description: 'Under-review and proposed pipeline initiatives are progressing slowly, gating downstream performance optimization benefits.',
      impactAnalysis: 'Delayed subscription boundaries adjustments reduce maximum ROI yields.',
      remedyAction: 'Review blocked status gates in M.28 Kanban dashboard and apply supervisory manual sign-offs.'
    });
  }

  // 5. Certification Inconsistency Check
  // If governance score falls below 95% but global executive score remains marked "Optimal"
  if (summaries.governanceScore < 95 && summaries.overallPerformance >= 90) {
    issues.push({
      issueId: 'AUD-CRT-01',
      category: 'CERTIFICATION_INCONSISTENCY',
      severity: 'CRITICAL',
      title: 'Non-Compliant Advanced Executive Alignment',
      description: 'Global system performance is marked optimal (91%), but human audit verification integrity (KPI-GOV-01) has dipped below compliant levels (94.5%).',
      impactAnalysis: 'Deploying uncertified optimization boundaries breaks corporate sandbox governance mandates.',
      remedyAction: 'Immediately issue missing verification signatures or lock advanced-stage deployments.'
    });
  }

  // Compute integrity score
  let integrityScore = 100;
  issues.forEach(issue => {
    if (issue.severity === 'CRITICAL') integrityScore -= 15;
    else if (issue.severity === 'WARNING') integrityScore -= 8;
    else integrityScore -= 3;
  });

  integrityScore = Math.max(0, integrityScore);

  return {
    integrityScore,
    auditPassed: issues.length === 0,
    issues,
    checksExecuted
  };
}
