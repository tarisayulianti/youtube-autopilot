import { CreatorRiskProfile, RiskTier } from './channel-twin-types.js';
import { getCreatorBehaviorPatterns, getCreatorDecisions } from '../learning-brain/learning-db.js';

export function inferCreatorRiskProfile(): CreatorRiskProfile | null {
  const behaviorPatterns = getCreatorBehaviorPatterns();
  const decisions = getCreatorDecisions();

  // Tidak ada sumber data sama sekali → tidak ada profil risiko (bukan skor 35 karangan).
  if (behaviorPatterns.length === 0 && decisions.length === 0) {
    return null;
  }

  // Bobot hanya dari pola/keputusan yang benar-benar tercatat; null bila tidak ada sumbernya.
  let titleRiskWeight: number | null = null;
  let thumbnailRiskWeight: number | null = null;
  let trendChasingWeight: number | null = null;
  let acceptanceRiskWeight: number | null = null;

  // 1. Title Choices & Clickbait Aversion check
  const clickbaitAversion = behaviorPatterns.find(p => p.behaviorId === 'beh-clickbait-aversion');
  if (clickbaitAversion) {
    // High aversion means low title risk
    titleRiskWeight = parseFloat((0.8 - (clickbaitAversion.confidenceScore / 150)).toFixed(2));
  }

  // 2. Thumbnail glows/contrast trends
  const thumbContrast = behaviorPatterns.find(p => p.title.toLowerCase().includes('thumbnail') || p.behaviorId.includes('thumb'));
  if (thumbContrast) {
    thumbnailRiskWeight = parseFloat((thumbContrast.confidenceScore / 180).toFixed(2));
  }

  // 3. Acceptance History check
  if (decisions.length > 0) {
    const acceptedCount = decisions.filter(d => d.creatorChoice === 'Accepted').length;
    const acceptRatio = acceptedCount / decisions.length;
    acceptanceRiskWeight = parseFloat(acceptRatio.toFixed(2));
  }

  // 4. Trend chasing proxy (e.g. from SEO or other behaviors)
  const seoIndifference = behaviorPatterns.find(p => p.behaviorId === 'beh-seo-indifference');
  if (seoIndifference) {
    // More SEO indifferencies mean lower trend-chasing behaviors
    trendChasingWeight = parseFloat(((100 - seoIndifference.confidenceScore) / 100).toFixed(2));
  }

  // Risk score = rata-rata bobot risiko yang terukur (0-100); null bila tak satu pun terukur.
  const measuredWeights = [titleRiskWeight, thumbnailRiskWeight, trendChasingWeight, acceptanceRiskWeight]
    .filter((w): w is number => w !== null);
  const riskScore = measuredWeights.length > 0
    ? Math.round(Math.min(100, Math.max(0, (measuredWeights.reduce((a, b) => a + b, 0) / measuredWeights.length) * 100)))
    : null;

  // Classify into tiers (null bila skor tidak terukur)
  let riskTier: RiskTier | null = null;
  if (riskScore !== null) {
    riskTier = 'MEDIUM RISK';
    if (riskScore < 30) {
      riskTier = 'LOW RISK';
    } else if (riskScore > 65) {
      riskTier = 'HIGH RISK';
    }
  }

  // Confidence: rata-rata confidence pola yang ada; null bila tidak ada pola.
  const confidenceScore = behaviorPatterns.length > 0
    ? parseFloat(((behaviorPatterns.reduce((acc, curr) => acc + curr.confidenceScore, 0) / behaviorPatterns.length) / 100).toFixed(2))
    : null;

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
