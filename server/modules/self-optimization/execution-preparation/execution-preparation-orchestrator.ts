import { generateDeploymentPackages, DeploymentPackage } from './deployment-package-generator.js';
import { evaluateDeploymentReadiness, ReadinessAssessments } from './readiness-assessment-engine.js';
import { forecastChangeImpact, ChangeImpactForecast } from './change-impact-forecast-engine.js';
import { generateRollbackPackage, RollbackPackage } from './rollback-package-generator.js';
import { classifyDeploymentRisk, RiskAnalysis } from './deployment-risk-classifier.js';
import { generateExecutionChecklist, DeploymentChecklist } from './execution-checklist-engine.js';
import { runReadinessWatchdogCheck, WatchdogFinding } from './deployment-readiness-watchdog.js';

export interface CompiledPackageOverview {
  package: DeploymentPackage;
  risk: RiskAnalysis;
  forecast: ChangeImpactForecast;
  rollback: RollbackPackage;
  checklist: DeploymentChecklist;
  watchdogFindings: WatchdogFinding[];
}

export interface CompleteExecutionPreparationReport {
  timestamp: string;
  readiness: ReadinessAssessments;
  packages: CompiledPackageOverview[];
  overallStatus: 'READINESS_VERIFIED' | 'ADVISORY_PENDING' | 'REJECTED';
}

export function compileExecutionPreparationReport(): CompleteExecutionPreparationReport {
  const readiness = evaluateDeploymentReadiness();
  const rawPackages = generateDeploymentPackages();

  const packages = rawPackages.map(pkg => {
    const risk = classifyDeploymentRisk(pkg.packageId, pkg.targetModules);
    const forecast = forecastChangeImpact(pkg.packageId);
    const rollback = generateRollbackPackage(pkg.packageId);
    const checklist = generateExecutionChecklist(pkg.packageId);
    const watchdogFindings = runReadinessWatchdogCheck(pkg.packageId, pkg.parameterDeltas);

    return {
      package: pkg,
      risk,
      forecast,
      rollback,
      checklist,
      watchdogFindings
    };
  });

  return {
    timestamp: new Date().toISOString(),
    readiness,
    packages,
    overallStatus: readiness.productionReadinessVerdict === 'READY' ? 'READINESS_VERIFIED' : 'ADVISORY_PENDING'
  };
}
