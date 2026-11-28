export interface CreatorPersonality {
  educationalTendency: number; // 0.0 to 1.0
  entertainmentTendency: number; // 0.0 to 1.0
  technicalDepth: number; // 0.0 to 1.0
  storytellingPreference: number; // 0.0 to 1.0
  authorityStyle: number; // 0.0 to 1.0
  controversyTolerance: number; // 0.0 to 1.0
  confidenceScore: number; // 0.0 to 1.0
}

export type RiskTier = 'LOW RISK' | 'MEDIUM RISK' | 'HIGH RISK';

export interface CreatorRiskProfile {
  riskTier: RiskTier;
  riskScore: number; // 0 to 100
  titleRiskWeight: number;
  thumbnailRiskWeight: number;
  trendChasingWeight: number;
  acceptanceRiskWeight: number;
  confidenceScore: number;
}

export interface CreatorStyle {
  avgTitleLength: number;
  numericTitleUsageRatio: number;
  emotionalWordFrequency: number;
  curiosityGapFrequency: number;
  thumbnailTextDensity: number; // 0.0 to 1.0
  uploadCadence: string; // e.g., "Weekly", "Bi-weekly", "Daily"
}

export interface CreatorPreferences {
  topicPreferences: { topic: string; affinity: number }[];
  thumbnailStyles: { style: string; affinity: number }[];
  publishTimeAffinityList: { hour: number; affinity: number }[];
}

export interface ChannelTwinProfile {
  twinId: string;
  creatorDna: CreatorPersonality;
  riskProfile: CreatorRiskProfile;
  publishingStyle: CreatorStyle;
  preferences: CreatorPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface ChannelTwinPrediction {
  predictionId: string;
  title: string;
  topic: string;
  thumbnailStyle: string;
  publishTime: string; // "19:00", "08:00", etc.
  acceptanceProbability: number; // 0.0 to 1.0
  expectedCTR: number; // 0 - 100
  expectedRetention: number; // 0 - 100
  twinConfidence: number; // 0.0 to 1.0
  generatedAt: string;
}

export interface TwinScore {
  accuracy: number; // 0 - 100
  freshness: number; // 0 - 100
  consistency: number; // 0 - 100
  predictionQuality: number; // 0 - 100
  twinHealthScore: number; // 0 - 100
  calculatedAt: string;
}

export interface ChannelTwinDB {
  channel_twin_profiles: ChannelTwinProfile[];
  channel_twin_preferences: CreatorPreferences[];
  channel_twin_predictions: ChannelTwinPrediction[];
  channel_twin_scores: TwinScore[];
}
