import { ChannelTwinProfile } from './channel-twin-types.js';
import { inferCreatorPersonality } from './creator-personality-engine.js';
import { inferCreatorRiskProfile } from './creator-risk-engine.js';
import { inferCreatorStyle } from './creator-style-engine.js';
import { inferCreatorPreferences } from './creator-preference-engine.js';
import { getTwinProfiles, saveTwinProfiles } from './twin-db.js';

/**
 * ChannelTwinEngine
 * Unifies all discrete personality, risk, and behavioral metrics into a singular digital personality.
 */
export function synchronizeChannelTwin(): ChannelTwinProfile {
  const profiles = getTwinProfiles();
  const now = new Date().toISOString();

  const creatorDna = inferCreatorPersonality();
  const riskProfile = inferCreatorRiskProfile();
  const publishingStyle = inferCreatorStyle();
  const preferences = inferCreatorPreferences();

  const updatedProfile: ChannelTwinProfile = {
    twinId: 'twin-dev-vanguard',
    creatorDna,
    riskProfile,
    publishingStyle,
    preferences,
    createdAt: profiles[0]?.createdAt || now,
    updatedAt: now
  };

  saveTwinProfiles([updatedProfile]);
  return updatedProfile;
}
