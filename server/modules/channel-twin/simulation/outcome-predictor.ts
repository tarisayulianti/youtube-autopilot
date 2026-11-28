import { SimulatedScenario, SimulationPrediction } from './simulation-types.js';
import { getTwinProfiles } from '../twin-db.js';
import { buildHistoricalEstimate, median } from '../../youtube/prediction-model.js';
import { getDB } from '../../../db.js';

/**
 * predictScenarioOutcome — simulasi counterfactual.
 * Baseline CTR dari median riwayat channel (model T4); retensi & watch time
 * dari median metrik video nyata. TIDAK ada profil fallback hardcode dan
 * TIDAK ada baseline karangan (6.4 / 54.5 / 8.5 / 120 / 4.2): bila tidak ada
 * profil twin ATAU data riwayat belum cukup, mengembalikan null.
 * Subscriber gain tidak punya sumber data → selalu null.
 * acceptanceProbability tetap heuristik simulasi dari afinitas profil twin
 * (bukan klaim pengukuran nyata).
 */
export function predictScenarioOutcome(scenario: SimulatedScenario): SimulationPrediction | null {
  const profiles = getTwinProfiles();
  const activeTwin = profiles[0];
  if (!activeTwin) {
    return null;
  }

  const db = getDB() as any;
  const videos = (db?.videos || []) as Parameters<typeof buildHistoricalEstimate>[0];
  const estimate = buildHistoricalEstimate(videos, '');
  if (estimate.insufficientData === true) {
    return null;
  }

  const { creatorDna, publishingStyle, preferences } = activeTwin;

  // Baseline dari data nyata.
  let ctr: number | null = estimate.predictedCtr;
  const retentions = videos
    .map((v) => v.averagePercentageViewed)
    .filter((r): r is number => typeof r === 'number' && Number.isFinite(r));
  let retention: number | null = median(retentions);
  const durations = videos
    .map((v) => v.averageViewDuration)
    .filter((d): d is number => typeof d === 'number' && Number.isFinite(d));
  const medianDuration = median(durations);
  let watchTimeMinutes: number | null = medianDuration === null ? null : medianDuration / 60;
  // Tidak ada data subscriber gain per video → null.
  let subscriberGain: number | null = null;
  let engagementRate: number | null = estimate.predictedEngagement;
  let acceptScore = 0.50;

  // A. Topic Affinity multipliers
  const topicLower = scenario.topic.toLowerCase();
  const matchedTopic = preferences.topicPreferences.find(t =>
    t.topic.toLowerCase() === topicLower || topicLower.includes(t.topic.toLowerCase())
  );
  if (matchedTopic) {
    if (ctr !== null) ctr += matchedTopic.affinity * 3.4;
    if (retention !== null) retention += matchedTopic.affinity * 12;
    acceptScore += (matchedTopic.affinity - 0.5) * 0.45;
  } else {
    if (ctr !== null) ctr -= 0.8;
    if (retention !== null) retention -= 4;
    acceptScore -= 0.15;
  }

  // B. Style / Title length fits
  const idealTitleLen = publishingStyle.avgTitleLength ?? 0;
  const lengthMatchFactor = 1 - Math.min(1, Math.abs(scenario.title.length - idealTitleLen) / 50);
  if (ctr !== null) ctr += lengthMatchFactor * 1.5;
  acceptScore += lengthMatchFactor * 0.10;

  // C. Title numbers booster
  const hasNumbers = /\d+/.test(scenario.title);
  const numericRatio = publishingStyle.numericTitleUsageRatio;
  if (hasNumbers && numericRatio !== null && numericRatio > 0.5) {
    if (ctr !== null) ctr += 0.8;
    acceptScore += 0.05;
  }

  // D. Emotional Clickbait Filter
  const emotionalWords = ['truth', 'losing', 'burnout', 'cold', 'secret', 'amazing', 'hype', 'fast', 'shocking', 'unbelievable'];
  const hasEmotional = emotionalWords.some(w => scenario.title.toLowerCase().includes(w));
  const eduTendency = creatorDna.educationalTendency;
  const techDepth = creatorDna.technicalDepth;
  const entertainTendency = creatorDna.entertainmentTendency;
  const storyPref = creatorDna.storytellingPreference;
  if (hasEmotional) {
    if (eduTendency !== null && eduTendency > 0.75) {
      // High authority/edu-heavy channels suffer slight subscriber/retention penalties on clickbait titles
      if (retention !== null) retention -= 8.5;
      if (ctr !== null) ctr += 0.6; // clicks still happen
      acceptScore -= 0.12;
    } else {
      if (ctr !== null) ctr += 1.8;
      if (retention !== null) retention += 2.0;
    }
  }

  // E. Thumbnail Match Style
  const thumbStyleMatched = preferences.thumbnailStyles.find(ts =>
    ts.style.toLowerCase() === scenario.thumbnailStyle.toLowerCase()
  );
  if (thumbStyleMatched && thumbStyleMatched.affinity !== null) {
    if (ctr !== null) ctr += thumbStyleMatched.affinity * 2.2;
    acceptScore += (thumbStyleMatched.affinity - 0.5) * 0.30;
  }

  // F. Format Multipliers
  const fmt = scenario.format.toLowerCase();
  if (fmt.includes('tutorial')) {
    if (retention !== null && techDepth !== null) retention += techDepth * 18;
    if (ctr !== null && entertainTendency !== null) ctr += (1 - entertainTendency) * 1.2;
    if (watchTimeMinutes !== null) watchTimeMinutes *= 1.4;
  } else if (fmt.includes('case study')) {
    if (retention !== null && storyPref !== null) retention += storyPref * 15;
    if (watchTimeMinutes !== null) watchTimeMinutes *= 1.25;
  } else if (fmt.includes('listicle')) {
    if (ctr !== null) ctr += 1.4;
    if (retention !== null) retention -= 6;
    if (watchTimeMinutes !== null) watchTimeMinutes *= 0.85;
  }

  // G. Time of Day affinities
  // Match hours from "19:00 UTC", "19:00", active preferences Hour
  const parsedHour = parseInt(scenario.publishTime.substring(0, 2)) || 12;
  const timeAff = preferences.publishTimeAffinityList.find(h => h.hour === parsedHour);
  if (timeAff) {
    if (ctr !== null) ctr += timeAff.affinity * 0.8;
    acceptScore += (timeAff.affinity - 0.5) * 0.15;
  }

  // Bounds Clamping (hanya bila nilainya ada)
  if (ctr !== null) ctr = parseFloat(Math.min(22.0, Math.max(1.5, ctr)).toFixed(1));
  if (retention !== null) retention = parseFloat(Math.min(94.0, Math.max(15.0, retention)).toFixed(1));
  if (watchTimeMinutes !== null) {
    watchTimeMinutes = parseFloat(Math.min(45.0, Math.max(1.0, (watchTimeMinutes * ((retention ?? 100) / 100)))).toFixed(1));
  }
  // Engagement dari CTR & retensi simulasi bila keduanya ada; bila tidak, dari T4.
  if (ctr !== null && retention !== null) {
    engagementRate = parseFloat(Math.min(18.0, Math.max(0.5, (ctr * 0.35 + retention * 0.05))).toFixed(1));
  }

  const acceptanceProbability = parseFloat(Math.min(0.98, Math.max(0.01, acceptScore)).toFixed(2));

  // Overall Score composite index — null bila CTR & retensi sama-sama tidak terukur.
  const overallScore = (ctr === null && retention === null)
    ? null
    : Math.round(
        ((ctr ?? 0) / 22.0) * 35 +
        ((retention ?? 0) / 94.0) * 35 +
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
