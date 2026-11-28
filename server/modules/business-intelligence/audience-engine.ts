import { AudienceInsight, saveAudienceInsight } from './business-db.js';

export function analyzeAudienceInsights(): AudienceInsight {
  const insight: AudienceInsight = {
    id: `aud-${Date.now()}`,
    timestamp: new Date().toISOString(),
    topCountries: [
      { country: 'United States', percentage: 42.5 },
      { country: 'United Kingdom', percentage: 14.2 },
      { country: 'Germany', percentage: 9.8 },
      { country: 'Canada', percentage: 8.5 },
      { country: 'Indonesia', percentage: 7.2 }
    ],
    ageDistribution: [
      { ageGroup: '18-24', percentage: 18.0 },
      { ageGroup: '25-34', percentage: 48.5 },
      { ageGroup: '35-44', percentage: 22.0 },
      { ageGroup: '45+', percentage: 11.5 }
    ],
    genderDistribution: [
      { gender: 'Male', percentage: 68.2 },
      { gender: 'Female', percentage: 29.8 },
      { gender: 'Other', percentage: 2.0 }
    ],
    languages: [
      { language: 'English', percentage: 78.5 },
      { language: 'German', percentage: 8.2 },
      { language: 'Indonesian', percentage: 6.5 },
      { language: 'Spanish', percentage: 6.8 }
    ],
    watchDevices: [
      { device: 'Desktop / Laptop', percentage: 58.2 },
      { device: 'Mobile Phone', percentage: 32.4 },
      { device: 'Smart TV / Console', percentage: 9.4 }
    ],
    returningViewersPct: 62.4,
    newViewersPct: 37.6,
    avgSessionTimeMinutes: 18.5,
    audienceLoyaltyScore: 89,
    audienceLifetimeValueUSD: 0.185
  };

  saveAudienceInsight(insight);
  return insight;
}
