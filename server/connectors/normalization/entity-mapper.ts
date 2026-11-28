/**
 * @file entity-mapper.ts
 * @description Translates connector-specific parameters into standardized, clean Enterprise Entity models.
 */

export enum EntityType {
  MARKETING_ANALYTICS = "MARKETING_ANALYTICS",
  VIDEO_PERFORMANCE = "VIDEO_PERFORMANCE",
  FINANCIAL_METRICS = "FINANCIAL_METRICS",
  DEVELOPMENT_OPS = "DEVELOPMENT_OPS",
  INFRASTRUCTURE_OPS = "INFRASTRUCTURE_OPS",
  GOOGLE_WORKSPACE = "GOOGLE_WORKSPACE",
  GOOGLE_ANALYTICS_4 = "GOOGLE_ANALYTICS_4",
  GOOGLE_SEARCH_CONSOLE = "GOOGLE_SEARCH_CONSOLE",
  GITHUB_ENTERPRISE = "GITHUB_ENTERPRISE",
  CLOUDFLARE_ENTERPRISE = "CLOUDFLARE_ENTERPRISE",
  STRIPE_ENTERPRISE = "STRIPE_ENTERPRISE",
  SUPABASE_ENTERPRISE = "SUPABASE_ENTERPRISE",
}

export interface MarketingAnalyticsEntity {
  sessions: number;
  bounceRate: number;
  pageViews: number;
  newUsers: number;
  conversionRate: number;
  timestamp: string;
}

export interface VideoPerformanceEntity {
  views: number;
  watchTimeHours: number;
  subscribersGained: number;
  estimatedRevenueUsd: number;
  timestamp: string;
}

export interface FinancialMetricsEntity {
  monthlyRecurringRevenueUsd: number;
  grossVolumeUsd: number;
  churnRatePercent: number;
  activeSubscriptionsCount: number;
  timestamp: string;
}

export interface DevelopmentOpsEntity {
  commitsCount: number;
  openIssuesCount: number;
  closedIssuesCount: number;
  activePullRequestsCount: number;
  buildSuccessRatePercent: number;
  timestamp: string;
}

export interface InfrastructureOpsEntity {
  totalRequests: number;
  cachedRequestsPercent: number;
  threatsBlockedCount: number;
  bandwidthBytesServed: number;
  averageResponseTimeMs: number;
  timestamp: string;
}

export interface GoogleWorkspaceEntityPayload {
  profile?: any;
  drive?: any;
  calendar?: any;
  gmail?: any;
  sheets?: any;
}

export type NormalizedEntityData =
  | { type: EntityType.MARKETING_ANALYTICS; payload: MarketingAnalyticsEntity }
  | { type: EntityType.VIDEO_PERFORMANCE; payload: VideoPerformanceEntity }
  | { type: EntityType.FINANCIAL_METRICS; payload: FinancialMetricsEntity }
  | { type: EntityType.DEVELOPMENT_OPS; payload: DevelopmentOpsEntity }
  | { type: EntityType.INFRASTRUCTURE_OPS; payload: InfrastructureOpsEntity }
  | { type: EntityType.GOOGLE_WORKSPACE; payload: GoogleWorkspaceEntityPayload };

export interface StandardNormalizedEntity {
  entityId: string;
  type: EntityType;
  timestamp: string;
  payload: any;
  qualityScore: number; // Combined confidence + freshness
}

export class EntityMapper {
  /**
   * Translates incoming Google Analytics payloads.
   */
  public static mapGoogleAnalytics(raw: any, qualityScore = 1.0): StandardNormalizedEntity {
    return {
      entityId: `ent_ga_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      type: EntityType.MARKETING_ANALYTICS,
      timestamp: raw.date || raw.timestamp || new Date().toISOString(),
      qualityScore,
      payload: {
        sessions: Number(raw.sessions || raw.visits || 0),
        bounceRate: Number(raw.bounce_rate || raw.bounceRate || 0),
        pageViews: Number(raw.page_views || raw.pageViews || 0),
        newUsers: Number(raw.new_users || raw.newUsers || 0),
        conversionRate: Number(raw.conversion_rate || raw.conversionRate || 0),
        timestamp: raw.date || raw.timestamp || new Date().toISOString(),
      } as MarketingAnalyticsEntity,
    };
  }

  /**
   * Translates incoming YouTube payloads.
   */
  public static mapYouTube(raw: any, qualityScore = 1.0): StandardNormalizedEntity {
    return {
      entityId: `ent_yt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      type: EntityType.VIDEO_PERFORMANCE,
      timestamp: raw.timestamp || new Date().toISOString(),
      qualityScore,
      payload: {
        views: Number(raw.viewCount || raw.views || 0),
        watchTimeHours: Number(raw.watchTime || raw.watchTimeHours || 0),
        subscribersGained: Number(raw.subscribersGained || raw.subscribers || 0),
        estimatedRevenueUsd: Number(raw.estimatedRevenue || raw.revenue || 0),
        timestamp: raw.timestamp || new Date().toISOString(),
      } as VideoPerformanceEntity,
    };
  }

  /**
   * Translates incoming Stripe billing parameters.
   */
  public static mapStripe(raw: any, qualityScore = 1.0): StandardNormalizedEntity {
    return {
      entityId: `ent_stripe_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      type: EntityType.FINANCIAL_METRICS,
      timestamp: raw.timestamp || new Date().toISOString(),
      qualityScore,
      payload: {
        monthlyRecurringRevenueUsd: Number(raw.mrr || raw.monthlyRecurringRevenue || 0),
        grossVolumeUsd: Number(raw.grossVolume || raw.chargesAmount || 0),
        churnRatePercent: Number(raw.churnRate || 0),
        activeSubscriptionsCount: Number(raw.activeSubscriptions || raw.subscriptions || 0),
        timestamp: raw.timestamp || new Date().toISOString(),
      } as FinancialMetricsEntity,
    };
  }

  /**
   * Translates incoming GitHub repositories or workflows parameters.
   */
  public static mapGitHub(raw: any, qualityScore = 1.0): StandardNormalizedEntity {
    return {
      entityId: `ent_gh_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      type: EntityType.DEVELOPMENT_OPS,
      timestamp: raw.timestamp || new Date().toISOString(),
      qualityScore,
      payload: {
        commitsCount: Number(raw.commits || raw.commitsCount || 0),
        openIssuesCount: Number(raw.openIssues || raw.openIssuesCount || 0),
        closedIssuesCount: Number(raw.closedIssues || raw.closedIssuesCount || 0),
        activePullRequestsCount: Number(raw.prs || raw.activePullRequests || 0),
        buildSuccessRatePercent: Number(raw.buildSuccessRate || raw.successRate || 100.0),
        timestamp: raw.timestamp || new Date().toISOString(),
      } as DevelopmentOpsEntity,
    };
  }

  /**
   * Translates incoming Google Workspace payloads.
   */
  public static mapGoogleWorkspace(raw: any, qualityScore = 1.0): StandardNormalizedEntity {
    return {
      entityId: `ent_google_workspace_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      type: EntityType.GOOGLE_WORKSPACE,
      timestamp: raw.timestamp || new Date().toISOString(),
      qualityScore,
      payload: {
        profile: raw.profile,
        drive: raw.drive,
        calendar: raw.calendar,
        gmail: raw.gmail,
        sheets: raw.sheets,
      } as GoogleWorkspaceEntityPayload,
    };
  }

  /**
   * Translates incoming Cloudflare operational parameters.
   */
  public static mapCloudflare(raw: any, qualityScore = 1.0): StandardNormalizedEntity {
    return {
      entityId: `ent_cf_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      type: EntityType.INFRASTRUCTURE_OPS,
      timestamp: raw.timestamp || new Date().toISOString(),
      qualityScore,
      payload: {
        totalRequests: Number(raw.total_requests || raw.totalRequests || 0),
        cachedRequestsPercent: Number(raw.cache_ratio || raw.cachedRequestsPercent || 0),
        threatsBlockedCount: Number(raw.threats_blocked || raw.threatsBlockedCount || 0),
        bandwidthBytesServed: Number(raw.bytes || raw.bandwidthBytesServed || 0),
        averageResponseTimeMs: Number(raw.avg_latency || raw.averageResponseTimeMs || 0),
        timestamp: raw.timestamp || new Date().toISOString(),
      } as InfrastructureOpsEntity,
    };
  }

  /**
   * Central entry point mapping arbitrary payloads using type identifiers.
   */
  public static map(type: EntityType, raw: any, qualityScore = 1.0): StandardNormalizedEntity {
    switch (type) {
      case EntityType.MARKETING_ANALYTICS:
        return this.mapGoogleAnalytics(raw, qualityScore);
      case EntityType.VIDEO_PERFORMANCE:
        return this.mapYouTube(raw, qualityScore);
      case EntityType.FINANCIAL_METRICS:
        return this.mapStripe(raw, qualityScore);
      case EntityType.DEVELOPMENT_OPS:
        return this.mapGitHub(raw, qualityScore);
      case EntityType.INFRASTRUCTURE_OPS:
        return this.mapCloudflare(raw, qualityScore);
      case EntityType.GOOGLE_WORKSPACE:
        return this.mapGoogleWorkspace(raw, qualityScore);
      case EntityType.GOOGLE_ANALYTICS_4:
        return {
          entityId: `ent_ga4_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          type: EntityType.GOOGLE_ANALYTICS_4,
          timestamp: raw.timestamp || new Date().toISOString(),
          qualityScore,
          payload: { ...raw },
        };
      case EntityType.GOOGLE_SEARCH_CONSOLE:
        return {
          entityId: `ent_gsc_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          type: EntityType.GOOGLE_SEARCH_CONSOLE,
          timestamp: raw.timestamp || new Date().toISOString(),
          qualityScore,
          payload: { ...raw },
        };
      case EntityType.GITHUB_ENTERPRISE:
        return {
          entityId: `ent_gh_ent_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          type: EntityType.GITHUB_ENTERPRISE,
          timestamp: raw.timestamp || new Date().toISOString(),
          qualityScore,
          payload: { ...raw },
        };
      case EntityType.CLOUDFLARE_ENTERPRISE:
        return {
          entityId: `ent_cf_ent_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          type: EntityType.CLOUDFLARE_ENTERPRISE,
          timestamp: raw.timestamp || new Date().toISOString(),
          qualityScore,
          payload: { ...raw },
        };
      case EntityType.STRIPE_ENTERPRISE:
        return {
          entityId: `ent_stripe_ent_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          type: EntityType.STRIPE_ENTERPRISE,
          timestamp: raw.timestamp || new Date().toISOString(),
          qualityScore,
          payload: { ...raw },
        };
      case EntityType.SUPABASE_ENTERPRISE:
        return {
          entityId: `ent_sb_ent_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          type: EntityType.SUPABASE_ENTERPRISE,
          timestamp: raw.timestamp || new Date().toISOString(),
          qualityScore,
          payload: { ...raw },
        };
      default:
        throw new Error(`Mapping rules undefined for entity type: ${type}`);
    }
  }
}
