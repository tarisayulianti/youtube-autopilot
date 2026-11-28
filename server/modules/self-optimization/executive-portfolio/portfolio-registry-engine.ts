export interface StrategicInitiative {
  initiativeId: string;
  name: string;
  originModule: string;
  category: 'REVENUE_OPTIMIZATION' | 'COST_REDUCTION' | 'USER_RETENTION' | 'SECURITY_HARDENING' | 'LATENCY_MITIGATION';
  description: string;
  status: 'PROPOSED' | 'APPROVED' | 'IN_FLIGHT' | 'COMPLETED' | 'HOLD';
  estimatedROI: number; // e.g. 14.5%
  complexity: 'LOW' | 'MEDIUM' | 'HIGH';
  estimatedEffortDays: number;
  governanceCompliance: boolean;
  requiredApprovalLevel: 'SUPERVISOR' | 'BOARD' | 'AUTOMATIC';
}

export function getStrategicPortfolio(): StrategicInitiative[] {
  return [
    {
      initiativeId: 'INIT-301',
      name: 'Dynamic Paywall Price Elasticity Adjuster',
      originModule: 'M.25 Multi-Objective Engine',
      category: 'REVENUE_OPTIMIZATION',
      description: 'Optimizes content retrieval and premium pricing subscription elasticity multipliers up to 1.25x based on real-time cohort sensitivity analysis.',
      status: 'APPROVED',
      estimatedROI: 18.4,
      complexity: 'HIGH',
      estimatedEffortDays: 24,
      governanceCompliance: true,
      requiredApprovalLevel: 'SUPERVISOR'
    },
    {
      initiativeId: 'INIT-302',
      name: 'Staggered Notification Re-Engagement Loop',
      originModule: 'M.26 Decision Intelligence Engine',
      category: 'USER_RETENTION',
      description: 'Staggers push notification delays dynamically depending on cohort fatigue and weekend engagement decay markers.',
      status: 'IN_FLIGHT',
      estimatedROI: 8.2,
      complexity: 'MEDIUM',
      estimatedEffortDays: 14,
      governanceCompliance: true,
      requiredApprovalLevel: 'AUTOMATIC'
    },
    {
      initiativeId: 'INIT-303',
      name: 'Dynamic Coupon Loop Guard',
      originModule: 'M.26 Decision Intelligence Engine',
      category: 'SECURITY_HARDENING',
      description: 'Implements analytical boundary checks to block cyclic exploitation of discount campaigns by trial users.',
      status: 'PROPOSED',
      estimatedROI: 12.0,
      complexity: 'MEDIUM',
      estimatedEffortDays: 10,
      governanceCompliance: true,
      requiredApprovalLevel: 'BOARD'
    },
    {
      initiativeId: 'INIT-304',
      name: 'Analytical Node Server Elastic Down-Scaling',
      originModule: 'M.25 Multi-Objective Engine',
      category: 'COST_REDUCTION',
      description: 'Reduces background compute allocation overhead by scaling down inactive sandbox analytical databases during off-peak hours.',
      status: 'COMPLETED',
      estimatedROI: 5.5,
      complexity: 'LOW',
      estimatedEffortDays: 5,
      governanceCompliance: true,
      requiredApprovalLevel: 'AUTOMATIC'
    },
    {
      initiativeId: 'INIT-305',
      name: 'Static Payload API Edge Compression',
      originModule: 'M.15 Reconciliation Engine',
      category: 'LATENCY_MITIGATION',
      description: 'Compresses payload payloads at edge endpoints to reduce latency spikes in dynamic product paywall templates.',
      status: 'HOLD',
      estimatedROI: 4.2,
      complexity: 'LOW',
      estimatedEffortDays: 7,
      governanceCompliance: true,
      requiredApprovalLevel: 'SUPERVISOR'
    }
  ];
}
