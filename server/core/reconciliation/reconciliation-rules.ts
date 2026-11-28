/**
 * @file reconciliation-rules.ts
 * @description Defines cross-connector validation rules and logic.
 */

export interface ReconciliationRule {
  id: string;
  name: string;
  category: "Marketing" | "Sales" | "Infrastructure" | "Engineering" | "Workspace";
  description: string;
  sourceConnector: string;
  targetConnector: string;
  tolerancePercent: number;
}

export interface RuleEvaluation {
  isConsistent: boolean;
  expected: number;
  actual: number;
  delta: number;
  confidence: number;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  rootCauses: string[];
}

export class RuleEngine {
  public static getStandardRules(): ReconciliationRule[] {
    return [
      {
        id: "mkt_yt_ga4",
        name: "YouTube vs GA4 Traffic",
        category: "Marketing",
        description: "Validates YouTube referral traffic against GA4 acquisition data",
        sourceConnector: "youtube",
        targetConnector: "google-analytics-4",
        tolerancePercent: 15,
      },
      {
        id: "mkt_ga4_gsc",
        name: "GA4 vs Search Console",
        category: "Marketing",
        description: "Validates organic search sessions between GA4 and GSC",
        sourceConnector: "google-analytics-4",
        targetConnector: "google-search-console",
        tolerancePercent: 10,
      },
      {
        id: "sls_ga4_stripe",
        name: "GA4 Conversions vs Stripe Revenue",
        category: "Sales",
        description: "Validates tracked eCommerce conversions against actual billed Stripe revenue",
        sourceConnector: "google-analytics-4",
        targetConnector: "stripe-enterprise",
        tolerancePercent: 5,
      },
      {
        id: "sls_stripe_finance",
        name: "Stripe Revenue vs Enterprise Finance",
        category: "Sales",
        description: "Validates cleared Stripe payouts against internal financial ledgers",
        sourceConnector: "stripe-enterprise",
        targetConnector: "enterprise-finance",
        tolerancePercent: 0,
      },
      {
        id: "inf_cf_supa",
        name: "Cloudflare vs Supabase Traffic",
        category: "Infrastructure",
        description: "Validates edge requests against database query load",
        sourceConnector: "cloudflare-enterprise",
        targetConnector: "supabase-enterprise",
        tolerancePercent: 25,
      },
      {
        id: "inf_supa_latency",
        name: "Supabase vs API Latency",
        category: "Infrastructure",
        description: "Validates that database query load correlates with API latency metrics",
        sourceConnector: "supabase-enterprise",
        targetConnector: "api-latency",
        tolerancePercent: 15,
      },
      {
        id: "eng_gh_avail",
        name: "GitHub Deployments vs Availability",
        category: "Engineering",
        description: "Validates that high deployment frequency doesn't degrade platform uptime",
        sourceConnector: "github-enterprise",
        targetConnector: "platform", 
        tolerancePercent: 0,
      },
      {
        id: "wrk_cal_prod",
        name: "Calendar Activity vs Productivity Metrics",
        category: "Workspace",
        description: "Validates calendar meeting density against internal productivity velocity",
        sourceConnector: "google-calendar",
        targetConnector: "productivity-metrics",
        tolerancePercent: 20,
      }
    ];
  }

  public static evaluateRule(rule: ReconciliationRule, dataStore: Map<string, any>): RuleEvaluation | null {
    // In a fully integrated system, we'd pull exact metrics using a query language.
    // Here we simulate the evaluation logic dynamically.
    const sourceData = dataStore.get(rule.sourceConnector);
    const targetData = dataStore.get(rule.targetConnector);

    if (!sourceData || !targetData) {
      return null; // Cannot evaluate if data is missing
    }

    // HONESTY (Worker 8): evaluasi dulu disimulasi — expected hardcode
    // 10000 dan deviasi acak (Math.random) sehingga "temuan" rekonsiliasi
    // adalah karangan. Tanpa metrik nyata dari kedua konektor, evaluasi
    // tidak bisa dilakukan: kembalikan null (pemanggil sudah menanganinya
    // sebagai "tidak ada temuan").
    return null;
  }
  
  private static inferRootCauses(rule: ReconciliationRule, deltaPercent: number): string[] {
    if (rule.category === "Sales") return ["Attribution drop-off", "Ad blocker interference", "Refunds processing delay"];
    if (rule.category === "Marketing") return ["Cross-domain tracking failure", "Bot traffic filtered", "Cookie consent rejection"];
    if (rule.category === "Infrastructure") return ["Edge caching efficiency", "DDoS mitigation active", "Connection pooling errors"];
    return ["Data synchronization lag", "Schema version drift"];
  }
}
