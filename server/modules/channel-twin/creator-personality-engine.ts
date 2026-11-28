import { CreatorPersonality } from './channel-twin-types.js';
import { getCreatorBehaviorPatterns, getCreatorDecisions } from '../learning-brain/learning-db.js';

/**
 * CreatorPersonalityEngine
 * Infers core personality dna coefficients from historical workflow data, decisions, and habits.
 */
export function inferCreatorPersonality(): CreatorPersonality {
  const behaviorPatterns = getCreatorBehaviorPatterns();
  const decisions = getCreatorDecisions();

  // Establish stable baseline defaults
  let educationalTendency = 0.85;
  let entertainmentTendency = 0.25;
  let technicalDepth = 0.80;
  let storytellingPreference = 0.50;
  let authorityStyle = 0.75;
  let controversyTolerance = 0.30;
  let confidenceScore = 0.80;

  if (behaviorPatterns.length > 0) {
    const eduPreference = behaviorPatterns.find(p => p.behaviorId === 'beh-edu-preference');
    const clickbaitAversion = behaviorPatterns.find(p => p.behaviorId === 'beh-clickbait-aversion');
    const seoIndifference = behaviorPatterns.find(p => p.behaviorId === 'beh-seo-indifference');

    if (eduPreference) {
      educationalTendency = parseFloat((eduPreference.confidenceScore / 100).toFixed(2));
      technicalDepth = parseFloat((eduPreference.confidenceScore * 0.95 / 100).toFixed(2));
    }

    if (clickbaitAversion) {
      entertainmentTendency = parseFloat(((100 - clickbaitAversion.confidenceScore) / 150).toFixed(2)); // aversion lowers entertainment preference
      controversyTolerance = parseFloat(((100 - clickbaitAversion.confidenceScore) / 200).toFixed(2));
    }

    if (seoIndifference) {
      storytellingPreference = parseFloat((0.4 + (seoIndifference.confidenceScore / 250)).toFixed(2));
      authorityStyle = parseFloat((0.6 + (seoIndifference.confidenceScore / 300)).toFixed(2));
    }

    // Average confidence across mapped habits
    const totalConfidenceSum = behaviorPatterns.reduce((acc, curr) => acc + curr.confidenceScore, 0);
    confidenceScore = parseFloat((totalConfidenceSum / behaviorPatterns.length / 100).toFixed(2));
  }

  // Adjust slightly by total acceptance history (decisions help refine confidence)
  if (decisions.length > 0) {
    const acceptCount = decisions.filter(d => d.creatorChoice === 'Accepted').length;
    const ratio = acceptCount / decisions.length;
    // Highlight alignment of authority selection styles
    authorityStyle = parseFloat(Math.min(0.95, Math.max(0.40, authorityStyle + (ratio - 0.5) * 0.1)).toFixed(2));
  }

  return {
    educationalTendency,
    entertainmentTendency,
    technicalDepth,
    storytellingPreference,
    authorityStyle,
    controversyTolerance,
    confidenceScore
  };
}
