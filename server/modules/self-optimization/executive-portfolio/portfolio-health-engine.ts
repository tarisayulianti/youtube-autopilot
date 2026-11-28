import { StrategicInitiative } from './portfolio-registry-engine.js';

export interface PortfolioHealthReport {
  overallHealthScore: number | null; // 0 - 100, null bila tidak ada inisiatif
  diversificationScore: number | null;
  governanceScore: number | null;
  executionReadinessScore: number | null;
  categoryDistribution: { category: string; count: number; percentage: number }[];
  complexityDistribution: { complexity: string; count: number }[];
  riskRating: 'LOW' | 'MEDIUM' | 'HIGH' | null; // null bila tidak ada inisiatif
}

export function calculatePortfolioHealth(initiatives: StrategicInitiative[]): PortfolioHealthReport {
  if (initiatives.length === 0) {
    // HONESTY: dulu portofolio kosong diberi skor 0 semua + riskRating 'LOW'
    // ("kosong = aman"). Tanpa inisiatif, tidak ada yang bisa diukur — null.
    return {
      overallHealthScore: null,
      diversificationScore: null,
      governanceScore: null,
      executionReadinessScore: null,
      categoryDistribution: [],
      complexityDistribution: [],
      riskRating: null
    };
  }

  // 1. Diversification Score
  // Max possible categories is 5. We calculate how many categories are represented.
  const uniqueCategories = new Set(initiatives.map(i => i.category));
  const diversificationScore = Math.min(100, Math.round((uniqueCategories.size / 5) * 100));

  // 2. Governance Score
  const compliantCount = initiatives.filter(i => i.governanceCompliance).length;
  const governanceScore = Math.round((compliantCount / initiatives.length) * 100);

  // 3. Execution Readiness Score
  // READY statuses are COMPLETED, IN_FLIGHT, APPROVED.
  // PENDING statuses are PROPOSED, HOLD.
  const readyStatuses = ['COMPLETED', 'IN_FLIGHT', 'APPROVED'];
  const readyCount = initiatives.filter(i => readyStatuses.includes(i.status)).length;
  const executionReadinessScore = Math.round((readyCount / initiatives.length) * 100);

  // Category Distribution
  const categoryCounts: { [key: string]: number } = {};
  initiatives.forEach(i => {
    categoryCounts[i.category] = (categoryCounts[i.category] || 0) + 1;
  });
  const categoryDistribution = Object.keys(categoryCounts).map(cat => ({
    category: cat,
    count: categoryCounts[cat],
    percentage: Math.round((categoryCounts[cat] / initiatives.length) * 100)
  }));

  // Complexity Distribution
  const complexityCounts: { [key: string]: number } = { LOW: 0, MEDIUM: 0, HIGH: 0 };
  initiatives.forEach(i => {
    complexityCounts[i.complexity] = (complexityCounts[i.complexity] || 0) + 1;
  });
  const complexityDistribution = Object.keys(complexityCounts).map(comp => ({
    complexity: comp,
    count: complexityCounts[comp]
  }));

  // Risk Rating based on complexity and governance
  const highComplexityCount = complexityCounts['HIGH'] || 0;
  const highComplexityRatio = highComplexityCount / initiatives.length;

  let riskRating: 'LOW' | 'MEDIUM' | 'HIGH' = 'MEDIUM';
  if (highComplexityRatio > 0.4 || governanceScore < 80) {
    riskRating = 'HIGH';
  } else if (highComplexityRatio < 0.2 && governanceScore >= 95) {
    riskRating = 'LOW';
  }

  // Overall health is weighted sum
  const overallHealthScore = Math.round(
    diversificationScore * 0.3 +
    governanceScore * 0.4 +
    executionReadinessScore * 0.3
  );

  return {
    overallHealthScore,
    diversificationScore,
    governanceScore,
    executionReadinessScore,
    categoryDistribution,
    complexityDistribution,
    riskRating
  };
}
