export interface LifecycleInitiative {
  initiativeId: string;
  name: string;
  originModule: string;
  category: 'REVENUE_OPTIMIZATION' | 'COST_REDUCTION' | 'USER_RETENTION' | 'SECURITY_HARDENING' | 'LATENCY_MITIGATION';
  description: string;
  complexity: 'LOW' | 'MEDIUM' | 'HIGH';
  estimatedROI: number;
  estimatedEffortDays: number;
  currentStage: 'PROPOSED' | 'UNDER_REVIEW' | 'APPROVED' | 'READY' | 'IN_PROGRESS' | 'BLOCKED' | 'ON_HOLD' | 'REVIEW' | 'COMPLETED' | 'ARCHIVED';
  governanceCompliance: boolean;
  requiredApprovalLevel: 'SUPERVISOR' | 'BOARD' | 'AUTOMATIC';
}

export function getLifecycleInitiativePool(): LifecycleInitiative[] {
  return [
    {
      initiativeId: 'INIT-301',
      name: 'Dynamic Paywall Price Elasticity Adjuster',
      originModule: 'M.25 Multi-Objective Engine',
      category: 'REVENUE_OPTIMIZATION',
      description: 'Adjusts premium dynamic subscription elasticity boundaries using real-time demand cues.',
      complexity: 'HIGH',
      estimatedROI: 18.4,
      estimatedEffortDays: 24,
      currentStage: 'IN_PROGRESS',
      governanceCompliance: true,
      requiredApprovalLevel: 'BOARD'
    },
    {
      initiativeId: 'INIT-302',
      name: 'Staggered Notification Re-Engagement Loop',
      originModule: 'M.26 Decision Intelligence Engine',
      category: 'USER_RETENTION',
      description: 'Integrates adaptive decay interval alerts depending on weekend engagement patterns.',
      complexity: 'MEDIUM',
      estimatedROI: 8.2,
      estimatedEffortDays: 14,
      currentStage: 'READY',
      governanceCompliance: true,
      requiredApprovalLevel: 'SUPERVISOR'
    },
    {
      initiativeId: 'INIT-303',
      name: 'Dynamic Coupon Loop Guard',
      originModule: 'M.26 Decision Intelligence Engine',
      category: 'SECURITY_HARDENING',
      description: 'Restricts repeating checkout discount applications inside specific user cohort trails.',
      complexity: 'MEDIUM',
      estimatedROI: 12.0,
      estimatedEffortDays: 10,
      currentStage: 'UNDER_REVIEW',
      governanceCompliance: true,
      requiredApprovalLevel: 'SUPERVISOR'
    },
    {
      initiativeId: 'INIT-304',
      name: 'Analytical Node Server Elastic Down-Scaling',
      originModule: 'M.25 Multi-Objective Engine',
      category: 'COST_REDUCTION',
      description: 'Reduces backend compute allocation overhead by scaling down inactive database instances.',
      complexity: 'LOW',
      estimatedROI: 5.5,
      estimatedEffortDays: 5,
      currentStage: 'COMPLETED',
      governanceCompliance: true,
      requiredApprovalLevel: 'AUTOMATIC'
    },
    {
      initiativeId: 'INIT-305',
      name: 'Static Payload API Edge Compression',
      originModule: 'M.15 Reconciliation Engine',
      category: 'LATENCY_MITIGATION',
      description: 'Compresses payload payloads at edge endpoints to reduce latency spikes.',
      complexity: 'LOW',
      estimatedROI: 4.2,
      estimatedEffortDays: 7,
      currentStage: 'ON_HOLD',
      governanceCompliance: true,
      requiredApprovalLevel: 'AUTOMATIC'
    },
    {
      initiativeId: 'INIT-306',
      name: 'Cognitive Strategy Feedback Alignment Loop',
      originModule: 'M.22 Strategic Roadmap',
      category: 'REVENUE_OPTIMIZATION',
      description: 'Establishes continuous feedback loops matching human supervisor edits with dynamic action policies.',
      complexity: 'HIGH',
      estimatedROI: 15.0,
      estimatedEffortDays: 20,
      currentStage: 'PROPOSED',
      governanceCompliance: true,
      requiredApprovalLevel: 'BOARD'
    }
  ];
}
