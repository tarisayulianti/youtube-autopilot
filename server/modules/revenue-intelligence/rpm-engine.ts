export interface RpmNicheAnalysis {
  niche: string;
  averageRpm: number;
  demandFactor: 'Low' | 'Medium' | 'High' | 'Premium';
  optimizedRpmProjected: number;
}

export interface RpmMetricsSummary {
  currentChannelRpm: number;
  projectedRpmMitigated: number;
  nicheSpread: RpmNicheAnalysis[];
  isRpmStable: boolean;
}

export function evaluateRpmYields(): RpmMetricsSummary {
  const currentChannelRpm = 8.85;
  const projectedRpmMitigated = 11.20; // with automated monetization slotting

  const nicheSpread: RpmNicheAnalysis[] = [
    { niche: 'System Architecture & Dev-Ops', averageRpm: 14.50, demandFactor: 'Premium', optimizedRpmProjected: 18.20 },
    { niche: 'AI Engineering & LLM APIs', averageRpm: 12.80, demandFactor: 'Premium', optimizedRpmProjected: 16.50 },
    { niche: 'Web Development & Client SPAs', averageRpm: 7.90, demandFactor: 'High', optimizedRpmProjected: 10.40 },
    { niche: 'Indie Hacking & Bootstrapping Logs', averageRpm: 5.50, demandFactor: 'Medium', optimizedRpmProjected: 7.80 }
  ];

  const isRpmStable = currentChannelRpm >= 7.5;

  return {
    currentChannelRpm,
    projectedRpmMitigated,
    nicheSpread,
    isRpmStable
  };
}
