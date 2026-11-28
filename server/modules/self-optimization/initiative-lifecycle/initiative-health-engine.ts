import { LifecycleInitiative } from './initiative-registry-engine.js';
import { InitiativeLifecycleHistory } from './lifecycle-state-engine.js';

export interface InitiativeHealthReport {
  initiativeId: string;
  healthScore: number; // 0 - 100
  velocity: number; // 0.0 - 5.0 speed multiplier (1.0 is standard)
  delayIndex: number; // 0.0 - 1.0 (0 is perfect, 1 is completely stalled)
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  completionConfidence: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface GlobalHealthReport {
  averageHealthScore: number;
  averageVelocity: number;
  averageDelayIndex: number;
  highRiskCount: number;
  overallCompletionConfidence: 'HIGH' | 'MEDIUM' | 'LOW';
  initiativesHealth: InitiativeHealthReport[];
}

export function evaluateInitiativeHealth(
  initiatives: LifecycleInitiative[],
  histories: InitiativeLifecycleHistory[]
): GlobalHealthReport {
  const reports: InitiativeHealthReport[] = [];

  initiatives.forEach(init => {
    const history = histories.find(h => h.initiativeId === init.initiativeId);
    
    let velocity = 1.0;
    let delayIndex = 0.0;
    let healthScore = 100;
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
    let completionConfidence: 'HIGH' | 'MEDIUM' | 'LOW' = 'HIGH';

    if (history) {
      // Calculate delay index based on time spent in bad buffer stages (BLOCKED, ON_HOLD, UNDER_REVIEW too long)
      const blockedDays = history.stageDurationsDays['BLOCKED'] || 0;
      const holdDays = history.stageDurationsDays['ON_HOLD'] || 0;
      const reviewDays = history.stageDurationsDays['UNDER_REVIEW'] || 0;

      const idleGrievousDays = blockedDays * 1.5 + holdDays * 1.0 + Math.max(0, reviewDays - 10) * 0.5;
      
      if (history.totalDaysSinceInception > 0) {
        delayIndex = Math.min(1.0, parseFloat((idleGrievousDays / history.totalDaysSinceInception).toFixed(2)));
      }

      // Calculate velocity (completed stages vs duration)
      const transitionsCount = history.transitions.length;
      if (history.totalDaysSinceInception > 0) {
        // High transitions in short duration = high velocity
        const baseVelocity = (transitionsCount / history.totalDaysSinceInception) * 5; // scaled
        velocity = Math.min(5.0, parseFloat(Math.max(0.2, baseVelocity).toFixed(2)));
      }

      // Penalty factors for complexity and compliance
      let complexityPenalty = 0;
      if (init.complexity === 'HIGH') complexityPenalty = 10;
      else if (init.complexity === 'MEDIUM') complexityPenalty = 5;

      const compliancePenalty = init.governanceCompliance ? 0 : 25;
      const delayPenalty = Math.round(delayIndex * 40);

      healthScore = Math.max(10, 100 - (complexityPenalty + compliancePenalty + delayPenalty));

      // Determine risk level based on health and delays
      if (healthScore < 60 || delayIndex > 0.5) {
        riskLevel = 'HIGH';
      } else if (healthScore < 80 || delayIndex > 0.25) {
        riskLevel = 'MEDIUM';
      } else {
        riskLevel = 'LOW';
      }

      // Completion confidence based on stage progress, delay, and compliance
      if (init.currentStage === 'COMPLETED') {
        completionConfidence = 'HIGH';
      } else if (riskLevel === 'HIGH' || init.currentStage === 'BLOCKED') {
        completionConfidence = 'LOW';
      } else if (riskLevel === 'MEDIUM' || ['PROPOSED', 'UNDER_REVIEW'].includes(init.currentStage)) {
        completionConfidence = 'MEDIUM';
      } else {
        completionConfidence = 'HIGH';
      }
    } else {
      // Degraded fallback
      healthScore = init.governanceCompliance ? 90 : 65;
      riskLevel = init.governanceCompliance ? 'LOW' : 'MEDIUM';
    }

    reports.push({
      initiativeId: init.initiativeId,
      healthScore,
      velocity,
      delayIndex,
      riskLevel,
      completionConfidence
    });
  });

  const averageHealthScore = Math.round(
    reports.reduce((sum, r) => sum + r.healthScore, 0) / Math.max(1, reports.length)
  );

  const averageVelocity = parseFloat(
    (reports.reduce((sum, r) => sum + r.velocity, 0) / Math.max(1, reports.length)).toFixed(2)
  );

  const averageDelayIndex = parseFloat(
    (reports.reduce((sum, r) => sum + r.delayIndex, 0) / Math.max(1, reports.length)).toFixed(2)
  );

  const highRiskCount = reports.filter(r => r.riskLevel === 'HIGH').length;

  let overallCompletionConfidence: 'HIGH' | 'MEDIUM' | 'LOW' = 'HIGH';
  const confidenceSum = reports.reduce((sum, r) => {
    if (r.completionConfidence === 'HIGH') return sum + 3;
    if (r.completionConfidence === 'MEDIUM') return sum + 2;
    return sum + 1;
  }, 0);
  const avgConfidence = confidenceSum / Math.max(1, reports.length);

  if (avgConfidence >= 2.5) {
    overallCompletionConfidence = 'HIGH';
  } else if (avgConfidence >= 1.7) {
    overallCompletionConfidence = 'MEDIUM';
  } else {
    overallCompletionConfidence = 'LOW';
  }

  return {
    averageHealthScore,
    averageVelocity,
    averageDelayIndex,
    highRiskCount,
    overallCompletionConfidence,
    initiativesHealth: reports
  };
}
