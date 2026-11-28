import { CEOMission, getMissions, saveMission } from './executive-db.js';

export function evaluateMissions(): CEOMission[] {
  const existing = getMissions();
  if (existing.length > 0) {
    return existing;
  }

  const defaultMissions: CEOMission[] = [
    {
      id: 'msn-1',
      name: 'Maximize Channel ARR & High-RPM Revenue Streams',
      priority: 'CRITICAL',
      status: 'ACTIVE',
      confidence: 95,
      owner: 'Autonomous CEO Engine',
      startDate: '2026-07-01',
      targetDate: '2026-12-31',
      expectedImpact: '+45% Net Revenue via B2B SaaS Sponsorships & Premium RPM Topics'
    },
    {
      id: 'msn-2',
      name: 'Accelerate Subscriber Acquisition to 500k Milestone',
      priority: 'HIGH',
      status: 'ACTIVE',
      confidence: 92,
      owner: 'Growth & Strategy Engine',
      startDate: '2026-06-15',
      targetDate: '2027-03-31',
      expectedImpact: 'Silver/Gold Play Button trajectory with 25k+ monthly net gains'
    },
    {
      id: 'msn-3',
      name: 'Establish Enterprise AI & Tech Thought Leadership',
      priority: 'HIGH',
      status: 'ACTIVE',
      confidence: 90,
      owner: 'Content Factory',
      startDate: '2026-05-01',
      targetDate: '2026-11-30',
      expectedImpact: 'Top 3 rankings in YouTube search for "AI Agent Workflows"'
    },
    {
      id: 'msn-4',
      name: 'Expand International Audience & Multi-Language Localization',
      priority: 'MEDIUM',
      status: 'SCHEDULED',
      confidence: 85,
      owner: 'Global Media Engine',
      startDate: '2026-09-01',
      targetDate: '2027-06-30',
      expectedImpact: 'Capture EU & SEA market viewership with localized audio tracks'
    }
  ];

  defaultMissions.forEach(m => saveMission(m));
  return defaultMissions;
}
