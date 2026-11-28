import { StrategicInitiative, PortfolioScore, PortfolioRisk, PortfolioPerformance, PortfolioAllocation } from './portfolio-types';

/**
 * Calculates unified portfolio governance metrics and a master Portfolio Governance Score (0-100).
 *
 * K4 — TIDAK ADA skor karangan di file ini.
 * DULU: tanpa inisiatif aktif -> allocationAccuracy 100,
 * strategySuccessRate 100, riskManagement 100; tanpa performance ->
 * growthFactor 80 — sehingga portofolio kosong tampak sehat sempurna.
 * SEKARANG: tiap skor = null bila tidak ada data yang benar-benar
 * mengukurnya. Inisiatif tanpa alokasi TIDAK lagi dihitung 100
 * sempurna (dulu: "tidak ada alokasi = akurat"); ia dilewati, dan
 * bila tidak satu pun inisiatif punya alokasi -> null.
 * diversificationIndex tetap passthrough dari objek risiko input.
 */
export function calculatePortfolioScores(
  initiatives: StrategicInitiative[],
  allocations: PortfolioAllocation[],
  risks: PortfolioRisk,
  performances: PortfolioPerformance[]
): PortfolioScore {
  const activeKeys = initiatives.filter(i => i.status !== 'RETIRED' && i.status !== 'PAUSED');

  // 1. Allocation Accuracy: How closely active allocation weights match suggested ratios
  // — null bila tidak ada inisiatif aktif, atau tidak satu pun yang punya alokasi.
  let allocationAccuracySum = 0;
  let allocationMeasuredCount = 0;
  activeKeys.forEach(init => {
    const alloc = allocations.find(a => a.strategyId === init.strategyId);
    if (alloc) {
      const diff = Math.abs(alloc.currentBudgetWeight - alloc.recommendedBudgetWeight);
      // Accuracy is 100 - error delta
      allocationAccuracySum += Math.max(0, 100 - diff * 3);
      allocationMeasuredCount++;
    }
  });
  const allocationAccuracy: number | null = allocationMeasuredCount > 0
    ? Math.round(allocationAccuracySum / allocationMeasuredCount)
    : null;

  // 2. Diversification Index
  const diversificationIndex = risks.diversificationScore;

  // 3. Risk Management Containment Score: How well high-risk assets are kept in check
  // Initiatives with riskScore > 5 and budget weight > 20 are flagged as safety gaps.
  // — null bila tidak ada inisiatif aktif yang bisa dinilai (dulu: 100 karangan).
  let riskIncidents = 0;
  activeKeys.forEach(init => {
    if (init.riskScore > 5 && init.budgetWeight > 20) {
      riskIncidents++;
    }
  });
  const riskManagement: number | null = activeKeys.length > 0
    ? Math.max(0, 100 - riskIncidents * 20)
    : null;

  // 4. Strategy Success Rate - percentage of items achieving real lift >= expected lift
  // — null bila tidak ada inisiatif yang bisa dievaluasi (dulu: 100 karangan).
  let successCount = 0;
  const evaluatedSpecs = initiatives.filter(i => i.status !== 'RETIRED');
  evaluatedSpecs.forEach(init => {
    if (init.actualLift >= init.expectedLift) {
      successCount++;
    }
  });
  const strategySuccessRate: number | null = evaluatedSpecs.length > 0
    ? Math.round((successCount / evaluatedSpecs.length) * 100)
    : null;

  // 5. Portfolio Health - Weighted health index
  // Proportional balance of positive lifts, low concentration, and low risk
  // — null bila tidak ada performance yang bisa diukur (dulu: growthFactor 80 karangan).
  const growthFactor: number | null = performances.length > 0
    ? performances.reduce((sum, p) => sum + p.growthIndex, 0) / performances.length
    : null;

  const portfolioHealth: number | null = (growthFactor !== null && risks.portfolioRiskIndex !== null && diversificationIndex !== null)
    ? Math.min(100, Math.round(
        growthFactor * 0.35 +
        (100 - risks.portfolioRiskIndex) * 0.35 +
        diversificationIndex * 0.30
      ))
    : null;

  // 6. Unified Portfolio Governance Score (0-100)
  // — null bila salah satu komponennya null (tidak ada renormalisasi diam-diam).
  const overallGovernanceScore: number | null = (
    allocationAccuracy !== null &&
    portfolioHealth !== null &&
    riskManagement !== null &&
    strategySuccessRate !== null &&
    diversificationIndex !== null
  ) ? Math.min(100, Math.max(0, Math.round(
    allocationAccuracy * 0.20 +
    portfolioHealth * 0.30 +
    riskManagement * 0.20 +
    diversificationIndex * 0.15 +
    strategySuccessRate * 0.15
  ))) : null;

  return {
    id: `score-${Date.now()}`,
    allocationAccuracy,
    portfolioHealth,
    riskManagement,
    diversificationIndex,
    strategySuccessRate,
    overallGovernanceScore,
    timestamp: Date.now()
  };
}
