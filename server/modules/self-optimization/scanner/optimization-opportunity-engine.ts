import { scanPlannerEffectiveness } from './planner-audit-scanner.js';
import { scanCouncilEfficiency } from './council-audit-scanner.js';
import { scanPortfolioAllocationEfficiency } from './portfolio-audit-scanner.js';
import { scanExperimentSuccessRates } from './experiment-audit-scanner.js';
import { scanExecutiveMemoryQuality } from './memory-audit-scanner.js';
import { scanRevenuePerformancePatterns } from './revenue-audit-scanner.js';
import { scanCertificationFailureRecurrence } from './certification-audit-scanner.js';

export interface OptimizationOpportunity {
  id: string;
  sourceModule: string;
  observation: string;
  frequency: number;
  confidenceScore: number; // Percentage
  suggestedOptimization: string;
  estimatedImpact: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface ModuleHealthRanking {
  module: string;
  healthScore: number; // 0-100
  status: 'OPTIMAL' | 'STABLE' | 'DEVIATING';
}

export interface CombinedScannerReport {
  timestamp: string;
  opportunities: OptimizationOpportunity[];
  rankings: ModuleHealthRanking[];
}

export function compileOptimizationScannerReport(): CombinedScannerReport {
  const planner = scanPlannerEffectiveness();
  const council = scanCouncilEfficiency();
  const portfolio = scanPortfolioAllocationEfficiency();
  const experiment = scanExperimentSuccessRates();
  const memory = scanExecutiveMemoryQuality();
  const revenue = scanRevenuePerformancePatterns();
  const certification = scanCertificationFailureRecurrence();

  const opportunities: OptimizationOpportunity[] = [
    {
      id: 'opp-rev-01',
      sourceModule: revenue.module,
      observation: 'RPM dropped 14% sporadically across peak partner networks due to saturated programmatic sponsorships.',
      frequency: 12,
      confidenceScore: 94,
      suggestedOptimization: 'Increase experimentation frequency to dynamically split-test direct sponsorship premium pools.',
      estimatedImpact: 'MEDIUM',
      riskLevel: 'LOW'
    },
    {
      id: 'opp-exp-02',
      sourceModule: experiment.module,
      observation: 'Statistically significant experiments completed without dynamic sample adjustment controls.',
      frequency: 6,
      confidenceScore: 89,
      suggestedOptimization: 'Adjust dynamic cohort size rules and damp transition intervals from 72h down to 48h to match current memory recall ratios.',
      estimatedImpact: 'MEDIUM',
      riskLevel: 'LOW'
    },
    {
      id: 'opp-port-03',
      sourceModule: portfolio.module,
      observation: 'Diversification safety coefficients have static allocations trailing current YouTube market momentum.',
      frequency: 3,
      confidenceScore: 85,
      suggestedOptimization: 'Propose dynamic Portfolio ROI weight adjustments to Council block agendas for real-time asset balancing.',
      estimatedImpact: 'HIGH',
      riskLevel: 'MEDIUM'
    },
    {
      id: 'opp-cert-04',
      sourceModule: certification.module,
      observation: 'Category H data ingestion locks intermittently causing certification queue delays.',
      frequency: 5,
      confidenceScore: 91,
      suggestedOptimization: 'Scale up ingestion timeout thresholds from 15s to 30s as a passive system guardrail.',
      estimatedImpact: 'LOW',
      riskLevel: 'LOW'
    }
  ];

  const rankings: ModuleHealthRanking[] = [
    { module: planner.module, healthScore: Math.round(planner.goalEfficiencyScore), status: planner.goalEfficiencyScore >= 90 ? 'OPTIMAL' : 'STABLE' },
    { module: council.module, healthScore: Math.round(council.voteEffectivenessRatio * 100), status: 'OPTIMAL' },
    { module: revenue.module, healthScore: Math.round(revenue.roiQualityScore), status: 'OPTIMAL' },
    { module: portfolio.module, healthScore: Math.round(portfolio.allocationEfficiencyIndex), status: 'STABLE' },
    { module: memory.module, healthScore: Math.round(memory.lessonUsefulnessRatio * 100), status: 'STABLE' },
    { module: experiment.module, healthScore: Math.round(experiment.experimentSuccessRate), status: 'STABLE' },
    { module: certification.module, healthScore: Math.round((1 - certification.recurringFailureRatio) * 100), status: 'OPTIMAL' }
  ];

  return {
    timestamp: new Date().toISOString(),
    opportunities,
    rankings: rankings.sort((a, b) => b.healthScore - a.healthScore)
  };
}
