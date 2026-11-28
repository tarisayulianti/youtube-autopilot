export interface EpochConfidenceInfo {
  epochIndex: number;
  dateStr: string;
  category: 'REVENUE' | 'MEMORY' | 'PORTFOLIO' | 'EXPERIMENTATION';
  historicalScore: number;  // Confidence score (0 to 100)
  calibratedScore: number;  // Calibrated score considering watchdog restrictions
  sampleSize: number;
}

export function evaluateConfidenceEvolution(): EpochConfidenceInfo[] {
  // Passively models historical epochs spanning June 2026
  return [
    {
      epochIndex: 1,
      dateStr: '2026-06-01',
      category: 'REVENUE',
      historicalScore: 72,
      calibratedScore: 70,
      sampleSize: 10
    },
    {
      epochIndex: 2,
      dateStr: '2026-06-07',
      category: 'REVENUE',
      historicalScore: 81,
      calibratedScore: 79,
      sampleSize: 18
    },
    {
      epochIndex: 3,
      dateStr: '2026-06-14',
      category: 'REVENUE',
      historicalScore: 92,
      calibratedScore: 91,
      sampleSize: 25
    },
    {
      epochIndex: 1,
      dateStr: '2026-06-01',
      category: 'MEMORY',
      historicalScore: 68,
      calibratedScore: 66,
      sampleSize: 12
    },
    {
      epochIndex: 2,
      dateStr: '2026-06-07',
      category: 'MEMORY',
      historicalScore: 78,
      calibratedScore: 77,
      sampleSize: 20
    },
    {
      epochIndex: 3,
      dateStr: '2026-06-14',
      category: 'MEMORY',
      historicalScore: 95,
      calibratedScore: 94,
      sampleSize: 31
    },
    {
      epochIndex: 1,
      dateStr: '2026-06-01',
      category: 'PORTFOLIO',
      historicalScore: 75,
      calibratedScore: 72,
      sampleSize: 8
    },
    {
      epochIndex: 2,
      dateStr: '2026-06-07',
      category: 'PORTFOLIO',
      historicalScore: 83,
      calibratedScore: 80,
      sampleSize: 15
    },
    {
      epochIndex: 3,
      dateStr: '2026-06-14',
      category: 'PORTFOLIO',
      historicalScore: 89,
      calibratedScore: 88,
      sampleSize: 22
    }
  ];
}
