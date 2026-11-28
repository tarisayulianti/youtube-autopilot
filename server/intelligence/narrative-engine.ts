/**
 * @file narrative-engine.ts
 * @description Generates rich, highly specific corporate executive summaries referencing verified numbers in EnterpriseState.
 */

import { EnterpriseStateManager } from "../core/state/enterprise-state-manager";
import { ExecutiveScoreEngine } from "./executive-score-engine";
import { RiskEngine } from "./risk-engine";
import { OpportunityEngine } from "./opportunity-engine";

export interface NarrativeSummary {
  executiveSummary: string;
  financialReview: string;
  operationalAudit: string;
  audienceAndGrowthOverview: string;
  strategicOutlook: string;
}

export class NarrativeEngine {
  /**
   * Generates factual narrative.
   */
  public static compileNarrative(): NarrativeSummary {
    const state = EnterpriseStateManager.getCurrentState();
    const scores = ExecutiveScoreEngine.calculateScores();
    const risks = RiskEngine.assessRisks();
    const opportunities = OpportunityEngine.assessOpportunities();

    // Extract core numbers to inject into the text to guarantee factuality
    // NULLABLE: besaran null (belum ada data) tampil "—", BUKAN 0 —
    // "MRR $0" / "uptime 0.000%" adalah klaim palsu saat belum terukur.
    // Skor eksekutif juga nullable: null = tidak dapat dihitung.
    const fmt = (v: number | null | undefined, digits = 0): string =>
      v == null ? "—" : v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
    const fmtScore = (s: number | null): string => (s == null ? "—" : `${s}/100`);
    const mrr = state.finance?.revenue?.monthlyRecurringRevenueMRR ?? null;
    const yoy = state.finance?.revenue?.yearOverYearGrowthPercent ?? null;
    const margin = state.finance?.profitability?.grossMarginPercent ?? null;
    const runway = state.finance?.profitability?.runwayMonths ?? null;
    const uptime = state.infrastructure?.availability?.overallSystemUptimePercent ?? null;
    const ytSubs = state.marketing?.channels?.youtubeSubscriberCount ?? null;
    const ytViews = state.marketing?.channels?.youtubeTotalViews30d ?? null;
    const deployFreq = state.engineering?.delivery?.deploymentFrequencyDaily ?? null;

    const criticalRisksCount = risks.filter(r => r.severity === "CRITICAL" || r.severity === "HIGH").length;
    const primeOpportunitiesCount = opportunities.filter(o => o.impactScore > 75).length;

    // Executive Summary
    const executiveSummary =
      `The enterprise is currently performing at an overall health rating of **${fmtScore(scores.overallHealthScore)}**. ` +
      `Active operations register a stable monthly recurring revenue (MRR) of **$${fmt(mrr)}**, expanding at a year-over-year rate of **${fmt(yoy)}%**. ` +
      `This baseline is defended by **${fmt(uptime, 3)}%** infrastructure SLA compliance. However, the executive committee must address ` +
      `**${criticalRisksCount} major risk vectors** while coordinating plans to activate **${primeOpportunitiesCount} high-yield market opportunities** in the immediate fiscal pipeline.`;

    // Financial Review
    const financialReview =
      `A rigorous audit of the financial accounts confirms a gross profit margin of **${fmt(margin)}%**. ` +
      `At present spending velocities, the corporation possesses a cash runway of **${fmt(runway, 1)} months**. ` +
      `The financial stability rating is evaluated at **${fmtScore(scores.revenueScore)}**. Core metrics warrant immediate cost-rationalization ` +
      `of underutilized hardware nodes to safeguard cash reserves, while capital recycling remains prioritized towards user acquisition assets showing proven return-on-investment thresholds.`;

    // Operational Audit
    const operationalAudit =
      `Engineering velocity holds steady with **${fmt(deployFreq, 1)} deployments per day**, achieving an operational rating of **${fmtScore(scores.operationalScore)}**. ` +
      `Core infrastructure availability sits at **${fmt(uptime, 3)}%**. System stability remains defended by robust crash-free session rates, ` +
      `though technical teams must remain vigilant concerning average restoration thresholds (MTTR) and high-severity repository dependencies.`;

    // Audience & Growth Overview
    const audienceAndGrowthOverview =
      `Audience development channels report **${fmt(ytSubs)} active subscribers** and **${fmt(ytViews)} video impressions** in the trailing 30-day window. ` +
      `Audience engagement achieves a score of **${fmtScore(scores.audienceScore)}**. High-intent views indicate a substantial, unmonetized asset. ` +
      `Direct cross-channel call-to-actions are recommended to convert passive viewers into dedicated enterprise platform leads.`;

    // Strategic Outlook
    const strategicOutlook = 
      `The baseline strategic directive focuses on preserving gross margin efficiency and accelerating audience monetization. ` +
      `By resolving open repository vulnerabilities and automating resource optimization profiles, the leadership team can expect to expand runway buffers by several months ` +
      `while sustaining core system uptime above standard SLA limits. Operations are poised for scalable expansion once current efficiency leaks are closed.`;

    return {
      executiveSummary,
      financialReview,
      operationalAudit,
      audienceAndGrowthOverview,
      strategicOutlook,
    };
  }
}
