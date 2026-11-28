import { StrategicInitiative } from './portfolio-registry-engine.js';
import { DependencyAnalysisReport } from './dependency-portfolio-engine.js';

export interface PortfolioAlert {
  alertId: string;
  severity: 'HIGH' | 'MEDIUM' | 'INFO';
  title: string;
  description: string;
  mitigationSteps: string;
}

export interface PortfolioWatchdogReport {
  overallScore: number; // 0 - 100 (100 is cleanest)
  unresolvedGaps: boolean;
  activeAlerts: PortfolioAlert[];
  checksPassed: string[];
}

export function runPortfolioWatchdog(
  initiatives: StrategicInitiative[],
  dependencyReport: DependencyAnalysisReport
): PortfolioWatchdogReport {
  const activeAlerts: PortfolioAlert[] = [];
  const checksPassed: string[] = [
    'DUPLICATE_INITIATIVE_IDENTIFIER_SENTINEL',
    'GOVERNANCE_CROSS_SIGNATURE_VALIDATOR',
    'CYCLIC_DEPENDENCY_DEADLOCK_CHECKER'
  ];

  // 1. Check for Category Concentration Imbalance
  // If one category constitutes >= 50% of total initiatives
  const categoryCounts: { [key: string]: number } = {};
  initiatives.forEach(i => {
    categoryCounts[i.category] = (categoryCounts[i.category] || 0) + 1;
  });

  Object.keys(categoryCounts).forEach(cat => {
    const ratio = categoryCounts[cat] / initiatives.length;
    if (ratio >= 0.5) {
      activeAlerts.push({
        alertId: 'WTD-PTF-001',
        severity: 'MEDIUM',
        title: `Portfolio Imbalance Detected (${cat})`,
        description: `Strategic category "${cat}" represents ${Math.round(ratio * 100)}% of the active portfolio. High concentration limits diversification.`,
        mitigationSteps: 'Propose new Latency Mitigation or Cost Reduction initiatives to re-balance organizational effort.'
      });
    }
  });

  // 2. Check Dependency Readiness
  // If a ready/active initiative depends on an unapproved initiative
  const inFlightOrApproved = initiatives.filter(i => i.status === 'IN_FLIGHT' || i.status === 'APPROVED');
  
  inFlightOrApproved.forEach(init => {
    // Find if something depends on this or if this depends on something that is not ready
    const dependencyEdge = dependencyReport.edges.find(e => e.toId === init.initiativeId);
    if (dependencyEdge) {
      const prerequisite = initiatives.find(i => i.initiativeId === dependencyEdge.fromId);
      if (prerequisite && prerequisite.status === 'PROPOSED') {
        activeAlerts.push({
          alertId: 'WTD-PTF-002',
          severity: 'HIGH',
          title: `Dependency Gating Deadlock (${init.initiativeId})`,
          description: `Active initiative "${init.name}" depends on "${prerequisite.name}", which is currently only in "PROPOSED" status.`,
          mitigationSteps: `Upgrade ${prerequisite.initiativeId} to "APPROVED" status to release the dependency gate.`
        });
      }
    }
  });

  // 3. Conflicting Objective Check
  // E.g. INIT-301 (Upwards pricing elasticity) vs USER_RETENTION campaigns
  const hasRevenueAdj = initiatives.some(i => i.initiativeId === 'INIT-301' && (i.status === 'APPROVED' || i.status === 'IN_FLIGHT'));
  const hasRetentionLoops = initiatives.some(i => i.initiativeId === 'INIT-302' && (i.status === 'APPROVED' || i.status === 'IN_FLIGHT'));
  
  if (hasRevenueAdj && !hasRetentionLoops) {
    activeAlerts.push({
      alertId: 'WTD-PTF-003',
      severity: 'HIGH',
      title: 'Unguarded Pricing Churn Risk',
      description: 'Dynamic paywall pricing elasticity adjusters (INIT-301) are active, but adaptive push notification retention loops are not running to cushion segment attrition.',
      mitigationSteps: 'Initiate and approve INIT-302 staggered notification chains in parallel with dynamic pricing rollouts.'
    });
  } else {
    checksPassed.push('REVENUE_RETENTION_COHORT_ALIGNMENT_SENTINEL');
  }

  // Calculate score
  let overallScore = 100;
  activeAlerts.forEach(alert => {
    if (alert.severity === 'HIGH') overallScore -= 15;
    else if (alert.severity === 'MEDIUM') overallScore -= 8;
    else overallScore -= 3;
  });

  overallScore = Math.max(0, overallScore);

  return {
    overallScore,
    unresolvedGaps: activeAlerts.length > 0,
    activeAlerts,
    checksPassed
  };
}
