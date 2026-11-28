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
  portfolioRiskIndex: number | null; // 0-100 scale overall portfolio risk, null bila tanpa inisiatif/bobot
  diversificationScore: number | null; // 0-100 (higher = more diversified/safer), null bila tanpa inisiatif
  concentrationScore: number | null; // 0-100 (higher = highly concentrated/dangerous), null bila tanpa inisiatif
  strategicDependencyScore: number | null; // 0-100 (dependent on single channel or doctrine), null bila tanpa inisiatif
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
  // K4 — null = "belum ada data yang benar-benar mengukur skor ini".
  // Tanpa inisiatif aktif / tanpa performance -> null (dulu:
  // allocationAccuracy 100, strategySuccessRate 100, growthFactor 80
  // karangan). diversificationIndex tetap passthrough dari objek risiko
  // yang diberikan caller, kini juga null bila risikonya null.
  allocationAccuracy: number | null; // 0-100 accuracy of recommended versus enforced weights
  portfolioHealth: number | null;    // 0-100 index of the total portfolio safety & health
  riskManagement: number | null;     // 0-100 how well high risks are contained
  diversificationIndex: number | null; // 0-100 index mapping strategy count/categories spread, null bila tanpa inisiatif
  strategySuccessRate: number | null;  // 0-100 % of initiatives achieving positive variance
  overallGovernanceScore: number | null; // 0-100 weighted summary index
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
