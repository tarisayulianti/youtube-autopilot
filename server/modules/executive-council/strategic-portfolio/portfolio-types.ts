export interface StrategicInitiative {
  strategyId: string;
  name: string;
  category: string;
  owner: string;
  confidence: number;      // 0-100 percentage
  expectedLift: number;    // 0-100 projected gain
  actualLift: number;      // 0-100 real performance gain
  budgetWeight: number;    // 0-100 allocation weight
  riskScore: number;       // 1-10 numerical risk (higher is riskier)
  strategicAlignment: number; // 0-100 alignment with constitutional doctrines
  status: 'ACTIVE' | 'PAUSED' | 'SCALED' | 'RETIRED';
  createdAt: number;
  updatedAt: number;
}

export interface PortfolioAllocation {
  id: string;
  strategyId: string;
  strategyName: string;
  allocationScore: number; // calculated as: (expectedLift * confidence * strategicAlignment) / riskScore (normalized or weighted)
  currentBudgetWeight: number;
  recommendedBudgetWeight: number;
  direction: 'INCREASE' | 'MAINTAIN' | 'REDUCE' | 'TERMINATE';
  recommendationReason: string;
  timestamp: number;
}

export interface PortfolioRisk {
  id: string;
  portfolioRiskIndex: number; // 0-100 scale overall portfolio risk
  diversificationScore: number; // 0-100 (higher = more diversified/safer)
  concentrationScore: number; // 0-100 (higher = highly concentrated/dangerous)
  strategicDependencyScore: number; // 0-100 (dependent on single channel or doctrine)
  timestamp: number;
}

export interface PortfolioPerformance {
  id: string;
  strategyId: string;
  strategyName: string;
  variancePct: number; // actualLift vs expectedLift variance
  efficiencyRatio: number; // lift per unit budget
  growthIndex: number; // 0-100 rating
  timestamp: number;
}

export interface PortfolioWatchdogEvent {
  id: string;
  type: 'OVER_ALLOCATION' | 'DUPLICATE_STRATEGY' | 'STRATEGY_CANNIBALIZATION' | 'CONFLICTING_CAMPAIGNS' | 'RESOURCE_CONCENTRATION' | 'COMPLIANT_RUN';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  remediationAction: string;
  resolved: boolean;
  timestamp: number;
}

export interface PortfolioScore {
  id: string;
  allocationAccuracy: number; // 0-100 accuracy of recommended versus enforced weights
  portfolioHealth: number;    // 0-100 index of the total portfolio safety & health
  riskManagement: number;     // 0-100 how well high risks are contained
  diversificationIndex: number; // 0-100 index mapping strategy count/categories spread
  strategySuccessRate: number;  // 0-100 % of initiatives achieving positive variance
  overallGovernanceScore: number; // 0-100 weighted summary index
  timestamp: number;
}

export interface StrategicPortfolioDB {
  strategic_portfolios: StrategicInitiative[];
  portfolio_allocations: PortfolioAllocation[];
  portfolio_risks: PortfolioRisk[];
  portfolio_performance: PortfolioPerformance[];
  portfolio_watchdog_events: PortfolioWatchdogEvent[];
  portfolio_scores: PortfolioScore[];
  lastWatchdogRun: number | null;
}
