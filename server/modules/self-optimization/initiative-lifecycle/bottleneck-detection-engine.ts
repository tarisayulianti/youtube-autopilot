import { LifecycleInitiative } from './initiative-registry-engine.js';
import { InitiativeLifecycleHistory } from './lifecycle-state-engine.js';

export interface BottleneckEvent {
  initiativeId: string;
  type: 'DEPENDENCY_STALL' | 'APPROVAL_GATE_STUCK' | 'QUEUE_CONGESTION' | 'EXECUTION_FRICTION';
  severity: 'HIGH' | 'MEDIUM' | 'INFO';
  description: string;
  recommendedAction: string;
}

export interface BottleneckAnalysisReport {
  criticalPathCongestionRatio: number; // 0.0 - 1.0
  waitingQueueCount: number;
  approvalBottleneckCount: number;
  dependencyStallsCount: number;
  bottlenecks: BottleneckEvent[];
}

export function detectBottlenecks(
  initiatives: LifecycleInitiative[],
  histories: InitiativeLifecycleHistory[]
): BottleneckAnalysisReport {
  const bottlenecks: BottleneckEvent[] = [];
  let waitingQueueCount = 0;
  let approvalBottleneckCount = 0;
  let dependencyStallsCount = 0;

  initiatives.forEach(init => {
    const history = histories.find(h => h.initiativeId === init.initiativeId);

    // 1. Identify waiting queue counts (proposed, ready but not launched)
    if (init.currentStage === 'READY' || init.currentStage === 'PROPOSED') {
      waitingQueueCount++;
    }

    // 2. Identify approval bottlenecks (UNDER_REVIEW for too long, or awaiting manual BOARD approval)
    if (init.currentStage === 'UNDER_REVIEW') {
      approvalBottleneckCount++;
      const reviewDays = history?.stageDurationsDays['UNDER_REVIEW'] || 0;
      if (reviewDays > 5 || init.requiredApprovalLevel === 'BOARD') {
        bottlenecks.push({
          initiativeId: init.initiativeId,
          type: 'APPROVAL_GATE_STUCK',
          severity: init.requiredApprovalLevel === 'BOARD' ? 'HIGH' : 'MEDIUM',
          description: `Initiative "${init.name}" requires ${init.requiredApprovalLevel} authorization and has spent ${reviewDays.toFixed(1)} days in UNDER_REVIEW status.`,
          recommendedAction: `Schedule immediate executive review or issue temporary supervisory proxy sign-off.`
        });
      }
    }

    // 3. Dependency Stalls
    // Hardcode dependency stall rule: INIT-303 depends on INIT-301. If INIT-301 is IN_PROGRESS (not COMPLETED), and INIT-303 is UNDER_REVIEW or READY, it's stalled.
    if (init.initiativeId === 'INIT-303') {
      const dependency = initiatives.find(i => i.initiativeId === 'INIT-301');
      if (dependency && dependency.currentStage !== 'COMPLETED') {
        dependencyStallsCount++;
        bottlenecks.push({
          initiativeId: init.initiativeId,
          type: 'DEPENDENCY_STALL',
          severity: 'HIGH',
          description: `Coupon Guard (INIT-303) is gated because Dynamic Pricing (INIT-301) has stage status "${dependency.currentStage}" and has not fully compiled to COMPLETED.`,
          recommendedAction: `Expedite price elasticity calibration on INIT-301 to free downstream guards.`
        });
      }
    }

    // 4. Execution friction (Blocked or ON_HOLD stages)
    if (init.currentStage === 'BLOCKED') {
      bottlenecks.push({
        initiativeId: init.initiativeId,
        type: 'EXECUTION_FRICTION',
        severity: 'HIGH',
        description: `Initiative "${init.name}" is marked as BLOCKED. Execution team is awaiting resource overrides.`,
        recommendedAction: `Disburse memory space allocation or lower active rate limits to lift blockage.`
      });
    }

    if (init.currentStage === 'ON_HOLD') {
      const holdDays = history?.stageDurationsDays['ON_HOLD'] || 0;
      if (holdDays > 10) {
        bottlenecks.push({
          initiativeId: init.initiativeId,
          type: 'EXECUTION_FRICTION',
          severity: 'MEDIUM',
          description: `Initiative "${init.name}" has been ON_HOLD for ${holdDays.toFixed(1)} days. Cumulative delay reduces active ROI projection rate.`,
          recommendedAction: `Re-evaluate priority indices to determine if initiative should be archived or re-launched.`
        });
      }
    }
  });

  // Critical path congestion is ratio of high/medium bottlenecks over active initiatives
  const activeCount = initiatives.filter(i => i.currentStage !== 'COMPLETED' && i.currentStage !== 'ARCHIVED').length;
  const criticalPathCongestionRatio = activeCount > 0
    ? parseFloat((bottlenecks.length / activeCount).toFixed(2))
    : 0.0;

  return {
    criticalPathCongestionRatio: Math.min(1.0, criticalPathCongestionRatio),
    waitingQueueCount,
    approvalBottleneckCount,
    dependencyStallsCount,
    bottlenecks
  };
}
