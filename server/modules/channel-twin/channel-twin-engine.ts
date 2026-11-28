import { ChannelTwinProfile } from './channel-twin-types.js';
import { inferCreatorPersonality } from './creator-personality-engine.js';
import { inferCreatorRiskProfile } from './creator-risk-engine.js';
import { inferCreatorStyle } from './creator-style-engine.js';
import { inferCreatorPreferences } from './creator-preference-engine.js';
import { getTwinProfiles, saveTwinProfiles } from './twin-db.js';

/**
 * ChannelTwinEngine
 * Unifies all discrete personality, risk, and behavioral metrics into a singular digital personality.
 * Mengembalikan null bila tidak ada satu pun komponen yang bisa disimpulkan
 * dari data nyata (bukan profil karangan dari baseline hardcode).
 */
export function synchronizeChannelTwin(): ChannelTwinProfile | null {
  const profiles = getTwinProfiles();
  const now = new Date().toISOString();

  const creatorDna = inferCreatorPersonality();
  const riskProfile = inferCreatorRiskProfile();
  const publishingStyle = inferCreatorStyle();
  const preferences = inferCreatorPreferences();

  // Tidak ada komponen yang punya data nyata → tidak ada twin.
  if (creatorDna === null && riskProfile === null && publishingStyle === null && preferences === null) {
    return null;
  }

  const updatedProfile: ChannelTwinProfile = {
    twinId: 'twin-dev-vanguard',
    creatorDna: creatorDna ?? {
      educationalTendency: null,
      entertainmentTendency: null,
      technicalDepth: null,
      storytellingPreference: null,
      authorityStyle: null,
      controversyTolerance: null,
      confidenceScore: null
    },
    riskProfile: riskProfile ?? {
      riskTier: null,
      riskScore: null,
      titleRiskWeight: null,
      thumbnailRiskWeight: null,
      trendChasingWeight: null,
      acceptanceRiskWeight: null,
      confidenceScore: null
    },
    publishingStyle: publishingStyle ?? {
      avgTitleLength: null,
      numericTitleUsageRatio: null,
      emotionalWordFrequency: null,
      curiosityGapFrequency: null,
      thumbnailTextDensity: null,
      uploadCadence: null
    },
    preferences: preferences ?? {
      topicPreferences: [],
      thumbnailStyles: [],
      publishTimeAffinityList: []
    },
    createdAt: profiles[0]?.createdAt || now,
    updatedAt: now
  };

  saveTwinProfiles([updatedProfile]);
  return updatedProfile;
}
