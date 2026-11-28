export interface MilestoneNode {
  id: string;
  title: string;
  targetHorizon: '30D' | '90D' | '180D' | '365D';
  status: 'COMPLETED' | 'IN_PROGRESS' | 'STAGED' | 'LOCKED';
  completionPathPercentage: number;
  criteria: string;
}

export function generateMilestoneChains(): MilestoneNode[] {
  return [
    {
      id: 'MS-M22-01',
      title: 'Phase M.22 System Integration Standardized',
      targetHorizon: '30D',
      status: 'IN_PROGRESS',
      completionPathPercentage: 65,
      criteria: 'Verify complete non-destructive read-only standard for Phase M.22 endpoints.'
    },
    {
      id: 'MS-M22-02',
      title: 'Human-in-the-Loop Consensus Verification',
      targetHorizon: '90D',
      status: 'STAGED',
      completionPathPercentage: 0,
      criteria: 'Enforce full audit coverage for all strategy outcomes under M.22 rules.'
    },
    {
      id: 'MS-M22-03',
      title: 'Simulated Market Shock Optimization Run',
      targetHorizon: '180D',
      status: 'STAGED',
      completionPathPercentage: 0,
      criteria: 'Execute 1,000 parallel dry-runs across diverse macroeconomic constraints.'
    },
    {
      id: 'MS-M22-04',
      title: 'Sovereign Auto-Regulation Threshold Lock',
      targetHorizon: '365D',
      status: 'LOCKED',
      completionPathPercentage: 0,
      criteria: 'Establish permanent autonomous self-optimization feedback with zero-drift safety overrides.'
    }
  ];
}
