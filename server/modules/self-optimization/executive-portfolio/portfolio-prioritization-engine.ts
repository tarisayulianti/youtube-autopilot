import { StrategicInitiative } from './portfolio-registry-engine.js';

export interface PrioritizedInitiative {
  initiativeId: string;
  name: string;
  compositePriorityScore: number; // 0 - 100
  roiRank: number;
  complexityPenalty: number;
  strategicValue: number;
  recommendedOrder: number;
}

export function prioritizeInitiatives(initiatives: StrategicInitiative[]): PrioritizedInitiative[] {
  // Score mapping:
  // ROI Rank: Max ROI gives 40 points
  // Complexity Score: HIGH (10 pts), MEDIUM (25 pts), LOW (40 pts)
  // Governance Score: Compliant (20 pts), Non-compliant (0 pts)
  // Required Approval Multiplier or Level score: BOARD (10 pts), SUPERVISOR (20 pts), AUTOMATIC (40 pts) (easier to implement)
  
  const scored = initiatives.map(init => {
    const maxROI = Math.max(...initiatives.map(i => i.estimatedROI), 1);
    const roiScore = (init.estimatedROI / maxROI) * 40;

    let complexityScore = 25;
    let complexityPenalty = 15;
    if (init.complexity === 'LOW') {
      complexityScore = 40;
      complexityPenalty = 0;
    } else if (init.complexity === 'MEDIUM') {
      complexityScore = 25;
      complexityPenalty = 15;
    } else {
      complexityScore = 10;
      complexityPenalty = 30;
    }

    const governanceScore = init.governanceCompliance ? 10 : 0;

    let approvalEase = 10;
    if (init.requiredApprovalLevel === 'AUTOMATIC') {
      approvalEase = 10;
    } else if (init.requiredApprovalLevel === 'SUPERVISOR') {
      approvalEase = 7;
    } else {
      approvalEase = 4;
    }

    const strategicValue = Math.round(roiScore + (10 - complexityPenalty / 10) + approvalEase);
    const compositePriorityScore = Math.min(100, Math.round(roiScore + complexityScore + governanceScore + approvalEase));

    return {
      initiativeId: init.initiativeId,
      name: init.name,
      compositePriorityScore,
      roiRank: Math.round(roiScore),
      complexityPenalty,
      strategicValue,
      recommendedOrder: 0 // Will assign post-sort
    };
  });

  // Sort descending by priority score
  scored.sort((a, b) => b.compositePriorityScore - a.compositePriorityScore);

  return scored.map((item, index) => ({
    ...item,
    recommendedOrder: index + 1
  }));
}
