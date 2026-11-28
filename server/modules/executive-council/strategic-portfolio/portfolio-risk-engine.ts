import { StrategicInitiative, PortfolioRisk } from './portfolio-types';

/**
 * Portfolio Risk Engine
 * Analyzes diversification, concentration, dependencies, and overall risk levels across registered initiatives.
 */
export function calculatePortfolioRisk(initiatives: StrategicInitiative[]): PortfolioRisk {
  const active = initiatives.filter(s => s.status !== 'RETIRED');
  
  if (active.length === 0) {
    // HONESTY: dulu portofolio kosong dinilai "sempurna" (diversifikasi 100,
    // konsentrasi 0, dependensi 0, risiko 0). Tanpa inisiatif, tidak ada yang
    // bisa diukur — semua null.
    return {
      id: `risk-eval-${Date.now()}`,
      portfolioRiskIndex: null,
      diversificationScore: null,
      concentrationScore: null,
      strategicDependencyScore: null,
      timestamp: Date.now()
    };
  }

  // 1. Concentration Score - using normalized Herfindahl-Hirschman Index (HHI)
  // Sum of squared budget weights. Max HHI is 10000 (all budget in one).
  const sumSquaredWeights = active.reduce((sum, s) => sum + Math.pow(s.budgetWeight, 2), 0);
  const concentrationScore = Math.min(100, Math.round((sumSquaredWeights / 10000) * 100));

  // 2. Diversification Score - Inverse of concentration plus category diversity bonus
  const uniqueCategories = new Set(active.map(s => s.category)).size;
  const rawDiversity = 100 - concentrationScore;
  const categoryBonus = Math.min(20, uniqueCategories * 4);
  const diversificationScore = Math.min(100, Math.round(rawDiversity + categoryBonus));

  // 3. Strategic Dependency Score
  // Calculated based on concentration in a single category, or dependency on a single owner (e.g. Learning Brain)
  const categoryAllocations: Record<string, number> = {};
  active.forEach(s => {
    categoryAllocations[s.category] = (categoryAllocations[s.category] || 0) + s.budgetWeight;
  });

  const maxCategoryWeight = Math.max(...Object.values(categoryAllocations), 0);
  // If a single category holds massive budget, dependency index is很高
  const strategicDependencyScore = Math.min(100, Math.round((maxCategoryWeight / 100) * 80 + (active.length <= 2 ? 20 : 0)));

  // 4. Portfolio Risk Index - Sum of (weight * riskScore) normalized
  const totalWeight = active.reduce((sum, s) => sum + s.budgetWeight, 0);
  const weightedRiskSum = active.reduce((sum, s) => sum + (s.budgetWeight * s.riskScore), 0);
  // HONESTY: dulu bila totalWeight 0, risiko default 3 (karangan). Tanpa bobot,
  // indeks risiko tidak bisa dihitung — null.
  const rawWeightedRisk: number | null = totalWeight > 0 ? (weightedRiskSum / totalWeight) : null;

  // Map 1-10 risk scale to 0-100 risk index
  let portfolioRiskIndex: number | null = rawWeightedRisk === null
    ? null
    : Math.min(100, Math.round(rawWeightedRisk * 10));

  // Add dependency penalties
  if (portfolioRiskIndex !== null && strategicDependencyScore > 70) {
    portfolioRiskIndex = Math.min(100, portfolioRiskIndex + 5);
  }

  return {
    id: `risk-${Date.now()}`,
    portfolioRiskIndex,
    diversificationScore,
    concentrationScore,
    strategicDependencyScore,
    timestamp: Date.now()
  };
}
