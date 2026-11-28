import { calculateRevenueGovernanceBrainScore } from './revenue-governance-brain-score.js';

export interface WatchdogV2Anomaly {
  id: string;
  category: 'PLANNER_DISCONNECTION' | 'COUNCIL_DISCONNECTION' | 'PORTFOLIO_DISCONNECTION' | 'MEMORY_DISCONNECTION' | 'EXPERIMENT_DISCONNECTION' | 'BROKEN_CLOSED_LOOP';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  description: string;
  remediationAction: string;
  isBreached: boolean;
}

export function scanGovernanceWatchdogV2(): WatchdogV2Anomaly[] {
  const scores = calculateRevenueGovernanceBrainScore();
  const anomalies: WatchdogV2Anomaly[] = [];

  // 1. Planner Disconnection
  const plannerBreached = scores.plannerInfluence < 30;
  anomalies.push({
    id: 'gov2-anomaly-planner',
    category: 'PLANNER_DISCONNECTION',
    severity: 'HIGH',
    title: 'Planner Revenue Isolation Gap',
    description: 'Autonomous goal roadmap pipeline operates without referencing commercial CPM or conversion variances.',
    remediationAction: 'Attach custom strategic-bridge output vectors right inside GoalEngine update iterations.',
    isBreached: plannerBreached
  });

  // 2. Council Disconnection
  const councilBreached = scores.councilInfluence < 30;
  anomalies.push({
    id: 'gov2-anomaly-council',
    category: 'COUNCIL_DISCONNECTION',
    severity: 'MEDIUM',
    title: 'Council Legislative Gap',
    description: 'Revenue representation lacks delegate votes during main council agenda reviews.',
    remediationAction: 'Register the compiled Revenue Delegate vote recommendation into executive vote counts.',
    isBreached: councilBreached
  });

  // 3. Portfolio Disconnection
  const portfolioBreached = scores.portfolioInfluence < 30;
  anomalies.push({
    id: 'gov2-anomaly-portfolio',
    category: 'PORTFOLIO_DISCONNECTION',
    severity: 'CRITICAL',
    title: 'Capital Feedback Disconnect (Dashboard Syndrome)',
    description: 'Financial allocations (INCREASE/REDUCE/TERMINATE) are purely mock visuals. No physical code consumes commercial metrics inside strategic-portfolio.',
    remediationAction: 'Natively bind portfolio-engine.ts to import and consume getRevenueDB() streams and overallRpm indices.',
    isBreached: portfolioBreached
  });

  // 4. Memory Disconnection
  const memoryBreached = scores.memoryInfluence < 20;
  anomalies.push({
    id: 'gov2-anomaly-memory',
    category: 'MEMORY_DISCONNECTION',
    severity: 'HIGH',
    title: 'Memory Log Isolation Gap',
    description: 'Valuable daily yield changes or sponsorship contracts are not registered in institutional lessons learned vaults.',
    remediationAction: 'Trigger automated lesson-learned logs upon monthly CPM valuation audits.',
    isBreached: memoryBreached
  });

  // 5. Experiment Disconnection
  const expBreached = scores.experimentInfluence < 20;
  anomalies.push({
    id: 'gov2-anomaly-experiment',
    category: 'EXPERIMENT_DISCONNECTION',
    severity: 'HIGH',
    title: 'A/B Test Alignment Gap',
    description: 'Low conversion anomalies fail to trigger matching testing templates automatically.',
    remediationAction: 'Link HypothesisGenerator to generate format options target-tied to yield changes.',
    isBreached: expBreached
  });

  // 6. Broken Closed Loop
  const loopBreached = scores.loopCompleteness < 80;
  anomalies.push({
    id: 'gov2-anomaly-loop',
    category: 'BROKEN_CLOSED_LOOP',
    severity: 'CRITICAL',
    title: 'Incomplete Strategic Feedback Loop',
    description: 'The standard planning-execution-memory-telemetry circle has disrupted pathways.',
    remediationAction: 'Ensure all 5 core stages output clean physical files and share integrated interfaces.',
    isBreached: loopBreached
  });

  return anomalies;
}
