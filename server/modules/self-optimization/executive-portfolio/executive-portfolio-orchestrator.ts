import { getStrategicPortfolio, StrategicInitiative } from './portfolio-registry-engine.js';
import { prioritizeInitiatives, PrioritizedInitiative } from './portfolio-prioritization-engine.js';
import { calculatePortfolioHealth, PortfolioHealthReport } from './portfolio-health-engine.js';
import { analyzePortfolioDependencies, DependencyAnalysisReport } from './dependency-portfolio-engine.js';
import { projectPortfolioEvolution, ForecastHorizonData } from './portfolio-forecast-engine.js';
import { runPortfolioWatchdog, PortfolioWatchdogReport } from './portfolio-watchdog.js';

export interface CategoryANScorecard {
  portfolioCoverage: number;
  prioritizationQuality: number;
  portfolioHealth: number;
  dependencyIntegrity: number;
  governanceCompliance: number;
  compositeANScore: number;
}

export interface ExecutivePortfolioReport {
  timestamp: string;
  overallScore: number;
  initiatives: StrategicInitiative[];
  priorities: PrioritizedInitiative[];
  health: PortfolioHealthReport;
  dependencies: DependencyAnalysisReport;
  forecasts: ForecastHorizonData[];
  watchdog: PortfolioWatchdogReport;
  certification: {
    scorecard: CategoryANScorecard;
    verdict: 'APPROVED' | 'PROVISIONALLY_APPROVED' | 'RE-ALIGNMENT_REQUIRED';
  };
}

export function compileExecutivePortfolioReport(): ExecutivePortfolioReport {
  const initiatives = getStrategicPortfolio();
  const priorities = prioritizeInitiatives(initiatives);
  const health = calculatePortfolioHealth(initiatives);
  const dependencyIds = initiatives.map(i => i.initiativeId);
  const dependencies = analyzePortfolioDependencies(dependencyIds);
  const forecasts = projectPortfolioEvolution(initiatives.length);
  const watchdog = runPortfolioWatchdog(initiatives, dependencies);

  // Category AN Metrics calculation:
  // 1. Portfolio Coverage: How well we span the categories
  const portfolioCoverage = health.diversificationScore;

  // 2. Prioritization Quality: Average priority score of top elements
  const prioritizationQuality = Math.round(
    priorities.reduce((sum, p) => sum + p.compositePriorityScore, 0) / Math.max(1, priorities.length)
  );

  // 3. Portfolio Health score directly from health-engine
  const portfolioHealth = health.overallHealthScore;

  // 4. Dependency Integrity: 100 - concentration risk penalties
  const dependencyIntegrity = Math.round((1 - dependencies.concentrationRiskRatio) * 100);

  // 5. Governance Compliance directly from health-engine compliance score
  const governanceCompliance = health.governanceScore;

  const sum = portfolioCoverage + prioritizationQuality + portfolioHealth + dependencyIntegrity + governanceCompliance;
  const compositeANScore = Math.round(sum / 5);

  const verdict = compositeANScore >= 90 ? 'APPROVED' : 'PROVISIONALLY_APPROVED';

  return {
    timestamp: new Date().toISOString(),
    overallScore: compositeANScore,
    initiatives,
    priorities,
    health,
    dependencies,
    forecasts,
    watchdog,
    certification: {
      scorecard: {
        portfolioCoverage,
        prioritizationQuality,
        portfolioHealth,
        dependencyIntegrity,
        governanceCompliance,
        compositeANScore
      },
      verdict
    }
  };
}
