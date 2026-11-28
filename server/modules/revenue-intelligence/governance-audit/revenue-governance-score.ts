import { auditFeedbackLoops } from './revenue-feedback-validator.js';
import { auditCapitalAuthority } from './capital-authority-validator.js';
import { auditRevenueMemory } from './revenue-memory-audit.js';
import { auditRevenueExperiments } from './revenue-experiment-audit.js';

export interface RevenueGovernanceScoreResult {
  feedbackIntegrity: number; // 0 - 100
  capitalAuthority: number; // 0 - 100
  memoryIntegration: number; // 0 - 100
  experimentIntegration: number; // 0 - 100
  strategicInfluence: number; // 0 - 100
  revenueGovernanceScore: number; // 0 - 100
  status: 'DISCONNECTED_ANALYTICS' | 'PARTIALLY_INTEGRATED' | 'FULL_COGNITIVE_BRAIN';
}

export function calculateRevenueGovernanceScore(): RevenueGovernanceScoreResult {
  const loops = auditFeedbackLoops();
  const capital = auditCapitalAuthority();
  const memory = auditRevenueMemory();
  const experiments = auditRevenueExperiments();

  // 1. Feedback Integrity: average of dynamic loop active scores
  const totalLoopsCount = loops.length;
  const sumScores = loops.reduce((acc, curve) => acc + curve.decisionInfluenceScore, 0);
  const feedbackIntegrity = totalLoopsCount > 0 ? Math.round(sumScores / totalLoopsCount) : 0;

  // 2. Capital Authority: compound of influence & coverage & reach
  const capitalAuthority = Math.round(
    (capital.capitalInfluenceScore * 0.4) + 
    (capital.authorityCoverage * 0.3) + 
    (capital.allocationReachability * 0.3)
  );

  // 3. Memory Integration: average of historical outcomes/lessons/nodes coverage
  const memoryIntegration = Math.round(
    (memory.revenueOutcomeCoverage + memory.revenueLessonCoverage + memory.revenueKnowledgeCoverage) / 3
  );

  // 4. Experiment Integration
  let flagScore = 0;
  if (experiments.experimentToRevenueConnectionExists) flagScore += 30;
  if (experiments.revenueToExperimentConnectionExists) flagScore += 30;
  
  const hShare = experiments.hypothesesScannedCount > 0 
    ? (experiments.hypothesesMentioningRevenueCount / experiments.hypothesesScannedCount) * 40
    : 0;

  const experimentIntegration = Math.round(flagScore + hShare);

  // 5. Strategic Influence
  const strategicInfluence = Math.round(
    (feedbackIntegrity * 0.4) + 
    (capitalAuthority * 0.3) + 
    (memoryIntegration * 0.3)
  );

  // Compound Score
  const revenueGovernanceScore = Math.round(
    (feedbackIntegrity * 0.25) +
    (capitalAuthority * 0.25) +
    (memoryIntegration * 0.25) +
    (experimentIntegration * 0.25)
  );

  let status: 'DISCONNECTED_ANALYTICS' | 'PARTIALLY_INTEGRATED' | 'FULL_COGNITIVE_BRAIN' = 'DISCONNECTED_ANALYTICS';
  if (revenueGovernanceScore >= 80) {
    status = 'FULL_COGNITIVE_BRAIN';
  } else if (revenueGovernanceScore >= 35) {
    status = 'PARTIALLY_INTEGRATED';
  } else {
    status = 'DISCONNECTED_ANALYTICS';
  }

  return {
    feedbackIntegrity,
    capitalAuthority,
    memoryIntegration,
    experimentIntegration,
    strategicInfluence,
    revenueGovernanceScore,
    status
  };
}
