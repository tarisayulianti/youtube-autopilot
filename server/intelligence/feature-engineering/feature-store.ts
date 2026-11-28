/**
 * @file feature-store.ts
 * @description Central feature repository managing feature vectors, time-series lineage, anomaly detection, and reports.
 */

import { FeatureExtractor } from "./feature-extractor";
import { FeatureDescriptor, FeatureStoreSnapshot, FeatureEngineeringReport, FeatureVector } from "./feature-types";

export class FeatureStore {
  private static instance: FeatureStore | null = null;
  private history: FeatureStoreSnapshot[] = [];

  private constructor() {
    this.refresh();
  }

  public static getInstance(): FeatureStore {
    if (!FeatureStore.instance) {
      FeatureStore.instance = new FeatureStore();
    }
    return FeatureStore.instance;
  }

  /**
   * Refreshes the feature store by extracting current features from state.
   */
  public refresh(): FeatureStoreSnapshot {
    const { descriptors, vector } = FeatureExtractor.extractFeatures();
    const anomalies = descriptors.filter((d) => Math.abs(d.zScore) >= 1.5 || d.trendDirection === "VOLATILE");

    const snapshot: FeatureStoreSnapshot = {
      timestamp: new Date().toISOString(),
      features: descriptors,
      vector,
      totalFeaturesCalculated: descriptors.length,
      anomalyCount: anomalies.length
    };

    this.history.push(snapshot);
    if (this.history.length > 50) {
      this.history.shift(); // Keep rolling window of 50 snapshots
    }

    return snapshot;
  }

  /**
   * Returns the most recent feature snapshot.
   */
  public getLatestSnapshot(): FeatureStoreSnapshot {
    if (this.history.length === 0) {
      return this.refresh();
    }
    return this.history[this.history.length - 1];
  }

  /**
   * Returns historical feature vectors.
   */
  public getFeatureHistory(): FeatureStoreSnapshot[] {
    return [...this.history];
  }

  /**
   * Generates a comprehensive Feature Engineering Report.
   */
  public generateReport(): FeatureEngineeringReport {
    const snapshot = this.getLatestSnapshot();
    const anomalies = snapshot.features.filter((f) => Math.abs(f.zScore) >= 1.2 || f.trendDirection === "FALLING" || f.trendDirection === "VOLATILE");

    // Feature health score (100 - anomaly penalties)
    // NULL bila 0 deskriptor terukur: tanpa fitur yang diekstrak,
    // penalti 0 menghasilkan 100/100 karangan dari nol data.
    const featureHealthScore: number | null =
      snapshot.totalFeaturesCalculated > 0
        ? Math.max(0, Math.min(100, Math.round(100 - anomalies.reduce((acc, a) => acc + Math.min(25, Math.abs(a.zScore) * 10), 0))))
        : null;

    return {
      snapshot,
      topAnomalies: anomalies,
      featureHealthScore,
      summary: featureHealthScore !== null
        ? `Extracted ${snapshot.totalFeaturesCalculated} features. Detected ${anomalies.length} metric anomalies. Overall Feature Health Index: ${featureHealthScore}/100.`
        : `Extracted 0 features. Belum ada data: tidak ada deskriptor terukur, Feature Health Index tidak dapat dihitung.`
    };
  }
}
