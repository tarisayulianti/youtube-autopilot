export interface ROICampaignValidation {
  campaignId: string;
  name: string;
  projectedCostUSD: number;
  realizedCostUSD: number;
  projectedGainUSD: number;
  realizedGainUSD: number;
  projectedROIPct: number;
  realizedROIPct: number;
  accuracyScore: number; // 0-100% how close we got
}

export interface ROIGlobalValidationReport {
  projectedGlobalROIPct: number;
  realizedGlobalROIPct: number;
  roiAccuracyScore: number; // 0-100 scale
  totalProjectedGainUSD: number;
  totalRealizedGainUSD: number;
  campaigns: ROICampaignValidation[];
}

export function validateROIPerformance(): ROIGlobalValidationReport {
  const campaigns: ROICampaignValidation[] = [
    {
      campaignId: 'ROI-C1',
      name: 'Q1 Paywall Elasticity Run',
      projectedCostUSD: 12000,
      realizedCostUSD: 11800,
      projectedGainUSD: 48000,
      realizedGainUSD: 46200,
      projectedROIPct: 400,
      realizedROIPct: 391.5,
      accuracyScore: 97.8
    },
    {
      campaignId: 'ROI-C2',
      name: 'Ad Layout Dynamic Placement Cycle',
      projectedCostUSD: 5000,
      realizedCostUSD: 5200,
      projectedGainUSD: 18000,
      realizedGainUSD: 17500,
      projectedROIPct: 360,
      realizedROIPct: 336.5,
      accuracyScore: 93.4
    },
    {
      campaignId: 'ROI-C3',
      name: 'Tier 3 Notification Automation Phase',
      projectedCostUSD: 8000,
      realizedCostUSD: 7800,
      projectedGainUSD: 24000,
      realizedGainUSD: 25100,
      projectedROIPct: 300,
      realizedROIPct: 321.8,
      accuracyScore: 92.7 // overperformed, but still a deviation from projected
    }
  ];

  let totalProjectedCost = 0;
  let totalRealizedCost = 0;
  let totalProjectedGain = 0;
  let totalRealizedGain = 0;
  let sumAccuracy = 0;

  for (const camp of campaigns) {
    totalProjectedCost += camp.projectedCostUSD;
    totalRealizedCost += camp.realizedCostUSD;
    totalProjectedGain += camp.projectedGainUSD;
    totalRealizedGain += camp.realizedGainUSD;
    sumAccuracy += camp.accuracyScore;
  }

  const projectedGlobalROIPct = Number(((totalProjectedGain / totalProjectedCost) * 100).toFixed(1));
  const realizedGlobalROIPct = Number(((totalRealizedGain / totalRealizedCost) * 100).toFixed(1));
  
  // Calculate aggregate score
  const roiAccuracyScore = Math.round(sumAccuracy / campaigns.length);

  return {
    projectedGlobalROIPct,
    realizedGlobalROIPct,
    roiAccuracyScore,
    totalProjectedGainUSD: totalProjectedGain,
    totalRealizedGainUSD: totalRealizedGain,
    campaigns
  };
}
