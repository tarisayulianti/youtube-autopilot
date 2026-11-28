import { CEOOKR, getOKRs, saveOKR } from './executive-db.js';

export function evaluateOKRs(): CEOOKR[] {
  const existing = getOKRs();
  if (existing.length > 0) {
    return existing;
  }

  const defaultOKRs: CEOOKR[] = [
    {
      id: 'okr-1',
      quarter: 'Q3 2026',
      objectiveTitle: 'Maximize Channel Revenue & Top-Line Margin Expansion',
      keyResults: [
        { title: 'Monthly Revenue +40%', target: '$10,000 USD', current: '$6,062 USD', completionPercentage: 60.6 },
        { title: 'Average RPM +15%', target: '$5.58 USD', current: '$4.85 USD', completionPercentage: 86.9 },
        { title: 'Audience Retention +10%', target: '60.0%', current: '54.2%', completionPercentage: 90.3 },
        { title: 'Monthly Net Subscribers +25%', target: '18,000 Subs', current: '14,500 Subs', completionPercentage: 80.5 }
      ],
      overallProgressPercentage: 79.6,
      status: 'ON_TRACK'
    },
    {
      id: 'okr-2',
      quarter: 'Q3 2026',
      objectiveTitle: 'Scale Content Production & System Throughput',
      keyResults: [
        { title: 'Increase Monthly Uploads to 20 Videos', target: '20 Videos', current: '12 Videos', completionPercentage: 60.0 },
        { title: 'Reduce GPU Render Bottleneck by 40%', target: '40% Reduction', current: '25% Reduction', completionPercentage: 62.5 },
        { title: 'Achieve 95%+ Decision Engine Accuracy', target: '95.0%', current: '91.8%', completionPercentage: 96.6 }
      ],
      overallProgressPercentage: 73.0,
      status: 'ON_TRACK'
    }
  ];

  defaultOKRs.forEach(o => saveOKR(o));
  return defaultOKRs;
}
