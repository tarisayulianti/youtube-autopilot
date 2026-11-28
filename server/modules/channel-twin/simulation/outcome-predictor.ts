import { SimulatedScenario, SimulationPrediction } from './simulation-types.js';
import { getTwinProfiles } from '../twin-db.js';

export function predictScenarioOutcome(scenario: SimulatedScenario): SimulationPrediction {
  const profiles = getTwinProfiles();
  const activeTwin = profiles[0] || {
    creatorDna: {
      educationalTendency: 0.85,
      entertainmentTendency: 0.25,
      technicalDepth: 0.80,
      storytellingPreference: 0.50,
      authorityStyle: 0.75,
      controversyTolerance: 0.30,
      confidenceScore: 0.80
    },
    riskProfile: {
      riskTier: 'MEDIUM RISK',
      riskScore: 35,
      titleRiskWeight: 0.3,
      thumbnailRiskWeight: 0.4,
      trendChasingWeight: 0.3,
      acceptanceRiskWeight: 0.5,
      confidenceScore: 0.85
    },
    publishingStyle: {
      avgTitleLength: 55,
      numericTitleUsageRatio: 0.60,
      emotionalWordFrequency: 0.45,
      curiosityGapFrequency: 0.70,
      thumbnailTextDensity: 0.35,
      uploadCadence: 'Weekly'
    },
    preferences: {
      topicPreferences: [{ topic: 'AI Development', affinity: 0.95 }],
      thumbnailStyles: [{ style: 'Neon Outlines / Cyber Glow', affinity: 0.82 }],
      publishTimeAffinityList: [{ hour: 19, affinity: 0.85 }]
    }
  };

  const { creatorDna, publishingStyle, preferences } = activeTwin;

  // 1. BASELINE PREDICTIONS WITH SLIGHT INTENTIONAL NOISE FOR HIGHLY GENERALIZED DISTRIBUTION
  let ctr = 6.4;
  let retention = 54.5;
  let watchTimeMinutes = 8.5;
  let subscriberGain = 120;
  let engagementRate = 4.2;
  let acceptScore = 0.50;

  // A. Topic Affinity multipliers
  const topicLower = scenario.topic.toLowerCase();
  const matchedTopic = preferences.topicPreferences.find(t => 
    t.topic.toLowerCase() === topicLower || topicLower.includes(t.topic.toLowerCase())
  );
  if (matchedTopic) {
    ctr += matchedTopic.affinity * 3.4;
    retention += matchedTopic.affinity * 12;
    subscriberGain += Math.round(matchedTopic.affinity * 180);
    acceptScore += (matchedTopic.affinity - 0.5) * 0.45;
  } else {
    ctr -= 0.8;
    retention -= 4;
    subscriberGain -= 30;
    acceptScore -= 0.15;
  }

  // B. Style / Title length fits
  const idealTitleLen = publishingStyle.avgTitleLength || 55;
  const lengthMatchFactor = 1 - Math.min(1, Math.abs(scenario.title.length - idealTitleLen) / 50);
  ctr += lengthMatchFactor * 1.5;
  acceptScore += lengthMatchFactor * 0.10;

  // C. Title numbers booster
  const hasNumbers = /\d+/.test(scenario.title);
  if (hasNumbers && publishingStyle.numericTitleUsageRatio > 0.5) {
    ctr += 0.8;
    acceptScore += 0.05;
  }

  // D. Emotional Clickbait Filter
  const emotionalWords = ['truth', 'losing', 'burnout', 'cold', 'secret', 'amazing', 'hype', 'fast', 'shocking', 'unbelievable'];
  const hasEmotional = emotionalWords.some(w => scenario.title.toLowerCase().includes(w));
  if (hasEmotional) {
    if (creatorDna.educationalTendency > 0.75) {
      // High authority/edu-heavy channels suffer slight subscriber/retention penalties on clickbait titles
      retention -= 8.5;
      ctr += 0.6; // clicks still happen
      acceptScore -= 0.12;
    } else {
      ctr += 1.8;
      retention += 2.0;
    }
  }

  // E. Thumbnail Match Style
  const thumbStyleMatched = preferences.thumbnailStyles.find(ts => 
    ts.style.toLowerCase() === scenario.thumbnailStyle.toLowerCase()
  );
  if (thumbStyleMatched) {
    ctr += thumbStyleMatched.affinity * 2.2;
    acceptScore += (thumbStyleMatched.affinity - 0.5) * 0.30;
  }

  // F. Format Multipliers
  const fmt = scenario.format.toLowerCase();
  if (fmt.includes('tutorial')) {
    retention += creatorDna.technicalDepth * 18;
    ctr += (1 - creatorDna.entertainmentTendency) * 1.2;
    watchTimeMinutes *= 1.4;
  } else if (fmt.includes('case study')) {
    retention += creatorDna.storytellingPreference * 15;
    watchTimeMinutes *= 1.25;
    subscriberGain += 40;
  } else if (fmt.includes('listicle')) {
    ctr += 1.4;
    retention -= 6;
    watchTimeMinutes *= 0.85;
  }

  // G. Time of Day affinities
  // Match hours from "19:00 UTC", "19:00", active preferences Hour
  const parsedHour = parseInt(scenario.publishTime.substring(0, 2)) || 12;
  const timeAff = preferences.publishTimeAffinityList.find(h => h.hour === parsedHour);
  if (timeAff) {
    ctr += timeAff.affinity * 0.8;
    acceptScore += (timeAff.affinity - 0.5) * 0.15;
  }

  // Bounds Clamping
  ctr = parseFloat(Math.min(22.0, Math.max(1.5, ctr)).toFixed(1));
  retention = parseFloat(Math.min(94.0, Math.max(15.0, retention)).toFixed(1));
  engagementRate = parseFloat(Math.min(18.0, Math.max(0.5, (ctr * 0.35 + retention * 0.05))).toFixed(1));
  watchTimeMinutes = parseFloat(Math.min(45.0, Math.max(1.0, (watchTimeMinutes * (retention / 100)))).toFixed(1));
  subscriberGain = Math.round(Math.max(5, subscriberGain * (ctr / 6.8)));

  const acceptanceProbability = parseFloat(Math.min(0.98, Math.max(0.01, acceptScore)).toFixed(2));

  // Overall Score composite index
  const overallScore = Math.round(
    (ctr / 22.0) * 35 +
    (retention / 94.0) * 35 +
    (acceptanceProbability) * 30
  );

  return {
    ctr,
    retention,
    watchTime: watchTimeMinutes,
    subscriberGain,
    engagementRate,
    acceptanceProbability,
    overallScore
  };
}
