import { getStrategicPortfolio, StrategicInitiative } from './portfolio-registry-engine.js';
import { prioritizeInitiatives, PrioritizedInitiative } from './portfolio-prioritization-engine.js';
import { calculatePortfolioHealth, PortfolioHealthReport } from './portfolio-health-engine.js';
import { analyzePortfolioDependencies, DependencyAnalysisReport } from './dependency-portfolio-engine.js';
import { projectPortfolioEvolution, ForecastHorizonData } from './portfolio-forecast-engine.js';
import { runPortfolioWatchdog, PortfolioWatchdogReport } from './portfolio-watchdog.js';

export interface CategoryANScorecard {
  portfolioCoverage: number | null;
  prioritizationQuality: number | null;
  portfolioHealth: number | null;
  dependencyIntegrity: number;
  governanceCompliance: number | null;
  compositeANScore: number | null;
}

export interface ExecutivePortfolioReport {
  timestamp: string;
  overallScore: number | null;
  initiatives: StrategicInitiative[];
  priorities: PrioritizedInitiative[];
  health: PortfolioHealthReport;
  dependencies: DependencyAnalysisReport;
  forecasts: ForecastHorizonData[];
  watchdog: PortfolioWatchdogReport;
  certification: {
    scorecard: CategoryANScorecard;
    verdict: 'APPROVED' | 'PROVISIONALLY_APPROVED' | 'RE-ALIGNMENT_REQUIRED' | 'BELUM_TERUKUR';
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
  // HONESTY: dulu tanpa inisiatif, nilainya 0 (0/1). Tanpa prioritas, null.
  const prioritizationQuality: number | null = priorities.length > 0 ? Math.round(
    priorities.reduce((sum, p) => sum + p.compositePriorityScore, 0) / priorities.length
  ) : null;

  // 3. Portfolio Health score directly from health-engine
  const portfolioHealth = health.overallHealthScore;

  // 4. Dependency Integrity: 100 - concentration risk penalties
  const dependencyIntegrity = Math.round((1 - dependencies.concentrationRiskRatio) * 100);

  // 5. Governance Compliance directly from health-engine compliance score
  const governanceCompliance = health.governanceScore;

  // HONESTY: dulu komposit selalu dihitung (null/0 ikut terkoersi jadi angka)
  // dan verdict selalu APPROVED/PROVISIONALLY_APPROVED. Bila salah satu
  // komponen kesehatan null, komposit null + verdict BELUM_TERUKUR.
  const compositeANScore: number | null = (
    portfolioCoverage !== null &&
    prioritizationQuality !== null &&
    portfolioHealth !== null &&
    governanceCompliance !== null
  ) ? Math.round((portfolioCoverage + prioritizationQuality + portfolioHealth + dependencyIntegrity + governanceCompliance) / 5) : null;

  const verdict: 'APPROVED' | 'PROVISIONALLY_APPROVED' | 'RE-ALIGNMENT_REQUIRED' | 'BELUM_TERUKUR' =
    compositeANScore === null ? 'BELUM_TERUKUR' : compositeANScore >= 90 ? 'APPROVED' : 'PROVISIONALLY_APPROVED';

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
