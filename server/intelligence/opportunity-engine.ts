/**
 * @file opportunity-engine.ts
 * @description Scans EnterpriseState nodes to identify financial, organizational, content, and system resource optimization opportunities.
 */

import { EnterpriseStateManager } from "../core/state/enterprise-state-manager";

export interface OpportunityFactor {
  id: string;
  category: "REVENUE" | "CONTENT" | "OPERATIONS" | "ASSET";
  title: string;
  description: string;
  impactScore: number; // 0 - 100 range
  confidence: number;  // 0 - 100 range
  measurableMetric: string;
}

export class OpportunityEngine {
  /**
   * Evaluates opportunities inside EnterpriseState.
   */
  public static assessOpportunities(): OpportunityFactor[] {
    const state = EnterpriseStateManager.getCurrentState();
    const opportunities: OpportunityFactor[] = [];

    // Opportunity 1: Underutilized Cloud Capacity & Wasted Infrastructure Spend
    const wastedCloud = state.infrastructure?.cost?.idleResourceWastedSpendUSD || 0;
    if (wastedCloud > 50) {
      opportunities.push({
        id: "opp-ops-01",
        category: "ASSET",
        title: "Reclaim Idle Infrastructure Spend",
        description: `Optimize cloud resources to reclaim $${wastedCloud.toLocaleString()} in monthly idle server waste, instantly strengthening overall gross margins.`,
        impactScore: Math.min(100, Math.round((wastedCloud / (state.infrastructure?.cost?.cloudSpendCurrentMonthUSD || 1)) * 150)),
        confidence: 95,
        measurableMetric: `wastedCloudSpend: $${wastedCloud}`
      });
    }

    // Opportunity 2: High Customer LTV to CAC leverage ratio
    // NULLABLE: DULU CAC fallback `LTV / 4` — CAC karangan dari LTV.
    // Rasio hanya dinilai bila LTV DAN CAC keduanya terukur.
    const ltv = state.customers?.retention?.customerLifetimeValueLTVUSD ?? null;
    const cac = state.finance?.cost?.customerAcquisitionCostCAC ?? null;
    const ltvCacRatio = ltv != null && cac != null && cac > 0 ? ltv / cac : 0;
    if (ltv != null && cac != null && ltvCacRatio > 3) {
      opportunities.push({
        id: "opp-rev-02",
        category: "REVENUE",
        title: "Accelerate Paid Growth Ingestion",
        description: `Current Customer Lifetime Value (LTV: $${ltv.toLocaleString()}) to Acquisition Cost (CAC: $${cac.toLocaleString()}) ratio is highly attractive at ${ltvCacRatio.toFixed(1)}x. Aggressive marketing budgets are justified to expand the active sales funnel.`,
        impactScore: Math.min(100, Math.round(ltvCacRatio * 10)),
        confidence: 90,
        measurableMetric: `LTV/CAC Ratio: ${ltvCacRatio.toFixed(2)}x`
      });
    }

    // Opportunity 3: High-Performing Content Category & Channels
    const youtubeViews = state.marketing?.channels?.youtubeTotalViews30d || 0;
    if (youtubeViews > 1000) {
      opportunities.push({
        id: "opp-mkt-03",
        category: "CONTENT",
        title: "Leverage High YouTube Engagement Engine",
        description: `Channel activity exhibits stable performance with ${youtubeViews.toLocaleString()} monthly views. Launch structured lead magnets or community newsletters directly inside video descriptions to capture downstream subscribers.`,
        impactScore: Math.min(100, Math.round(youtubeViews / 10000) + 40),
        confidence: 85,
        measurableMetric: `monthlyViews: ${youtubeViews.toLocaleString()}`
      });
    }

    // Opportunity 4: Unutilized Google Drive Storage Asset
    const storageQuota = state.google?.drive?.storageQuotaBytes || 0;
    const storageUsed = state.google?.drive?.usedBytes || 0;
    const usagePercent = storageQuota > 0 ? (storageUsed / storageQuota) * 100 : 0;
    if (storageQuota > 0 && usagePercent < 30) {
      opportunities.push({
        id: "opp-ast-04",
        category: "ASSET",
        title: "Leverage Unused Collaborative Workspace Assets",
        description: `Cloud storage capacity is extremely underutilized at only ${usagePercent.toFixed(1)}% of available quota. Create central file repositories for engineering assets and marketing resources to reduce external tool dependencies.`,
        impactScore: 45,
        confidence: 98,
        measurableMetric: `storageUtilizationPct: ${usagePercent.toFixed(2)}%`
      });
    }

    // Opportunity 5: High NPS/CSAT Customer Loyalty Expansion
    const nps = state.customers?.satisfaction?.netPromoterScoreNPS || 0;
    if (nps > 50) {
      opportunities.push({
        id: "opp-rev-05",
        category: "REVENUE",
        title: "Upsell / Expand Existing Loyal Userbase",
        description: `Executive satisfaction index is high (NPS: ${nps}). Mobilize account management teams to upsell enterprise expansion licenses or introduce early access features to high-retention segments.`,
        impactScore: Math.min(100, Math.round(nps * 1.1)),
        confidence: 88,
        measurableMetric: `netPromoterScore: ${nps}`
      });
    }

    // Default opportunity when none match
    // NULLABLE: placeholder "Standard Operational Tuning" hanya sah bila
    // minimal satu masukan opportunity di atas TERUKUR. Tanpa data sama
    // sekali, kembalikan [] — bukan peluang karangan (impact 30,
    // confidence 90) dari nol data.
    const anyOpportunityInputMeasured =
      state.infrastructure?.cost?.idleResourceWastedSpendUSD != null ||
      state.customers?.retention?.customerLifetimeValueLTVUSD != null ||
      state.finance?.cost?.customerAcquisitionCostCAC != null ||
      state.marketing?.channels?.youtubeTotalViews30d != null ||
      state.google?.drive?.storageQuotaBytes != null ||
      state.customers?.satisfaction?.netPromoterScoreNPS != null;
    if (opportunities.length === 0 && anyOpportunityInputMeasured) {
      opportunities.push({
        id: "opp-def-01",
        category: "OPERATIONS",
        title: "Standard Operational Tuning",
        description: "Benchmark operational workflows against industry guidelines to discover internal efficiency improvements.",
        impactScore: 30,
        confidence: 90,
        measurableMetric: "baselineEvaluation"
      });
    }

    return opportunities;
  }
}
