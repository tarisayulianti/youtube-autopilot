import { StageTransition, LifecycleStage } from './lifecycle-state-engine.js';

export interface TransitionMetricSummary {
  initiativeId: string;
  transitionCount: number;
  hasBackwardMovement: boolean;
  hasSkippedStages: boolean;
  loopDetected: boolean;
  averageStageDurationDays: number;
  efficiencyRatio: number; // (Execution / Idle) ratio
}

export interface GlobalTransitionAnalysis {
  globalTransitionCount: number;
  averageTransitionsPerInitiative: number;
  anomalyRatio: number; // count of anomalies / total initiatives
  loopsIdentifiedCount: number;
  transitionEfficiencyScore: number; // 0 - 100
  initiativeSummaries: TransitionMetricSummary[];
}

export function analyzeTransitions(
  initiatives: { id: string; stage: LifecycleStage }[],
  transitions: StageTransition[]
): GlobalTransitionAnalysis {
  const summaries: TransitionMetricSummary[] = [];
  let anomaliesCount = 0;
  let loopsCount = 0;

  // Expected linear stage index to detect skipped stages or backwards transitions
  const stageOrder: LifecycleStage[] = [
    'PROPOSED',
    'UNDER_REVIEW',
    'APPROVED',
    'READY',
    'IN_PROGRESS',
    'BLOCKED',
    'ON_HOLD',
    'REVIEW',
    'COMPLETED',
    'ARCHIVED'
  ];

  initiatives.forEach(init => {
    const initTransitions = transitions
      .filter(t => t.initiativeId === init.id)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    let hasBackwardMovement = false;
    let hasSkippedStages = false;
    let loopDetected = false;

    // Detect loops and backward movements
    const visitedStages = new Set<LifecycleStage>();
    let prevIndex = -1;

    for (let i = 0; i < initTransitions.length; i++) {
      const stage = initTransitions[i].toStage;
      const curIndex = stageOrder.indexOf(stage);

      if (visitedStages.has(stage)) {
        loopDetected = true;
      }
      visitedStages.add(stage);

      if (prevIndex !== -1 && curIndex !== -1) {
        // If moving backwards in standard index, flag backward movement.
        // Except standard stages like ON_HOLD, BLOCKED, REVIEW which are terminal or buffer stages.
        if (curIndex < prevIndex && !['ON_HOLD', 'BLOCKED', 'REVIEW'].includes(stage)) {
          hasBackwardMovement = true;
        }
        // If we skipped more than 1 index in the standard progression path
        if (curIndex > prevIndex + 2 && curIndex <= stageOrder.indexOf('COMPLETED')) {
          hasSkippedStages = true;
        }
      }
      prevIndex = curIndex;
    }

    if (loopDetected) loopsCount++;
    if (hasBackwardMovement || hasSkippedStages || loopDetected) {
      anomaliesCount++;
    }

    // Calculate execution vs idle days
    let executionDays = 0;
    let idleDays = 0;
    const now = new Date();

    for (let i = 0; i < initTransitions.length; i++) {
      const start = new Date(initTransitions[i].timestamp);
      const end = (i + 1 < initTransitions.length) ? new Date(initTransitions[i + 1].timestamp) : now;
      const duration = Math.max(0.1, (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

      const stage = initTransitions[i].toStage;
      if (['IN_PROGRESS', 'COMPLETED'].includes(stage)) {
        executionDays += duration;
      } else {
        idleDays += duration;
      }
    }

    const totalDays = executionDays + idleDays;
    const efficiencyRatio = totalDays > 0 ? parseFloat((executionDays / totalDays).toFixed(2)) : 0;
    const averageStageDurationDays = initTransitions.length > 0 ? parseFloat((totalDays / initTransitions.length).toFixed(1)) : 0;

    summaries.push({
      initiativeId: init.id,
      transitionCount: initTransitions.length,
      hasBackwardMovement,
      hasSkippedStages,
      loopDetected,
      averageStageDurationDays,
      efficiencyRatio
    });
  });

  const globalTransitionCount = transitions.length;
  const averageTransitionsPerInitiative = initiatives.length > 0
    ? parseFloat((globalTransitionCount / initiatives.length).toFixed(1))
    : 0;

  const anomalyRatio = initiatives.length > 0 ? parseFloat((anomaliesCount / initiatives.length).toFixed(2)) : 0;

  // Calculate global efficiency score (0 - 100) based on average efficiencyRatio
  const avgEfficiency = summaries.reduce((sum, s) => sum + s.efficiencyRatio, 0) / Math.max(1, summaries.length);
  const transitionEfficiencyScore = Math.min(100, Math.round(avgEfficiency * 100 + 40)); // Base scaling

  return {
    globalTransitionCount,
    averageTransitionsPerInitiative,
    anomalyRatio,
    loopsIdentifiedCount: loopsCount,
    transitionEfficiencyScore,
    initiativeSummaries: summaries
  };
}
