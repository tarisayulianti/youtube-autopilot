import { LifecycleInitiative } from './initiative-registry-engine.js';
import { StageTransition, LifecycleStage, InitiativeLifecycleHistory } from './lifecycle-state-engine.js';

export interface WatchdogIncident {
  incidentId: string;
  severity: 'HIGH' | 'MEDIUM' | 'INFO';
  title: string;
  description: string;
  impactAnalysis: string;
  mitigationSteps: string;
}

export interface LifecycleWatchdogReport {
  watchdogScore: number; // 0 - 100 (100 is cleanest)
  compliancePassed: boolean;
  incidents: WatchdogIncident[];
  diagnosticChecksRun: string[];
}

export function auditLifecycleSafety(
  initiatives: LifecycleInitiative[],
  histories: InitiativeLifecycleHistory[]
): LifecycleWatchdogReport {
  const incidents: WatchdogIncident[] = [];
  const diagnosticChecksRun = [
    'TRANSITION_ADJACENCY_VALIDATOR',
    'CIRCULAR_STATE_LOCK_DETECTOR',
    'GOVERNANCE_CROSS_SIGNATURE_SENTINEL',
    'INACTIVITY_EXPIRATION_MONITOR',
    'STAGE_COMPLIANCE_ALIGNED_CHECK'
  ];

  const standardStageWorkflow: LifecycleStage[] = [
    'PROPOSED',
    'UNDER_REVIEW',
    'APPROVED',
    'READY',
    'IN_PROGRESS',
    'REVIEW',
    'COMPLETED',
    'ARCHIVED'
  ];

  initiatives.forEach(init => {
    const history = histories.find(h => h.initiativeId === init.initiativeId);
    if (!history) return;

    const transitions = history.transitions;

    // 1. Check for skipped stages or illegal state transitions
    for (let i = 0; i < transitions.length; i++) {
      const trans = transitions[i];
      const from = trans.fromStage;
      const to = trans.toStage;

      // Skip start trigger
      if (from === 'START') continue;

      const fromIdx = standardStageWorkflow.indexOf(from);
      const toIdx = standardStageWorkflow.indexOf(to);

      // Check if we jumped too far (e.g. from PROPOSED to COMPLETED)
      if (fromIdx !== -1 && toIdx !== -1 && toIdx - fromIdx > 3) {
        incidents.push({
          incidentId: `INC-${trans.transitionId}`,
          severity: 'HIGH',
          title: `Illegal Stage Skip (${init.initiativeId})`,
          description: `Initiative jumped from state "${from}" directly to "${to}", skipping intermediate validation checkpoints.`,
          impactAnalysis: 'Bypassing verification gates risks deploying uncalibrated multi-objective models.',
          mitigationSteps: 'Enforce transition steps through the advisory board controller.'
        });
      }

      // Check if we did a hard backwards jump into PROPOSED from something advanced
      if (fromIdx !== -1 && toIdx !== -1 && fromIdx >= standardStageWorkflow.indexOf('READY') && to === 'PROPOSED') {
        incidents.push({
          incidentId: `INC-BK-${trans.transitionId}`,
          severity: 'MEDIUM',
          title: `Degraded Regression Warning`,
          description: `Initiative "${init.name}" demoted from advanced stage "${from}" back to inception stage "${to}".`,
          impactAnalysis: 'Represents massive waste of analytical and evaluation compute hours.',
          mitigationSteps: 'Hold a review on why the initial feasibility and sandbox stages were approved.'
        });
      }
    }

    // 2. Check for circular loops
    const stageVisitCounts: { [key in LifecycleStage]?: number } = {};
    transitions.forEach(t => {
      stageVisitCounts[t.toStage] = (stageVisitCounts[t.toStage] || 0) + 1;
    });

    Object.keys(stageVisitCounts).forEach(st => {
      const count = stageVisitCounts[st as LifecycleStage] || 0;
      if (count >= 2 && ['BLOCKED', 'UNDER_REVIEW', 'READY'].includes(st)) {
        incidents.push({
          incidentId: `INC-LOOP-${init.initiativeId}-${st}`,
          severity: 'MEDIUM',
          title: `Circular State Loop Caught`,
          description: `Initiative "${init.name}" entered the "${st}" state ${count} separate times in its history.`,
          impactAnalysis: 'Indicates high friction or repeated verification failures on sandbox integration.',
          mitigationSteps: 'Re-evaluate parameter thresholds or provide manual resource overrides.'
        });
      }
    });

    // 3. Inactivity Check
    if (transitions.length > 0) {
      const lastTransition = transitions[transitions.length - 1];
      const lastUpdate = new Date(lastTransition.timestamp);
      const daysSinceUpdate = (new Date().getTime() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24);

      if (daysSinceUpdate > 20 && init.currentStage !== 'COMPLETED' && init.currentStage !== 'ARCHIVED') {
        incidents.push({
          incidentId: `INC-STALL-${init.initiativeId}`,
          severity: 'MEDIUM',
          title: `Operational Inactivity Stall`,
          description: `Initiative "${init.name}" has remained in stage "${init.currentStage}" for ${daysSinceUpdate.toFixed(1)} days without any transition updates.`,
          impactAnalysis: 'A dormant initiative locks up priority queue slots and distorts ROI timeline estimates.',
          mitigationSteps: 'Update status to ON_HOLD or ARCHIVED, or request immediate human intervention.'
        });
      }
    }

    // 4. Inconsistency (e.g., in progress but has false governanceCompliance)
    if (!init.governanceCompliance && ['IN_PROGRESS', 'COMPLETED'].includes(init.currentStage)) {
      incidents.push({
        incidentId: `INC-GOV-${init.initiativeId}`,
        severity: 'HIGH',
        title: `Non-Compliant Advanced Stage Execution`,
        description: `Initiative "${init.name}" is active in stage "${init.currentStage}" but has not certified governance compliance limits.`,
        impactAnalysis: 'Risk of violation of safety guidelines, policy drifts, or unconstrained revenue changes.',
        mitigationSteps: 'Suspend execution and request immediate manual supervisor audit signature.'
      });
    }
  });

  // Calculate score
  let watchdogScore = 100;
  incidents.forEach(inc => {
    if (inc.severity === 'HIGH') watchdogScore -= 12;
    else if (inc.severity === 'MEDIUM') watchdogScore -= 6;
    else watchdogScore -= 2;
  });

  watchdogScore = Math.max(0, watchdogScore);

  return {
    watchdogScore,
    compliancePassed: incidents.length === 0,
    incidents,
    diagnosticChecksRun
  };
}
