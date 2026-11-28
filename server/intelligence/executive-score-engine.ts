/**
 * @file executive-score-engine.ts
 * @description Computes granular, explainable executive ratings (0-100) across operational, financial, and product vectors.
 */

import { EnterpriseStateManager } from "../core/state/enterprise-state-manager";

export interface ExecutiveScores {
  growthScore: number;
  revenueScore: number;
  operationalScore: number;
  audienceScore: number;
  stabilityScore: number;
  overallHealthScore: number;
  explanations: {
    growth: string;
    revenue: string;
    operational: string;
    audience: string;
    stability: string;
  };
}

export class ExecutiveScoreEngine {
  /**
   * Compiles explainable executive scores.
   */
  public static calculateScores(): ExecutiveScores {
    const state = EnterpriseStateManager.getCurrentState();

    // 1. Calculate Growth Score
    const yoyGrowth = state.finance?.revenue?.yearOverYearGrowthPercent || 10;
    const targetAchievement = state.finance?.revenue?.quarterlyTargetAchievementPercent || 90;
    let growthBase = (yoyGrowth * 4) + (targetAchievement * 0.6);
    const growthScore = Math.min(100, Math.max(30, Math.round(growthBase)));

    const growthExplanation = `Growth rating of ${growthScore}/100 is fueled by a YoY expansion of ${yoyGrowth}% and a quarterly target pacing of ${targetAchievement}%.`;

    // 2. Calculate Revenue Score
    const mrr = state.finance?.revenue?.monthlyRecurringRevenueMRR || 10000;
    const margin = state.finance?.profitability?.grossMarginPercent || 70;
    const runway = state.finance?.profitability?.runwayMonths || 12;
    let revenueBase = (margin * 0.5) + (Math.min(runway, 12) * 4) + 10;
    if (runway < 6) revenueBase -= 20; // Severe runway penalty
    const revenueScore = Math.min(100, Math.max(25, Math.round(revenueBase)));

    const revenueExplanation = `Revenue index sits at ${revenueScore}/100. Gross margins remain healthy at ${margin}%, backed by ${runway.toFixed(1)} months of cash runway.`;

    // 3. Calculate Operational Score
    const deployFreq = state.engineering?.delivery?.deploymentFrequencyDaily || 1;
    const activePrs = state.engineering?.activity?.activePullRequestsCount || 0;
    const codeCoverage = state.engineering?.health?.codeTestCoveragePercent || 75;
    let opsBase = (codeCoverage * 0.6) + (Math.min(deployFreq, 5) * 6) + 20;
    if (activePrs > 15) opsBase -= 5; // Bottleneck penalty
    const operationalScore = Math.min(100, Math.max(30, Math.round(opsBase)));

    const operationalExplanation = `Operational rating matches ${operationalScore}/100. Supported by ${deployFreq.toFixed(1)} daily deployments and a codebase test coverage of ${codeCoverage}%.`;

    // 4. Calculate Audience Score
    const ytViews = state.marketing?.channels?.youtubeTotalViews30d || 0;
    const ytSubs = state.marketing?.channels?.youtubeSubscriberCount || 0;
    const newsletterOpenRate = state.marketing?.channels?.newsletterOpenRatePercent || 25;
    let audienceBase = (newsletterOpenRate * 1.2) + (ytSubs > 0 ? Math.log10(ytSubs) * 8 : 15) + (ytViews > 0 ? Math.log10(ytViews) * 6 : 10);
    const audienceScore = Math.min(100, Math.max(30, Math.round(audienceBase)));

    const audienceExplanation = `Audience index achieves ${audienceScore}/100, driven by an active subscriber roster of ${ytSubs.toLocaleString()} and organic content views.`;

    // 5. Calculate Stability Score
    const uptime = state.infrastructure?.availability?.overallSystemUptimePercent || 99.9;
    const crashFree = state.product?.performance?.crashFreeUsersPercent || 99.0;
    const changeFailure = state.engineering?.delivery?.changeFailureRatePercent || 0;
    let stabilityBase = ((uptime - 95) * 10) + ((crashFree - 95) * 8);
    stabilityBase -= (changeFailure * 0.5);
    const stabilityScore = Math.min(100, Math.max(30, Math.round(stabilityBase)));

    const stabilityExplanation = `Stability rating scores ${stabilityScore}/100. Maintained via ${uptime.toFixed(3)}% uptime averages and ${crashFree.toFixed(2)}% crash-free user thresholds.`;

    // 6. Overall Executive Health Score (weighted combination)
    const overallHealthScore = Math.round(
      (growthScore * 0.2) +
      (revenueScore * 0.25) +
      (operationalScore * 0.15) +
      (audienceScore * 0.2) +
      (stabilityScore * 0.2)
    );

    return {
      growthScore,
      revenueScore,
      operationalScore,
      audienceScore,
      stabilityScore,
      overallHealthScore,
      explanations: {
        growth: growthExplanation,
        revenue: revenueExplanation,
        operational: operationalExplanation,
        audience: audienceExplanation,
        stability: stabilityExplanation,
      },
    };
  }
}
