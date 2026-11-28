export interface CreatorPersonality {
  // null = tidak ada pola perilaku kreator yang mengukur nilai ini.
  educationalTendency: number | null; // 0.0 to 1.0
  entertainmentTendency: number | null; // 0.0 to 1.0
  technicalDepth: number | null; // 0.0 to 1.0
  storytellingPreference: number | null; // 0.0 to 1.0
  authorityStyle: number | null; // 0.0 to 1.0
  controversyTolerance: number | null; // 0.0 to 1.0
  confidenceScore: number | null; // 0.0 to 1.0
}

export type RiskTier = 'LOW RISK' | 'MEDIUM RISK' | 'HIGH RISK';

export interface CreatorRiskProfile {
  // null = tidak ada data perilaku/keputusan untuk menilai risiko.
  riskTier: RiskTier | null;
  riskScore: number | null; // 0 to 100
  titleRiskWeight: number | null;
  thumbnailRiskWeight: number | null;
  trendChasingWeight: number | null;
  acceptanceRiskWeight: number | null;
  confidenceScore: number | null;
}

export interface CreatorStyle {
  // null = tidak ada video / tidak ada sumber data untuk nilai ini.
  avgTitleLength: number | null;
  numericTitleUsageRatio: number | null;
  emotionalWordFrequency: number | null;
  curiosityGapFrequency: number | null;
  thumbnailTextDensity: number | null; // 0.0 to 1.0
  uploadCadence: string | null; // e.g., "Weekly", "Bi-weekly", "Daily"
}

export interface CreatorPreferences {
  topicPreferences: { topic: string; affinity: number }[];
  thumbnailStyles: { style: string; affinity: number | null }[];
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
  // CTR/retensi dari median riwayat (model T4); null bila data riwayat belum cukup.
  expectedCTR: number | null; // 0 - 100
  expectedRetention: number | null; // 0 - 100
  twinConfidence: number | null; // 0.0 to 1.0
  generatedAt: string;
}

export interface TwinScore {
  // null = tidak ada keputusan/prediksi nyata untuk menghitung skor ini.
  accuracy: number | null; // 0 - 100
  freshness: number | null; // 0 - 100
  consistency: number | null; // 0 - 100 (null: tidak ada sumber data konsistensi)
  predictionQuality: number | null; // 0 - 100
  twinHealthScore: number | null; // 0 - 100
  calculatedAt: string;
}

export interface ChannelTwinDB {
  channel_twin_profiles: ChannelTwinProfile[];
  channel_twin_preferences: CreatorPreferences[];
  channel_twin_predictions: ChannelTwinPrediction[];
  channel_twin_scores: TwinScore[];
}
