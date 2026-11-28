export type DeploymentRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface RiskAnalysis {
  packageId: string;
  riskLevel: DeploymentRiskLevel;
  riskFactors: string[];
  safetyMitigations: string[];
}

export function classifyDeploymentRisk(packageId: string, targetModules: string[]): RiskAnalysis {
  const riskFactors: string[] = [];
  const safetyMitigations: string[] = [
    'Execute a simulated Sandbox dry-run first in M.8',
    'Generate mandatory automated rollback package before deploying'
  ];

  let riskLevel: DeploymentRiskLevel = 'LOW';

  if (targetModules.includes('M.9 Strategy Orchestrator') || targetModules.includes('M.12 Executive Approval Gate')) {
    riskLevel = 'HIGH';
    riskFactors.push('Modifies critical high-priority executive pipeline decision logic');
    safetyMitigations.push('Requires explicit Level 5 Human Administrator signature');
  } else if (targetModules.length > 1) {
    riskLevel = 'MEDIUM';
    riskFactors.push('Modifies cross-module variables across multiple system pipelines');
    safetyMitigations.push('Perform real-time drift check on active streams during deploy');
  } else {
    riskFactors.push('Minor parameter refinement within isolated model bounds');
  }

  return {
    packageId,
    riskLevel,
    riskFactors,
    safetyMitigations
  };
}
