/**
 * @file trend-engine.ts
 * @description Analyzes the historical journey of EnterpriseState metrics to detect growth, decline, stagnation, acceleration, and volatility.
 */

import { EnterpriseStateManager } from "../core/state/enterprise-state-manager";
import { EnterpriseState } from "../core/state/enterprise-state";

export interface TrendAnalysis {
  metricKey: string;
  displayName: string;
  currentValue: number;
  direction: "GROWING" | "DECLINING" | "STABLE" | "ACCELERATING" | "DECELERATING" | "VOLATILE";
  slope: number;
  volatility: number; // Standard deviation over mean
  acceleration: number; // Change in delta
  status: "CRITICAL" | "WARNING" | "HEALTHY" | "OPTIMAL";
  history: { timestamp: string; value: number }[];
  summary: string;
}

export class TrendEngine {
  /**
   * Generates analytical trends for core Enterprise KPIs.
   * HONESTY (SISA 2b): HANYA dari snapshot riwayat nyata.
   * DULU: bila riwayat < 3 titik, dibuat kurva historis sintetis
   * 6 langkah dari state saat ini (diskalakan 4% per langkah +
   * Math.sin) sehingga grafik tampak seperti tren terukur padahal
   * tidak ada satu pun titik historis nyata. Sekarang: riwayat
   * < 3 titik -> array kosong ("Belum ada data"); tiap metrik butuh
   * >= 3 titik terukur. Konsumen menampilkan "Belum ada data" bila
   * array kosong — jangan gambar kurva sintetis.
   */
  public static analyzeTrends(): TrendAnalysis[] {
    const rawHistory = EnterpriseStateManager.getHistory();

    // Tanpa minimal 3 snapshot nyata, tidak ada tren yang bisa dihitung.
    if (rawHistory.length < 3) {
      return [];
    }

    const historyPool: EnterpriseState[] = [];
    // Use actual real data snapshots only.
    for (let i = rawHistory.length - 1; i >= 0; i--) {
      historyPool.push(rawHistory[i].state);
    }

    const metricsToAnalyze = [
      {
        key: "finance.revenue.monthlyRecurringRevenueMRR",
        name: "Monthly Recurring Revenue (MRR)",
        extractor: (s: EnterpriseState) => s.finance?.revenue?.monthlyRecurringRevenueMRR ?? null,
      },
      {
        key: "marketing.channels.youtubeSubscriberCount",
        name: "YouTube Subscribers",
        extractor: (s: EnterpriseState) => s.marketing?.channels?.youtubeSubscriberCount ?? null,
      },
      {
        key: "marketing.channels.youtubeTotalViews30d",
        name: "YouTube Monthly Views",
        extractor: (s: EnterpriseState) => s.marketing?.channels?.youtubeTotalViews30d ?? null,
      },
      {
        key: "product.engagement.dailyActiveUsersDAU",
        name: "Daily Active Users (DAU)",
        extractor: (s: EnterpriseState) => s.product?.engagement?.dailyActiveUsersDAU ?? null,
      },
      {
        key: "engineering.delivery.deploymentFrequencyDaily",
        name: "Daily Deployment Frequency",
        extractor: (s: EnterpriseState) => s.engineering?.delivery?.deploymentFrequencyDaily ?? null,
      },
      {
        key: "infrastructure.availability.overallSystemUptimePercent",
        name: "Overall System Uptime",
        extractor: (s: EnterpriseState) => s.infrastructure?.availability?.overallSystemUptimePercent ?? null,
      }
    ];

    // NULLABLE: metrik tanpa minimal 3 titik terukur TIDAK
    // menghasilkan TrendAnalysis — tren dari 1-2 titik (apalagi 0)
    // adalah karangan. Konsumen menerima array yang lebih pendek /
    // kosong dan menampilkan "Belum ada data".
    return metricsToAnalyze.map((m): TrendAnalysis | null => {
      // Hanya titik yang terukur yang masuk seri; null = belum ada data.
      const values = historyPool
        .map(s => ({
          timestamp: s.timestamp || new Date().toISOString(),
          value: m.extractor(s),
        }))
        .filter((v): v is { timestamp: string; value: number } => v.value != null);

      if (values.length < 3) return null;

      const numValues = values.map(v => v.value);
      const len = numValues.length;

      // Calculate simple regression slope
      let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
      for (let i = 0; i < len; i++) {
        sumX += i;
        sumY += numValues[i];
        sumXY += i * numValues[i];
        sumXX += i * i;
      }
      const slope = len > 1 ? (len * sumXY - sumX * sumY) / (len * sumXX - sumX * sumX) : 0;

      // Calculate Volatility (Standard Deviation / Mean)
      const mean = numValues.reduce((a, b) => a + b, 0) / len;
      const variance = len > 1 ? numValues.map(v => Math.pow(v - mean, 2)).reduce((a, b) => a + b, 0) / (len - 1) : 0;
      const stdDev = Math.sqrt(variance);
      const volatility = mean > 0 ? stdDev / mean : 0;

      // Calculate Acceleration (Change in slope in the second half vs first half)
      let acceleration = 0;
      if (len >= 4) {
        const mid = Math.floor(len / 2);
        const firstHalf = numValues.slice(0, mid);
        const secondHalf = numValues.slice(mid);
        
        const firstMean = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
        const secondMean = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
        
        const firstSlope = (firstHalf[firstHalf.length - 1] - firstHalf[0]) / (firstHalf.length - 1 || 1);
        const secondSlope = (secondHalf[secondHalf.length - 1] - secondHalf[0]) / (secondHalf.length - 1 || 1);
        
        acceleration = secondSlope - firstSlope;
      }

      // Classify overall direction
      let direction: TrendAnalysis["direction"] = "STABLE";
      const pctChange = mean > 0 ? (slope / mean) * 100 : 0;

      if (volatility > 0.15) {
        direction = "VOLATILE";
      } else if (pctChange > 2) {
        direction = acceleration > 0.5 ? "ACCELERATING" : "GROWING";
      } else if (pctChange < -2) {
        direction = acceleration < -0.5 ? "DECELERATING" : "DECLINING";
      } else {
        direction = "STABLE";
      }

      // Classify health status of the trend
      let status: TrendAnalysis["status"] = "HEALTHY";
      if (direction === "DECLINING" || direction === "DECELERATING") {
        status = "WARNING";
      } else if (direction === "VOLATILE") {
        status = "CRITICAL";
      } else if (direction === "GROWING" || direction === "ACCELERATING") {
        status = "OPTIMAL";
      }

      // Create highly articulate, non-hallucinated summary text
      const latestVal = numValues[len - 1];
      const initialVal = numValues[0];
      const delta = latestVal - initialVal;
      const deltaPct = initialVal > 0 ? parseFloat(((delta / initialVal) * 100).toFixed(1)) : 0;
      const changeWord = delta >= 0 ? "increase" : "decrease";

      let summary = `${m.name} is currently ${direction.toLowerCase()} at ${latestVal.toLocaleString()} (a historical ${changeWord} of ${Math.abs(deltaPct)}% over analyzed snapshots).`;
      if (volatility > 0.1) {
        summary += ` Significant volatility of ${(volatility * 100).toFixed(1)}% detected in operations.`;
      }

      return {
        metricKey: m.key,
        displayName: m.name,
        currentValue: latestVal,
        direction,
        slope,
        volatility,
        acceleration,
        status,
        history: values,
        summary
      };
    }).filter((t): t is TrendAnalysis => t !== null);
  }
}
