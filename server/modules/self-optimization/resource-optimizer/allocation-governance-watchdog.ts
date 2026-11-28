import { SimulationResult, SimulatedAllocation } from './allocation-simulator-engine.js';
import { getCompetingInitiatives } from './resource-registry-engine.js';

export interface GovernanceConstraint {
  id: string;
  name: string;
  description: string;
  status: 'PASSED' | 'FAILED' | 'WARNING';
}

export interface GovernanceReport {
  governanceScore: number; // 0 - 100
  constraints: GovernanceConstraint[];
  reconciliationActions: string[];
}

export function auditAllocationGovernance(simResult: SimulationResult): GovernanceReport {
  const initiatives = getCompetingInitiatives();
  const constraints: GovernanceConstraint[] = [];
  const reconciliationActions: string[] = [];

  let passedCount = 0;

  // 1. Check MAXIMUM_RISK_LIMIT: High risk initiatives (>0.3 riskFactor) shouldn't consume more than 40% of allocated budget.
  const highRiskAllocations = simResult.allocations.filter(a => {
    const orig = initiatives.find(o => o.initiativeId === a.initiativeId);
    return orig && orig.riskFactor > 0.3;
  });
  const highRiskBudget = highRiskAllocations.reduce((sum, a) => sum + a.allocatedBudget, 0);
  const riskRatio = simResult.totalBudgetAllocated > 0 ? highRiskBudget / simResult.totalBudgetAllocated : 0;

  if (riskRatio > 0.4) {
    constraints.push({
      id: 'GOV-RISK-01',
      name: 'High-Risk Capital Constraint',
      description: `High-risk initiatives consume ${(riskRatio * 100).toFixed(1)}% of budget (threshold is max 40.0%).`,
      status: 'FAILED'
    });
    reconciliationActions.push('Reduce funding for high-risk projects like INIT-SIM-10 or move them to active sandbox validation.');
  } else if (riskRatio > 0.25) {
    constraints.push({
      id: 'GOV-RISK-01',
      name: 'High-Risk Capital Constraint',
      description: `High-risk initiatives consume ${(riskRatio * 100).toFixed(1)}% of budget (close to warning limit of 25.0%).`,
      status: 'WARNING'
    });
    reconciliationActions.push('Monitor risk telemetry of active pricing loops to ensure early detection triggers remain live.');
    passedCount += 1;
  } else {
    constraints.push({
      id: 'GOV-RISK-01',
      name: 'High-Risk Capital Constraint',
      description: `High-risk initiatives consume ${(riskRatio * 100).toFixed(1)}% of budget (well within safe limit).`,
      status: 'PASSED'
    });
    passedCount += 1;
  }

  // 2. Check ALIGNMENT_KPI: Initiatives under 80 ROI should not consume premium Senior Engineering FTE hours if higher ROI ones are deferred.
  const lowRoiAllocated = simResult.allocations.filter(a => {
    const orig = initiatives.find(o => o.initiativeId === a.initiativeId);
    return orig && orig.roiScore < 80 && a.allocatedEngineeringFTE > 0;
  });

  const highRoiDeferred = simResult.allocations.filter(a => {
    const orig = initiatives.find(o => o.initiativeId === a.initiativeId);
    return orig && orig.roiScore >= 85 && (a.status === 'UNFUNDED' || a.status === 'DEFERRED');
  });

  if (lowRoiAllocated.length > 0 && highRoiDeferred.length > 0) {
    constraints.push({
      id: 'GOV-ALIGN-02',
      name: 'ROI-FTE Alignment Safeguard',
      description: `${lowRoiAllocated.length} lower-priority initiatives allocated senior engineering hours while higher-ROI projects are deferred.`,
      status: 'FAILED'
    });
    reconciliationActions.push('Reallocate senior systems engineers from coupon/sandbox abuse tasks to core pricing/churn predictor loops.');
  } else {
    constraints.push({
      id: 'GOV-ALIGN-02',
      name: 'ROI-FTE Alignment Safeguard',
      description: 'Senior systems engineering capacity is properly aligned to maximize high-ROI initiative outcomes.',
      status: 'PASSED'
    });
    passedCount += 1;
  }

  // 3. Check CRITICAL_PATH_SAFETY: The highest ROI project must be funded at >= 90% of requests.
  const highestRoiInit = [...initiatives].sort((a, b) => b.roiScore - a.roiScore)[0];
  const highestRoiAlloc = simResult.allocations.find(a => a.initiativeId === highestRoiInit?.initiativeId);
  const highestRoiRatio = highestRoiAlloc && highestRoiInit 
    ? highestRoiAlloc.allocatedBudget / highestRoiInit.requestedBudget 
    : 0;

  if (highestRoiRatio < 0.9) {
    constraints.push({
      id: 'GOV-PATH-03',
      name: 'Critical Path Priority Shield',
      description: `Highest-value project (${highestRoiInit?.name}) receives only ${(highestRoiRatio * 100).toFixed(1)}% of requested funding.`,
      status: 'FAILED'
    });
    reconciliationActions.push(`Mandatorily allocate $${(highestRoiInit?.requestedBudget * 0.9).toLocaleString()} to protect critical pricing loop delivery.`);
  } else {
    constraints.push({
      id: 'GOV-PATH-03',
      name: 'Critical Path Priority Shield',
      description: `Highest-value project (${highestRoiInit?.name}) is protected and funded at ${(highestRoiRatio * 100).toFixed(1)}%.`,
      status: 'PASSED'
    });
    passedCount += 1;
  }

  const governanceScore = Math.round((passedCount / 3) * 100);

  return {
    governanceScore,
    constraints,
    reconciliationActions
  };
}
