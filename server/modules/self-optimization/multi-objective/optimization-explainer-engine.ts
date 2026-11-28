export interface OptimizationExplanation {
  candidateId: string;
  primaryAdvantage: string;
  tradeoffWarning: string;
  humanRecommendationVerdict: string;
  mathematicalJustification: string;
}

export function generateOptimizationExplanations(): OptimizationExplanation[] {
  return [
    {
      candidateId: 'CAND-MO-01',
      primaryAdvantage: 'Maximizes gross revenue trajectory by extracting maximum consumer willingness-to-pay margins.',
      tradeoffWarning: 'Risk score escalates by 12.4% and customer retention declines by up to 5.8% due to high-frequency pricing iterations.',
      humanRecommendationVerdict: 'Do not utilize under standard conditions. Deploy only during high-volume sales seasons with active supervisor overrides.',
      mathematicalJustification: 'Achieves a maximum OBJ-REV score of 96.2, but drops retention to 82.4%—violating our baseline long-term safe margin of 85.0%.'
    },
    {
      candidateId: 'CAND-MO-02',
      primaryAdvantage: 'Maintains optimal compromise across all objectives with low volatility and high convergence safety.',
      tradeoffWarning: 'Sacrifices approximately 9.4% in immediate revenue potential compared to the Aggressive Growth candidate.',
      humanRecommendationVerdict: 'Highly recommended for default deployment. Preserves system convergence bounds while delivering healthy margins.',
      mathematicalJustification: 'Maintains a composite compromise satisfaction index of 92%, while restricting vulnerability risk below the 10.0% threshold.'
    },
    {
      candidateId: 'CAND-MO-03',
      primaryAdvantage: 'Protects the system perimeter with minimal vulnerability risk (6.8%) and lowest monthly compute overhead.',
      tradeoffWarning: 'Slows conversion improvements by disabling dynamic tuning elasticity multipliers entirely.',
      humanRecommendationVerdict: 'Ideal during server maintenance windows, security investigations, or periods of high market instability.',
      mathematicalJustification: 'Reduces cost to 28.5k$/mo, but drops revenue index score to 72.0—the lowest non-dominated option on the Pareto frontier.'
    },
    {
      candidateId: 'CAND-MO-04',
      primaryAdvantage: 'None. This solution is Pareto-dominated and inefficient.',
      tradeoffWarning: 'Exhibits poor cost efficiency and higher risk boundaries compared to all other options.',
      humanRecommendationVerdict: 'Do not deploy. Infeasible configuration.',
      mathematicalJustification: 'Dominated in all 6 dimensions by CAND-MO-02. Retention is 11.2% lower while cost is 10k$/mo higher.'
    }
  ];
}
