# 225 - EXECUTIVE DATABASE SCHEMA

## Data Model Specifications

The database schema supporting the Autonomous CEO Executive Engine consists of 9 core entities stored in the persistent JSON store:

```typescript
// 1. Mission Model
export interface CEOMission {
  id: string;
  name: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'ACTIVE' | 'COMPLETED' | 'PAUSED' | 'SCHEDULED';
  confidence: number;
  owner: string;
  startDate: string;
  targetDate: string;
  expectedImpact: string;
}

// 2. Goal Model
export interface CEOGoal {
  id: string;
  missionId?: string;
  name: string;
  target: string;
  current: string;
  gap: string;
  eta: string;
  confidence: number;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  progressPercentage: number;
}

// 3. OKR Model
export interface CEOOKR {
  id: string;
  quarter: string;
  objectiveTitle: string;
  keyResults: {
    title: string;
    target: string;
    current: string;
    completionPercentage: number;
  }[];
  overallProgressPercentage: number;
  status: 'ON_TRACK' | 'BEHIND' | 'AT_RISK' | 'ACHIEVED';
}

// 4. Resource Snapshot Model
export interface SystemResourceSnapshot {
  cpuUsagePct: number;
  ramUsagePct: number;
  gpuLoadPct: number;
  diskUsagePct: number;
  cloudStoragePct: number;
  aiTokensUsedToday: number;
  renderQueueCapacityPct: number;
  uploadQueueCapacityPct: number;
  recommendation: 'INCREASE' | 'REDUCE' | 'MAINTAIN';
  notes: string;
}

// 5. Capital Allocation Plan Model
export interface CapitalAllocationPlan {
  totalCapitalUSD: number;
  renderingBudgetUSD: number;
  storageBudgetUSD: number;
  aiBudgetUSD: number;
  thumbnailBudgetUSD: number;
  voiceBudgetUSD: number;
  marketingBudgetUSD: number;
  reserveBudgetUSD: number;
  utilizationPercentage: number;
}

// 6. Risk Assessment Model
export interface RiskAssessmentItem {
  id: string;
  category: 'Revenue' | 'Audience' | 'Copyright' | 'Platform' | 'Competition' | 'AI Dependency' | 'Storage' | 'Compute';
  title: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  impactDescription: string;
  recommendedMitigation: string;
}

// 7. Executive Decision Model
export interface CEOExecutiveDecision {
  id: string;
  category: 'CONTENT' | 'BUDGET' | 'NICHE' | 'FORMAT' | 'RESOURCE' | 'GOVERNANCE';
  title: string;
  action: string;
  reason: string;
  expectedImpact: string;
  confidence: number;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  estimatedROI: string;
  createdAt: string;
}

// 8. Governance Log Model
export interface GovernanceLog {
  subsystem: string;
  status: 'HEALTHY' | 'WARNING' | 'CRITICAL';
  lastEvaluatedAt: string;
  explanation: string;
}

// 9. Executive Report Model
export interface CEOExecutiveReport {
  id: string;
  reportType: 'DAILY_BRIEF' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  generatedAt: string;
  healthScore: {
    overallScore: number;
    components: Record<string, number>;
  };
  missionStatusSummary: string;
  goalProgressSummary: string;
  okrSummary: string;
  topRisks: RiskAssessmentItem[];
  topOpportunities: string[];
  resourceAllocationNotes: string;
  strategicRecommendations: CEOExecutiveDecision[];
  version: number;
}
```
