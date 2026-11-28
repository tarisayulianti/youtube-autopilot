import { RiskAssessmentItem } from './executive-db.js';

export function evaluateBusinessRisks(): RiskAssessmentItem[] {
  return [
    {
      id: 'rsk-1',
      category: 'Compute',
      title: 'GPU Rendering Queue Bottleneck',
      riskLevel: 'HIGH',
      impactDescription: 'Peak render jobs exceed single worker capacity, delaying publish times.',
      recommendedMitigation: 'Reallocate $200 from storage budget to scale parallel GPU workers.'
    },
    {
      id: 'rsk-2',
      category: 'Platform',
      title: 'YouTube Algorithm Multi-Format Shift',
      riskLevel: 'MEDIUM',
      impactDescription: 'Shorts vs Long-form watch time distribution algorithm changes.',
      recommendedMitigation: 'Maintain strict 60/40 Long-form vs Shorts hybrid strategy.'
    },
    {
      id: 'rsk-3',
      category: 'Revenue',
      title: 'Niche Concentration in Low-RPM Topics',
      riskLevel: 'MEDIUM',
      impactDescription: 'Casual Gaming content dilutes overall channel RPM ($1.80 vs $18.40 SaaS).',
      recommendedMitigation: 'Terminate Casual Gaming series; reallocate capacity to Enterprise AI.'
    },
    {
      id: 'rsk-4',
      category: 'AI Dependency',
      title: 'API Rate Limits during Peak Batch Jobs',
      riskLevel: 'LOW',
      impactDescription: 'Occasional rate limiting during script generation.',
      recommendedMitigation: 'Implement exponential backoff retry handler in Content Factory.'
    }
  ];
}
