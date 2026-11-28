import { PortfolioAnalysis } from './strategy-db.js';

export function analyzePortfolioAllocation(): PortfolioAnalysis {
  return {
    categories: [
      { name: 'Evergreen Tech & AI Tutorials', percentage: 45, riskLevel: 'Low', expectedReturnUSD: 8500.00 },
      { name: 'High-RPM Enterprise SaaS Analysis', percentage: 25, riskLevel: 'Medium', expectedReturnUSD: 6200.00 },
      { name: 'Shorts Funnel / Viral Hooks', percentage: 20, riskLevel: 'Medium', expectedReturnUSD: 1800.00 },
      { name: 'Experimental Emerging AI Models', percentage: 10, riskLevel: 'High', expectedReturnUSD: 3500.00 }
    ],
    overallRiskScore: 32, // Low-to-moderate risk
    diversificationScore: 88, // Highly diversified across formats & monetization profiles
    portfolioHealth: 'EXCELLENT'
  };
}
