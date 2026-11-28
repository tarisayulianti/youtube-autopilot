import { calculateRevenueGovernanceScore } from './revenue-governance-score.js';

export interface WatchdogAnomaly {
  id: string;
  type: 'REVENUE_ISOLATION' | 'DASHBOARD_SYNDROME' | 'MEMORY_DISCONNECTION' | 'CAPITAL_AUTHORITY_FAILURE' | 'EXPERIMENT_DISCONNECTION';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  remediation: string;
  isActive: boolean;
}

export function scanRevenueGovernanceWatchdog(): WatchdogAnomaly[] {
  const scores = calculateRevenueGovernanceScore();
  const anomalies: WatchdogAnomaly[] = [];

  // Anomaly 1: Revenue Isolation
  if (scores.feedbackIntegrity < 20) {
    anomalies.push({
      id: 'gov-anomaly-1',
      type: 'REVENUE_ISOLATION',
      severity: 'CRITICAL',
      description: 'The Revenue Intelligence Engine operates fully in a walled garden. There are zero physical import links or communication events reaching other core active modules.',
      remediation: 'Build shared interfaces in src/types.ts and enforce Module 29 metric ingestion checkpoints within other modules core update cycles.',
      isActive: true
    });
  }

  // Anomaly 2: Dashboard Syndrome
  if (scores.capitalAuthority < 10) {
    anomalies.push({
      id: 'gov-anomaly-2',
      type: 'DASHBOARD_SYNDROME',
      severity: 'CRITICAL',
      description: 'Module 29 is acting as a passive analytic reporting layer. All financial recommendation pipelines stop at the UI screen.',
      remediation: 'Attach allocation recommendation triggers directly to /api/portfolio routes to dynamically alter funding spreads without manual override requirements.',
      isActive: true
    });
  }

  // Anomaly 3: Memory Disconnection
  if (scores.memoryIntegration < 30) {
    anomalies.push({
      id: 'gov-anomaly-3',
      type: 'MEMORY_DISCONNECTION',
      severity: 'HIGH',
      description: 'Financial outcomes and sponsorship metrics do not write back to institutional lessons learned or knowledge indexes, resulting in system-wide learning gaps.',
      remediation: 'Attach getMemoryDB() write triggers inside revenue evaluation hooks to automatically update knowledge notes with CPM niche yields.',
      isActive: true
    });
  }

  // Anomaly 4: Capital Authority Failure
  if (scores.capitalAuthority < 20) {
    anomalies.push({
      id: 'gov-anomaly-4',
      type: 'CAPITAL_AUTHORITY_FAILURE',
      severity: 'CRITICAL',
      description: 'Allocations suggested by Module 29 (INCREASE/REDUCE INVESTMENT) lack legislative authority and do not dynamically alter active strategies.',
      remediation: 'Grant the Revenue Optimization controller direct authorization to inject executive council budget motions upon significant yield changes.',
      isActive: true
    });
  }

  // Anomaly 5: Experimentation Disconnection
  if (scores.experimentIntegration < 20) {
    anomalies.push({
      id: 'gov-anomaly-5',
      type: 'EXPERIMENT_DISCONNECTION',
      severity: 'HIGH',
      description: 'High CPA, RPM, or CTR performance variances do not automatically dispatch new A/B test trials or alternate hypotheses.',
      remediation: 'Connect the Experimentation Engine designer controller to scan Module 29 yields for generating automated format test proposals.',
      isActive: true
    });
  }

  return anomalies;
}
