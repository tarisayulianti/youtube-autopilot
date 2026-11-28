import { getKPIRegistry } from './executive-kpi-registry-engine.js';
import { calculateExecutiveKPISummaries } from './kpi-aggregation-engine.js';

export interface DepartmentScorecard {
  departmentName: string;
  score: number; // 0 - 100
  status: 'OPTIMAL' | 'STABLE' | 'DEGRADED';
  keyMetric: string;
}

export interface ExecutiveScorecard {
  globalExecutiveScore: number; // 0 - 100
  portfolioScore: number; // 0 - 100
  initiativeScore: number; // 0 - 100
  departmentScorecards: DepartmentScorecard[];
}

export function computeExecutiveScorecards(): ExecutiveScorecard {
  const kpis = getKPIRegistry();
  const summaries = calculateExecutiveKPISummaries();

  // 1. Compute Department Scorecards
  // - Growth & Revenue Optimization (M.25 & M.26 revenue metrics)
  // - Finance & Infrastructure (Cost metrics)
  // - Risk & Governance (Compliance & Security)
  // - Engineering & Operations (Performance & Latency)

  const revKPIs = kpis.filter(k => k.domain === 'REVENUE');
  const revScore = Math.round((revKPIs.reduce((sum, k) => sum + (k.currentValue / k.targetValue), 0) / Math.max(1, revKPIs.length)) * 100);

  const costKPIs = kpis.filter(k => k.domain === 'COST');
  const costScore = Math.round((costKPIs.reduce((sum, k) => sum + (k.currentValue / k.targetValue), 0) / Math.max(1, costKPIs.length)) * 100);

  const govKPIs = kpis.filter(k => k.domain === 'GOVERNANCE' || k.domain === 'SECURITY');
  const govScore = Math.round((govKPIs.reduce((sum, k) => sum + (k.currentValue / k.targetValue), 0) / Math.max(1, govKPIs.length)) * 100);

  const opKPIs = kpis.filter(k => k.domain === 'PERFORMANCE' || k.domain === 'LATENCY');
  const opScore = Math.round(
    (opKPIs.reduce((sum, k) => {
      if (k.domain === 'LATENCY') {
        return sum + (k.targetValue / k.currentValue);
      }
      return sum + (k.currentValue / k.targetValue);
    }, 0) / Math.max(1, opKPIs.length)) * 100
  );

  const departmentScorecards: DepartmentScorecard[] = [
    {
      departmentName: 'Strategic Business Development (Revenue)',
      score: Math.min(100, Math.max(0, revScore)),
      status: revScore >= 90 ? 'OPTIMAL' : revScore >= 75 ? 'STABLE' : 'DEGRADED',
      keyMetric: `Subscription Lift: ${kpis.find(k => k.kpiId === 'KPI-REV-01')?.currentValue}%`
    },
    {
      departmentName: 'Financial Control & Cloud Infrastructure',
      score: Math.min(100, Math.max(0, costScore)),
      status: costScore >= 90 ? 'OPTIMAL' : costScore >= 75 ? 'STABLE' : 'DEGRADED',
      keyMetric: `Server Savings: USD ${kpis.find(k => k.kpiId === 'KPI-CST-01')?.currentValue}`
    },
    {
      departmentName: 'Corporate Compliance, Risk, and Security',
      score: Math.min(100, Math.max(0, govScore)),
      status: govScore >= 90 ? 'OPTIMAL' : govScore >= 75 ? 'STABLE' : 'DEGRADED',
      keyMetric: `Human Certification: ${kpis.find(k => k.kpiId === 'KPI-GOV-01')?.currentValue}%`
    },
    {
      departmentName: 'Engineering Operations (Latency & Delivery)',
      score: Math.min(100, Math.max(0, opScore)),
      status: opScore >= 90 ? 'OPTIMAL' : opScore >= 75 ? 'STABLE' : 'DEGRADED',
      keyMetric: `Pipeline Speed: ${kpis.find(k => k.kpiId === 'KPI-PRF-01')?.currentValue}x`
    }
  ];

  // 2. Initiative Score: Represents the aggregate readiness and delivery of active M.28 initiatives
  // Calculated dynamically: average of performance KPIs in our registry
  const perfKPIs = kpis.filter(k => k.domain === 'PERFORMANCE');
  const initiativeScore = Math.min(100, Math.round(
    (perfKPIs.reduce((sum, k) => sum + (k.currentValue / k.targetValue), 0) / Math.max(1, perfKPIs.length)) * 100
  ));

  // 3. Portfolio Score: overall balance of multi-objective weights
  const portfolioScore = Math.min(100, Math.round((summaries.overallPerformance * 0.4) + (summaries.operationalEfficiency * 0.3) + (summaries.governanceScore * 0.3)));

  // 4. Global Executive Score: Average of department indices
  const globalExecutiveScore = Math.round(departmentScorecards.reduce((sum, d) => sum + d.score, 0) / departmentScorecards.length);

  return {
    globalExecutiveScore,
    portfolioScore,
    initiativeScore,
    departmentScorecards
  };
}
