import { BusinessRecommendation, getBusinessRecommendations, saveBusinessRecommendation } from './business-db.js';

export function generateCEORecommendations(): BusinessRecommendation[] {
  const recommendations: BusinessRecommendation[] = [
    {
      id: 'biz-rec-1',
      title: 'Increase B2B SaaS Long-form Video Cadence',
      action: 'Scale Enterprise AI & B2B SaaS video output from 12 to 20 uploads/month.',
      priority: 'CRITICAL',
      confidence: 96,
      expectedImpact: '+Rp59.000.000 ($3,900 USD) monthly revenue growth via $18.40 RPM topics.',
      risk: 'LOW',
      estimatedROI: '+1,627% ROI',
      estimatedRevenueIncreaseUSD: 3900,
      createdAt: new Date().toISOString()
    },
    {
      id: 'biz-rec-2',
      title: 'Provision Parallel GPU Rendering Worker',
      action: 'Authorize GPU worker node expansion to resolve 82% render queue load.',
      priority: 'HIGH',
      confidence: 94,
      expectedImpact: 'Reduces rendering wait time by 40%, enabling 5x weekly publish cadence.',
      risk: 'LOW',
      estimatedROI: '+420% Efficiency Gain',
      estimatedRevenueIncreaseUSD: 1200,
      createdAt: new Date().toISOString()
    },
    {
      id: 'biz-rec-3',
      title: 'Invest in AI Thumbnail A/B Generation Quality',
      action: 'Deploy high-contrast typography & face visual models for thumbnails.',
      priority: 'HIGH',
      confidence: 92,
      expectedImpact: 'Raises average CTR from 7.8% to 10.0%, unlocking +28% total view volume.',
      risk: 'LOW',
      estimatedROI: '+850% ROI',
      estimatedRevenueIncreaseUSD: 1600,
      createdAt: new Date().toISOString()
    },
    {
      id: 'biz-rec-4',
      title: 'Automate YouTube Shorts Repurposing Funnel',
      action: 'Extract 60-second highlight clips automatically from all long-form tutorials.',
      priority: 'MEDIUM',
      confidence: 91,
      expectedImpact: '+18,000 monthly subscriber net growth and top-of-funnel traffic.',
      risk: 'LOW',
      estimatedROI: '+1,117% ROI',
      estimatedRevenueIncreaseUSD: 850,
      createdAt: new Date().toISOString()
    },
    {
      id: 'biz-rec-5',
      title: 'Pause Low-Yield Casual Gaming Content',
      action: 'Immediately terminate Casual Gaming production pipeline.',
      priority: 'HIGH',
      confidence: 98,
      expectedImpact: 'Frees 15% compute and AI budget for high-RPM Enterprise AI topics.',
      risk: 'LOW',
      estimatedROI: '+15% Cost Savings',
      estimatedRevenueIncreaseUSD: 450,
      createdAt: new Date().toISOString()
    }
  ];

  recommendations.forEach(r => saveBusinessRecommendation(r));
  return recommendations;
}
