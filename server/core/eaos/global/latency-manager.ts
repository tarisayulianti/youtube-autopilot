/**
 * @file latency-manager.ts
 * @description Enterprise Latency Manager for EAOS v2.
 * Monitors global network telemetry: Round-Trip Time (RTT), packet loss %, bandwidth capacity, and network quality scores.
 *
 * @architecture Global Geo-Distributed Infrastructure Layer
 * @cohesion High - Focused on inter-region network latency telemetry, quality indexing, and predictive network routing input.
 */

export interface RegionLatencyMetric {
  sourceRegion: string;
  targetRegion: string;
  rttMs: number;
  packetLossPct: number;
  bandwidthMbps: number;
  qualityIndex: number; // 0-100 score
  measuredAt: Date;
}

export class LatencyManager {
  private static instance: LatencyManager;
  private metricsMap: Map<string, RegionLatencyMetric> = new Map();

  private constructor() {
    this.seedDefaultMetrics();
  }

  public static getInstance(): LatencyManager {
    if (!LatencyManager.instance) {
      LatencyManager.instance = new LatencyManager();
    }
    return LatencyManager.instance;
  }

  private seedDefaultMetrics(): void {
    this.recordMetric('us-central1', 'europe-west1', 82, 0.01, 10000);
    this.recordMetric('us-central1', 'asia-southeast1', 172, 0.02, 10000);
    this.recordMetric('europe-west1', 'asia-southeast1', 145, 0.01, 10000);
  }

  /**
   * Records a latency telemetry measurement between two regions.
   */
  public recordMetric(
    sourceRegion: string,
    targetRegion: string,
    rttMs: number,
    packetLossPct = 0,
    bandwidthMbps = 10000
  ): RegionLatencyMetric {
    const key = `${sourceRegion}->${targetRegion}`;
    // Compute quality index: 100 - (RTT/5 + Loss*10)
    const qualityIndex = Math.max(0, Math.min(100, Math.round(100 - (rttMs / 5 + packetLossPct * 10))));

    const metric: RegionLatencyMetric = {
      sourceRegion,
      targetRegion,
      rttMs,
      packetLossPct,
      bandwidthMbps,
      qualityIndex,
      measuredAt: new Date()
    };

    this.metricsMap.set(key, metric);
    return metric;
  }

  public getMetric(sourceRegion: string, targetRegion: string): RegionLatencyMetric | null {
    const key = `${sourceRegion}->${targetRegion}`;
    return this.metricsMap.get(key) || null;
  }

  public listMetrics(): RegionLatencyMetric[] {
    return Array.from(this.metricsMap.values());
  }
}
