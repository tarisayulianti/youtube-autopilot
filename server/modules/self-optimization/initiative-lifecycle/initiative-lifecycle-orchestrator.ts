import { getLifecycleInitiativePool, LifecycleInitiative } from './initiative-registry-engine.js';
import { getTransitions, computeLifecycleHistory, InitiativeLifecycleHistory, LifecycleStage } from './lifecycle-state-engine.js';
import { analyzeTransitions, GlobalTransitionAnalysis } from './transition-analysis-engine.js';
import { evaluateInitiativeHealth, GlobalHealthReport } from './initiative-health-engine.js';
import { detectBottlenecks, BottleneckAnalysisReport } from './bottleneck-detection-engine.js';
import { auditLifecycleSafety, LifecycleWatchdogReport } from './lifecycle-watchdog.js';

export interface CategoryAOScorecard {
  lifecycleCoverage: number; // Percentage of stages covered by at least one initiative
  transitionIntegrity: number; // 100 - transition anomalies
  lifecycleHealth: number; // Global health score
  bottleneckDetection: number; // 100 - bottleneck congestion penalties
  governanceCompliance: number; // Global compliance score
  compositeAOScore: number;
}

export interface InitiativeLifecycleReport {
  timestamp: string;
  overallScore: number;
  initiatives: LifecycleInitiative[];
  transitions: any[];
  histories: InitiativeLifecycleHistory[];
  transitionAnalysis: GlobalTransitionAnalysis;
  health: GlobalHealthReport;
  bottlenecks: BottleneckAnalysisReport;
  watchdog: LifecycleWatchdogReport;
  certification: {
    scorecard: CategoryAOScorecard;
    verdict: 'APPROVED' | 'PROVISIONALLY_APPROVED' | 'RE-ALIGNMENT_REQUIRED';
  };
}

export function compileInitiativeLifecycleReport(): InitiativeLifecycleReport {
  const initiatives = getLifecycleInitiativePool();
  const transitions = getTransitions();

  // Compute histories
  const histories = initiatives.map(init =>
    computeLifecycleHistory(init.initiativeId, init.currentStage)
  );

  // Analyze transitions
  const transitionAnalysis = analyzeTransitions(
    initiatives.map(i => ({ id: i.initiativeId, stage: i.currentStage })),
    transitions
  );

  // Evaluate health
  const health = evaluateInitiativeHealth(initiatives, histories);

  // Detect bottlenecks
  const bottlenecks = detectBottlenecks(initiatives, histories);

  // Audit safety
  const watchdog = auditLifecycleSafety(initiatives, histories);

  // Category AO Scorecard calculation:
  // 1. Lifecycle Coverage: Count of represented stages in the pool / total stages (10)
  const uniqueStages = new Set(initiatives.map(i => i.currentStage));
  const lifecycleCoverage = Math.round((uniqueStages.size / 10) * 100);

  // 2. Transition Integrity: derived from transition analysis and watchdog
  const transitionIntegrity = watchdog.watchdogScore;

  // 3. Lifecycle Health: from health engine average score
  const lifecycleHealth = health.averageHealthScore;

  // 4. Bottleneck Detection: 100 - (congestion ratio * 50)
  const bottleneckDetection = Math.round((1 - bottlenecks.criticalPathCongestionRatio) * 100);

  // 5. Governance Compliance: percentage of compliant initiatives
  const compliantCount = initiatives.filter(i => i.governanceCompliance).length;
  const governanceCompliance = Math.round((compliantCount / initiatives.length) * 100);

  const sum = lifecycleCoverage + transitionIntegrity + lifecycleHealth + bottleneckDetection + governanceCompliance;
  const compositeAOScore = Math.round(sum / 5);

  const verdict = compositeAOScore >= 90 ? 'APPROVED' : 'PROVISIONALLY_APPROVED';

  return {
    timestamp: new Date().toISOString(),
    overallScore: compositeAOScore,
    initiatives,
    transitions,
    histories,
    transitionAnalysis,
    health,
    bottlenecks,
    watchdog,
    certification: {
      scorecard: {
        lifecycleCoverage,
        transitionIntegrity,
        lifecycleHealth,
        bottleneckDetection,
        governanceCompliance,
        compositeAOScore
      },
      verdict
    }
  };
}
