import { CreatorRiskProfile, RiskTier } from './channel-twin-types.js';
import { getCreatorBehaviorPatterns, getCreatorDecisions } from '../learning-brain/learning-db.js';

export function inferCreatorRiskProfile(): CreatorRiskProfile {
  const behaviorPatterns = getCreatorBehaviorPatterns();
  const decisions = getCreatorDecisions();

  let riskScore = 35; // Default score is 35 (Low-to-Medium risk)
  let titleRiskWeight = 0.3;
  let thumbnailRiskWeight = 0.4;
  let trendChasingWeight = 0.3;
  let acceptanceRiskWeight = 0.5;
  let confidenceScore = 0.85;

  // 1. Title Choices & Clickbait Aversion check
  const clickbaitAversion = behaviorPatterns.find(p => p.behaviorId === 'beh-clickbait-aversion');
  if (clickbaitAversion) {
    // High aversion means low title risk
    titleRiskWeight = parseFloat((0.8 - (clickbaitAversion.confidenceScore / 150)).toFixed(2));
    riskScore -= titleRiskWeight * 15;
  }

  // 2. Thumbnail glows/contrast trends
  const thumbContrast = behaviorPatterns.find(p => p.title.toLowerCase().includes('thumbnail') || p.behaviorId.includes('thumb'));
  if (thumbContrast) {
    thumbnailRiskWeight = parseFloat((thumbContrast.confidenceScore / 180).toFixed(2));
    riskScore += thumbnailRiskWeight * 20;
  }

  // 3. Acceptance History check
  if (decisions.length > 0) {
    const acceptedCount = decisions.filter(d => d.creatorChoice === 'Accepted').length;
    const acceptRatio = acceptedCount / decisions.length;
    acceptanceRiskWeight = parseFloat(acceptRatio.toFixed(2));

    // Accepting more recommendations lowers overall operational deviation risks
    if (acceptRatio > 0.75) {
      riskScore -= 10;
    } else if (acceptRatio < 0.4) {
      riskScore += 15; 
    }
  }

  // 4. Trend chasing proxy (e.g. from SEO or other behaviors)
  const seoIndifference = behaviorPatterns.find(p => p.behaviorId === 'beh-seo-indifference');
  if (seoIndifference) {
    // More SEO indifferencies mean lower trend-chasing behaviors
    trendChasingWeight = parseFloat(((100 - seoIndifference.confidenceScore) / 100).toFixed(2));
    riskScore += trendChasingWeight * 15;
  }

  // Bound score perfectly
  riskScore = Math.round(Math.min(100, Math.max(0, riskScore)));

  // Classify into tiers
  let riskTier: RiskTier = 'MEDIUM RISK';
  if (riskScore < 30) {
    riskTier = 'LOW RISK';
  } else if (riskScore > 65) {
    riskTier = 'HIGH RISK';
  }

  return {
    riskTier,
    riskScore,
    titleRiskWeight,
    thumbnailRiskWeight,
    trendChasingWeight,
    acceptanceRiskWeight,
    confidenceScore
  };
}
