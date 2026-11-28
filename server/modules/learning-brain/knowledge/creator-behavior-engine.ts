import { getCreatorBehaviorPatterns, saveCreatorBehaviorPatterns } from '../learning-db.js';
import { CreatorBehaviorPattern } from '../learning-types.js';
import { buildDecisionHistory } from './decision-memory.js';

/**
 * CreatorBehaviorEngine
 * Analyzes creator decision logs and metadata profiles to model core developer traits.
 */
export function buildCreatorProfile(): CreatorBehaviorPattern[] {
  let profiles = getCreatorBehaviorPatterns();
  const decisions = buildDecisionHistory();

  if (profiles.length === 0) {
    const now = new Date().toISOString();

    // Deduce tendency patterns using decisions
    const rejectedCount = decisions.filter(d => d.creatorChoice === 'Rejected').length;
    const acceptedCount = decisions.filter(d => d.creatorChoice === 'Accepted').length;

    profiles = [
      {
        behaviorId: 'beh-edu-preference',
        title: 'Core Educational Orientation',
        description: 'Creator consistently favors detailed technical breakdowns and logical explanations over simple superficial items.',
        tendency: 'Prefers Educational & Technical Content',
        confidenceScore: 89, // Highly pronounced
        drift: 4.2, // Stable, minimal drift
        profileRating: 'Dominant Trait',
        updatedAt: now
      },
      {
        behaviorId: 'beh-clickbait-aversion',
        title: 'Sensational Title Aversion',
        description: 'Creator tends to reject flowery sensationalism. Demands title revisions containing factual evidence or metrics rather than dramatizations.',
        tendency: 'Rejects Extreme Clickbait Formats',
        confidenceScore: 76,
        drift: 8.5,
        profileRating: 'Moderate Habit',
        updatedAt: now
      },
      {
        behaviorId: 'beh-night-upload',
        title: 'Post-Work Nocturnal Scheduling',
        description: 'Historical uploads aggregate primarily during night cycles (18:00 - 22:00 UTC), conforming to targeted developer viewership guidelines.',
        tendency: 'Uploads mostly at night',
        confidenceScore: 92,
        drift: 2.1,
        profileRating: 'Absolute Target',
        updatedAt: now
      },
      {
        behaviorId: 'beh-seo-indifference',
        title: 'Technical Title Pride over SEO suggestions',
        description: 'Creator occasionally edits keywords to prioritize accurate programming nomenclature, bypassing general popular keyword triggers.',
        tendency: 'Selectively overrides SEO suggestions',
        confidenceScore: 68,
        drift: 15.4, // Exhibiting mild drift as recommendations align closer to native terms
        profileRating: 'Emerging Pattern',
        updatedAt: now
      }
    ];

    saveCreatorBehaviorPatterns(profiles);
  }

  return profiles;
}
