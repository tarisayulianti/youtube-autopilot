/**
 * @file feature-types.ts
 * @description Strongly-typed interfaces for the Enterprise Feature Engineering Layer.
 */

export type FeatureCategory = "FINANCIAL" | "MARKETING" | "INFRASTRUCTURE" | "SECURITY" | "PRODUCT";

export interface FeatureDescriptor {
  key: string;
  name: string;
  category: FeatureCategory;
  value: number;
  unit: string;
  baseline: number;
  zScore: number;
  volatility: number;
  trendDirection: "RISING" | "FALLING" | "STABLE" | "VOLATILE";
  description: string;
  calculatedAt: string;
}

export interface FeatureVector {
  timestamp: string;
  financial: Record<string, number>;
  marketing: Record<string, number>;
  infrastructure: Record<string, number>;
  security: Record<string, number>;
  product: Record<string, number>;
}

export interface FeatureStoreSnapshot {
  timestamp: string;
  features: FeatureDescriptor[];
  vector: FeatureVector;
  totalFeaturesCalculated: number;
  anomalyCount: number;
}

export interface FeatureEngineeringReport {
  snapshot: FeatureStoreSnapshot;
  topAnomalies: FeatureDescriptor[];
  // null = tidak ada deskriptor terukur (dulu: 100/100 dari 0 data).
  featureHealthScore: number | null;
  summary: string;
}
