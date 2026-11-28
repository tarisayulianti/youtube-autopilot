/**
 * @file feature-extractor.ts
 * @description Extracts normalized, mathematical, statistical, and operational feature sets from state snapshots.
 */

import { EnterpriseStateManager } from "../../core/state/enterprise-state-manager";
import { EnterpriseState } from "../../connectors/normalization/enterprise-state-adapter";
import { FeatureDescriptor, FeatureVector } from "./feature-types";

export class FeatureExtractor {
  /**
   * Helper to calculate statistics over a numeric series.
   */
  public static computeStats(values: number[]) {
    if (values.length === 0) return { mean: 0, stdDev: 0, zScore: 0, volatility: 0, trend: "STABLE" as const };
    
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (values.length || 1);
    const stdDev = Math.sqrt(variance);
    const currentVal = values[values.length - 1];
    const zScore = stdDev > 0 ? (currentVal - mean) / stdDev : 0;
    const volatility = mean !== 0 ? (stdDev / Math.abs(mean)) : 0;

    let trend: "RISING" | "FALLING" | "STABLE" | "VOLATILE" = "STABLE";
    if (values.length >= 2) {
      const delta = values[values.length - 1] - values[0];
      if (volatility > 0.3) {
        trend = "VOLATILE";
      } else if (delta > mean * 0.02) {
        trend = "RISING";
      } else if (delta < -mean * 0.02) {
        trend = "FALLING";
      }
    }

    return { mean, stdDev, zScore, volatility, trend };
  }

  /**
   * Extracts feature descriptors and feature vectors from the current and historical enterprise state.
   */
  public static extractFeatures(): { descriptors: FeatureDescriptor[]; vector: FeatureVector } {
    const currentState = EnterpriseStateManager.getCurrentState() as unknown as EnterpriseState;
    const historySnapshots = EnterpriseStateManager.getHistory();

    const states: EnterpriseState[] = historySnapshots.length > 0
      ? historySnapshots.map((h) => h.state as unknown as EnterpriseState)
      : [currentState];

    const timestamp = new Date().toISOString();

    const descriptors: FeatureDescriptor[] = [];
    const vector: FeatureVector = {
      timestamp,
      financial: {},
      marketing: {},
      infrastructure: {},
      security: {},
      product: {}
    };

    const computeStats = FeatureExtractor.computeStats;

    // 1. Financial Features
    // NULLABLE: seri hanya dari titik terukur; besaran null dilewati
    // (tidak masuk vector/deskriptor) — JANGAN jadi 0 atau angka lain.
    const mrrSeries = states
      .map((s) => s.finance?.revenue?.monthlyRecurringRevenueMRR ?? null)
      .filter((v): v is number => v != null);
    const mrrStats = computeStats(mrrSeries);
    const currentMRR = currentState.finance?.revenue?.monthlyRecurringRevenueMRR ?? null;
    // K4 (28 Nov 2026): DULU `runwayMonths || 12` — begitu state di-nol-kan,
    // 0 || 12 = 12 bulan runway karangan. Sekarang: runway hanya dipakai bila
    // > 0 (data nyata); bila tidak ada, kunci + deskriptornya dilewati.
    const runway = currentState.finance?.profitability?.runwayMonths ?? null;
    const burn = currentState.finance?.profitability?.burnRateMonthlyUSD ?? null;

    if (currentMRR != null) {
      vector.financial["monthlyRecurringRevenueMRR"] = currentMRR;
      vector.financial["mrrGrowthRatePct"] = mrrSeries.length >= 2 && mrrSeries[0] > 0
        ? ((currentMRR - mrrSeries[0]) / mrrSeries[0]) * 100
        : 0;
      descriptors.push(
        {
          key: "fin_mrr",
          name: "Monthly Recurring Revenue (MRR)",
          category: "FINANCIAL",
          value: currentMRR,
          unit: "USD",
          baseline: mrrStats.mean,
          zScore: mrrStats.zScore,
          volatility: mrrStats.volatility,
          trendDirection: mrrStats.trend,
          description: "Core recurring financial yield baseline.",
          calculatedAt: timestamp
        }
      );
    }
    if (burn != null) {
      vector.financial["burnRateMonthlyUSD"] = burn;
    }
    if (runway != null && runway > 0) {
      vector.financial["runwayMonths"] = runway;
    }
    if (runway != null && runway > 0) {
      descriptors.push(
        {
          key: "fin_runway",
          name: "Runway Remaining Months",
          category: "FINANCIAL",
          value: runway,
          unit: "Months",
          baseline: 12,
          zScore: runway < 6 ? -2.0 : 0,
          volatility: 0.1,
          trendDirection: runway < 6 ? "FALLING" : "STABLE",
          description: "Capital runway duration before exhaustion.",
          calculatedAt: timestamp
        }
      );
    }

    // 2. Marketing / Channel Features
    // NULLABLE: hanya besaran terukur yang masuk vector/deskriptor.
    const viewsSeries = states
      .map((s) => s.marketing?.channels?.youtubeTotalViews30d ?? null)
      .filter((v): v is number => v != null);
    const viewsStats = computeStats(viewsSeries);
    const currentViews = currentState.marketing?.channels?.youtubeTotalViews30d ?? null;
    const currentSubs = currentState.marketing?.channels?.youtubeSubscriberCount ?? null;
    const currentWatchTime = currentState.marketing?.channels?.youtubeWatchTimeHours30d ?? null;

    if (currentViews != null) {
      vector.marketing["youtubeTotalViews30d"] = currentViews;
      descriptors.push(
        {
          key: "mkt_views_30d",
          name: "YouTube 30-Day Total Views",
          category: "MARKETING",
          value: currentViews,
          unit: "Views",
          baseline: viewsStats.mean,
          zScore: viewsStats.zScore,
          volatility: viewsStats.volatility,
          trendDirection: viewsStats.trend,
          description: "30-day top-of-funnel audience reach volume.",
          calculatedAt: timestamp
        }
      );
    }
    if (currentSubs != null) {
      vector.marketing["youtubeSubscriberCount"] = currentSubs;
      descriptors.push(
        {
          key: "mkt_subscribers",
          name: "YouTube Subscribers",
          category: "MARKETING",
          value: currentSubs,
          unit: "Subscribers",
          baseline: currentSubs,
          zScore: 0,
          volatility: 0.05,
          trendDirection: "RISING",
          description: "Total audience size across owned primary channel.",
          calculatedAt: timestamp
        }
      );
    }
    if (currentWatchTime != null) {
      vector.marketing["youtubeWatchTimeHours30d"] = currentWatchTime;
    }

    // 3. Infrastructure Features
    // NULLABLE: DULU fallback karangan `|| 99.9` (uptime), `|| 120`
    // (latensi), `|| 0.05` (error rate) — angka-angka itu tampil sebagai
    // hasil ukur padahal tidak ada sumbernya. Sekarang: besaran null
    // dilewati (tidak masuk vector/deskriptor).
    const uptimeSeries = states
      .map((s) => s.infrastructure?.availability?.overallSystemUptimePercent ?? null)
      .filter((v): v is number => v != null);
    const uptimeStats = computeStats(uptimeSeries);
    const currentUptime = currentState.infrastructure?.availability?.overallSystemUptimePercent ?? null;
    const avgLatency = currentState.infrastructure?.availability?.apiResponseTimeAvgMs ?? null;
    const errorRate = currentState.infrastructure?.availability?.errorRate4xxAnd5xxPercent ?? null;

    if (currentUptime != null) {
      vector.infrastructure["overallSystemUptimePercent"] = currentUptime;
      descriptors.push(
        {
          key: "inf_uptime",
          name: "System Availability (Uptime)",
          category: "INFRASTRUCTURE",
          value: currentUptime,
          unit: "%",
          baseline: uptimeStats.mean,
          zScore: uptimeStats.zScore,
          volatility: uptimeStats.volatility,
          trendDirection: currentUptime < 99.5 ? "FALLING" : "STABLE",
          description: "Platform system availability percentage.",
          calculatedAt: timestamp
        }
      );
    }
    if (avgLatency != null) {
      vector.infrastructure["apiResponseTimeAvgMs"] = avgLatency;
      descriptors.push(
        {
          key: "inf_latency_avg",
          name: "Average API Response Latency",
          category: "INFRASTRUCTURE",
          value: avgLatency,
          unit: "ms",
          baseline: 120,
          zScore: avgLatency > 200 ? 2.2 : 0,
          volatility: 0.08,
          trendDirection: avgLatency > 200 ? "RISING" : "STABLE",
          description: "Average API response latency threshold.",
          calculatedAt: timestamp
        }
      );
    }
    if (errorRate != null) {
      vector.infrastructure["errorRatePercent"] = errorRate;
    }

    // 4. Security Features
    // NULLABLE: DULU `codeTestCoveragePercent || 90` — 90% karangan saat
    // belum terukur. Jumlah vuln hanya dihitung bila minimal satu
    // tingkat terukur; bila semuanya null, deskriptor dilewati (0 vuln
    // tanpa sumber = klaim "aman" yang tak berdasar).
    const vulnObj = currentState.engineering?.health?.securityVulnerabilitiesCount;
    const vulnMeasured =
      vulnObj?.critical ?? vulnObj?.high ?? vulnObj?.medium ?? vulnObj?.low;
    const vulns = vulnMeasured == null
      ? null
      : (vulnObj?.critical ?? 0) + (vulnObj?.high ?? 0);
    const coverage = currentState.engineering?.health?.codeTestCoveragePercent ?? null;

    if (vulns != null) {
      vector.security["unresolvedVulnerabilitiesCount"] = vulns;
      descriptors.push(
        {
          key: "sec_vulnerabilities",
          name: "Critical & High Security Vulnerabilities",
          category: "SECURITY",
          value: vulns,
          unit: "Vulnerabilities",
          baseline: 0,
          zScore: vulns > 0 ? 2.5 : 0,
          volatility: 0.2,
          trendDirection: vulns > 0 ? "RISING" : "STABLE",
          description: "Count of unresolved critical/high security vulnerabilities.",
          calculatedAt: timestamp
        }
      );
    }
    if (coverage != null) {
      vector.security["codeTestCoveragePercent"] = coverage;
    }

    // 5. Product Features
    // NULLABLE: hanya besaran terukur yang masuk vector/deskriptor.
    const dau = currentState.product?.engagement?.dailyActiveUsersDAU ?? null;
    const mau = currentState.product?.engagement?.monthlyActiveUsersMAU ?? null;
    if (dau != null) {
      vector.product["dailyActiveUsersDAU"] = dau;
      descriptors.push(
        {
          key: "prd_dau",
          name: "Daily Active Users (DAU)",
          category: "PRODUCT",
          value: dau,
          unit: "Users",
          baseline: dau,
          zScore: 0,
          volatility: 0.05,
          trendDirection: "RISING",
          description: "Daily unique active platform users.",
          calculatedAt: timestamp
        }
      );
    }
    if (mau != null) {
      vector.product["monthlyActiveUsersMAU"] = mau;
    }

    return { descriptors, vector };
  }
}
