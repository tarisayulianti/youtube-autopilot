import { getRevenueDB } from './revenue-db.js';

export interface AttributionSector {
  attributionSource: string;
  attributedWeightUsd: number;
  percentageContribution: number;
}

export function performAttributionAudit(): AttributionSector[] {
  const db = getRevenueDB();
  const attributionMap: Record<string, number> = {};
  
  db.records.forEach(r => {
    attributionMap[r.attributionSource] = (attributionMap[r.attributionSource] || 0) + r.amountUsd;
  });

  const totalRecordsAmount = Object.values(attributionMap).reduce((s, v) => s + v, 0);

  const sectors: AttributionSector[] = Object.entries(attributionMap).map(([source, amt]) => {
    return {
      attributionSource: source,
      attributedWeightUsd: Math.round(amt),
      percentageContribution: totalRecordsAmount > 0 ? parseFloat(((amt / totalRecordsAmount) * 100).toFixed(1)) : 0
    };
  });

  // Sort by highest contribution first and slice top 5
  return sectors.sort((a, b) => b.attributedWeightUsd - a.attributedWeightUsd).slice(0, 5);
}
