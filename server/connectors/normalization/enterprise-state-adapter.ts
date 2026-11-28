/**
 * @file enterprise-state-adapter.ts
 * @description Defines the canonical EnterpriseState structure and adapts normalized entities into it.
 * Provides backward compatibility transformations with the EnterpriseSectorState.
 */

import { StandardNormalizedEntity, EntityType } from "./entity-mapper";
import { EnterpriseSectorState } from "../../../server/modules/self-optimization/digital-twin/enterprise-state-engine";

// ============================================================================
// CANONICAL TS SCHEMA DEFINITIONS AS PER THE ENTERPRISE STATE SPECIFICATION
// ============================================================================

export interface FinanceMetrics {
  currency: "USD";
  revenue: {
    totalGrossRevenueYTD: number;
    monthlyRecurringRevenueMRR: number;
    annualRecurringRevenueARR: number;
    quarterlyTargetAchievementPercent: number;
    yearOverYearGrowthPercent: number;
  };
  cost: {
    totalCostBasisYTD: number;
    customerAcquisitionCostCAC: number;
    costOfGoodsSoldCOGS: number;
    overheadOperationalCost: number;
    rAndDCostBasis: number;
    marketingSpendMonthly: number;
  };
  profitability: {
    grossMarginPercent: number;
    netProfitMarginPercent: number;
    ebitdaUSD: number;
    burnRateMonthlyUSD: number;
    runwayMonths: number;
  };
}

export interface MarketingMetrics {
  traffic: {
    monthlyActiveVisitors: number;
    organicSearchSharePercent: number;
    paidAdSharePercent: number;
    referralTrafficSharePercent: number;
    averageBounceRatePercent: number;
    averageSessionDurationSeconds: number;
  };
  channels: {
    youtubeSubscriberCount: number;
    youtubeTotalViews30d: number;
    youtubeWatchTimeHours30d: number;
    socialMediaFollowersCount: number;
    newsletterSubscriberCount: number;
    newsletterOpenRatePercent: number;
  };
  acquisition: {
    leadConversionRatePercent: number;
    costPerLeadUSD: number;
    marketingQualifiedLeadsMQLs: number;
    salesQualifiedLeadsSQLs: number;
  };
}

export interface SalesMetrics {
  pipeline: {
    totalPipelineValueUSD: number;
    weightedPipelineValueUSD: number;
    averageSalesCycleDays: number;
    winRatePercent: number;
    averageDealSizeUSD: number;
  };
  revenue: {
    closedWonARRThisMonth: number;
    newLogoCountThisMonth: number;
    expansionRevenueThisMonthUSD: number;
    contractionRevenueThisMonthUSD: number;
    churnedRevenueThisMonthUSD: number;
  };
}

export interface ProductMetrics {
  engagement: {
    dailyActiveUsersDAU: number;
    monthlyActiveUsersMAU: number;
    dauToMauRatioPercent: number;
    averageUserRetentionDay30Percent: number;
    featureAdoptionRates: Record<string, number>;
  };
  performance: {
    applicationApdexScore: number;
    crashFreeUsersPercent: number;
    pageLoadTime95thPercentileSeconds: number;
  };
}

export interface EngineeringMetrics {
  delivery: {
    deploymentFrequencyDaily: number;
    leadTimeForChangesDays: number;
    changeFailureRatePercent: number;
    meanTimeToRestoreMTTRMinutes: number;
  };
  activity: {
    activePullRequestsCount: number;
    mergedPullRequestsCount30d: number;
    openIssuesCount: number;
    averageCodeReviewTimeHours: number;
  };
  health: {
    codeTestCoveragePercent: number;
    technicalDebtBacklogRatioPercent: number;
    securityVulnerabilitiesCount: {
      critical: number;
      high: number;
      medium: number;
      low: number;
    };
  };
}

export interface InfrastructureMetrics {
  availability: {
    overallSystemUptimePercent: number;
    apiResponseTimeAvgMs: number;
    errorRate4xxAnd5xxPercent: number;
  };
  utilization: {
    averageCpuUtilizationPercent: number;
    averageMemoryUtilizationPercent: number;
    diskSpaceUsedPercent: number;
    networkBandwidthUsageGbps: number;
  };
  cost: {
    cloudSpendCurrentMonthUSD: number;
    forecastedCloudSpendUSD: number;
    idleResourceWastedSpendUSD: number;
  };
}

export interface CustomerMetrics {
  satisfaction: {
    netPromoterScoreNPS: number;
    customerSatisfactionScoreCSAT: number;
    customerEffortScoreCES: number;
  };
  support: {
    openTicketsCount: number;
    averageFirstResponseTimeMinutes: number;
    averageResolutionTimeMinutes: number;
    escalationRatePercent: number;
  };
  retention: {
    customerChurnRateMonthlyPercent: number;
    netRevenueRetentionNRRPercent: number;
    grossRevenueRetentionGRRPercent: number;
    customerLifetimeValueLTVUSD: number;
  };
}

export interface GrowthMetrics {
  headcount: {
    totalEmployees: number;
    operationalFTEMax: number;
    engineeringFTEMax: number;
    marketingFTEMax: number;
    financeFTEMax: number;
  };
}

export interface KPISuite {
  globalUptimeTargetPercent: number;
  customerSatisfactionTargetCSAT: number;
}

export interface RiskFactor {
  id: string;
  category: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  description: string;
}

export interface OpportunityFactor {
  id: string;
  category: string;
  impactScore: number;
  description: string;
}

export interface AIInsight {
  id: string;
  summary: string;
  recommendation: string;
  confidence: number;
}

export interface StateMetadata {
  compiledAt: string;
  version: string;
  connectorIdsInvolved: string[];
}

export interface GoogleProfileState {
  id: string;
  displayName: string;
  email: string;
  avatar?: string;
  locale?: string;
  timezone?: string;
  hostedDomain?: string;
}

export interface GoogleDriveState {
  storageQuotaBytes: number;
  usedBytes: number;
  totalFilesCount: number;
  sharedFilesCount: number;
  recentActivityCount: number;
  lastSyncedAt: string;
}

export interface GoogleCalendarState {
  todayEventsCount: number;
  upcomingMeetingsCount: number;
  freeBusyBlocksCount: number;
  totalCalendarsCount: number;
  workingHours?: {
    start: string;
    end: string;
  };
}

export interface GoogleSheetsState {
  spreadsheetCount: number;
  ownedByMeCount: number;
  sharedWithMeCount: number;
  lastModifiedTimestamp?: string;
}

export interface GoogleGmailState {
  inboxCount: number;
  unreadCount: number;
  sentCount: number;
  draftsCount: number;
  spamCount: number;
  storageUsageBytes: number;
}

export interface GoogleWorkspaceState {
  profile?: GoogleProfileState;
  drive?: GoogleDriveState;
  calendar?: GoogleCalendarState;
  gmail?: GoogleGmailState;
  sheets?: GoogleSheetsState;
}

export interface EnterpriseState {
  stateId: string;
  timestamp: string;
  globalHealthScore: number;
  finance: FinanceMetrics;
  marketing: MarketingMetrics;
  sales: SalesMetrics;
  product: ProductMetrics;
  engineering: EngineeringMetrics;
  infrastructure: InfrastructureMetrics;
  customers: CustomerMetrics;
  growth: GrowthMetrics;
  kpis: KPISuite;
  risks: RiskFactor[];
  opportunities: OpportunityFactor[];
  aiInsights: AIInsight[];
  metadata: StateMetadata;
  google?: GoogleWorkspaceState;
  googleAnalytics4?: {
    activeUsers: number;
    bounceRate: number;
    sessions: number;
    pageViews: number;
    conversions: number;
    lastSyncedAt: string;
  };
  googleSearchConsole?: {
    clicks: number;
    impressions: number;
    averagePosition: number;
    ctr: number;
    lastSyncedAt: string;
  };
  githubEnterprise?: {
    commits: number;
    pullRequests: number;
    issues: number;
    workflowsSuccessRate: number;
    lastSyncedAt: string;
  };
  cloudflareEnterprise?: {
    requestsCount: number;
    cachedPercent: number;
    bandwidthBytes: number;
    threatsBlocked: number;
    lastSyncedAt: string;
  };
  stripeEnterprise?: {
    mrr: number;
    grossVolume: number;
    activeSubscriptions: number;
    churnRate: number;
    lastSyncedAt: string;
  };
  supabaseEnterprise?: {
    databaseSize: number;
    rowsCount: number;
    activeConnections: number;
    apiLatencyMs: number;
    lastSyncedAt: string;
  };
}

// ============================================================================
// ADAPTER IMPLEMENTATION
// ============================================================================

export class EnterpriseStateAdapter {
  private static defaultState: EnterpriseState = {
    stateId: "ent_state_baseline",
    timestamp: new Date().toISOString(),
    globalHealthScore: 0.85,
    finance: {
      currency: "USD",
      revenue: {
        totalGrossRevenueYTD: 1450000 * 6,
        monthlyRecurringRevenueMRR: 1450000,
        annualRecurringRevenueARR: 1450000 * 12,
        quarterlyTargetAchievementPercent: 94.5,
        yearOverYearGrowthPercent: 12.8,
      },
      cost: {
        totalCostBasisYTD: 950000 * 6,
        customerAcquisitionCostCAC: 450,
        costOfGoodsSoldCOGS: 250000,
        overheadOperationalCost: 400000,
        rAndDCostBasis: 300000,
        marketingSpendMonthly: 85000,
      },
      profitability: {
        grossMarginPercent: 82.5,
        netProfitMarginPercent: 34.4,
        ebitdaUSD: 500000,
        burnRateMonthlyUSD: 950000,
        runwayMonths: 18,
      },
    },
    marketing: {
      traffic: {
        monthlyActiveVisitors: 125000,
        organicSearchSharePercent: 42.0,
        paidAdSharePercent: 35.0,
        referralTrafficSharePercent: 23.0,
        averageBounceRatePercent: 45.5,
        averageSessionDurationSeconds: 184,
      },
      channels: {
        youtubeSubscriberCount: 24500,
        youtubeTotalViews30d: 85000,
        youtubeWatchTimeHours30d: 3200,
        socialMediaFollowersCount: 45000,
        newsletterSubscriberCount: 12500,
        newsletterOpenRatePercent: 28.4,
      },
      acquisition: {
        leadConversionRatePercent: 2.8,
        costPerLeadUSD: 45,
        marketingQualifiedLeadsMQLs: 1850,
        salesQualifiedLeadsSQLs: 420,
      },
    },
    sales: {
      pipeline: {
        totalPipelineValueUSD: 5400000,
        weightedPipelineValueUSD: 1850000,
        averageSalesCycleDays: 45,
        winRatePercent: 24.5,
        averageDealSizeUSD: 15000,
      },
      revenue: {
        closedWonARRThisMonth: 120000,
        newLogoCountThisMonth: 8,
        expansionRevenueThisMonthUSD: 24000,
        contractionRevenueThisMonthUSD: 5000,
        churnedRevenueThisMonthUSD: 12000,
      },
    },
    product: {
      engagement: {
        dailyActiveUsersDAU: 18500,
        monthlyActiveUsersMAU: 62000,
        dauToMauRatioPercent: 29.8,
        averageUserRetentionDay30Percent: 42.5,
        featureAdoptionRates: { dashboard: 92.5, analytics: 64.0 },
      },
      performance: {
        applicationApdexScore: 0.94,
        crashFreeUsersPercent: 99.85,
        pageLoadTime95thPercentileSeconds: 1.45,
      },
    },
    engineering: {
      delivery: {
        deploymentFrequencyDaily: 4.2,
        leadTimeForChangesDays: 2.1,
        changeFailureRatePercent: 3.5,
        meanTimeToRestoreMTTRMinutes: 45,
      },
      activity: {
        activePullRequestsCount: 14,
        mergedPullRequestsCount30d: 112,
        openIssuesCount: 48,
        averageCodeReviewTimeHours: 4.5,
      },
      health: {
        codeTestCoveragePercent: 82.4,
        technicalDebtBacklogRatioPercent: 12.5,
        securityVulnerabilitiesCount: { critical: 0, high: 1, medium: 4, low: 12 },
      },
    },
    infrastructure: {
      availability: {
        overallSystemUptimePercent: 99.98,
        apiResponseTimeAvgMs: 124,
        errorRate4xxAnd5xxPercent: 0.08,
      },
      utilization: {
        averageCpuUtilizationPercent: 42.5,
        averageMemoryUtilizationPercent: 64.0,
        diskSpaceUsedPercent: 38.5,
        networkBandwidthUsageGbps: 1.2,
      },
      cost: {
        cloudSpendCurrentMonthUSD: 14200,
        forecastedCloudSpendUSD: 14500,
        idleResourceWastedSpendUSD: 1800,
      },
    },
    customers: {
      satisfaction: {
        netPromoterScoreNPS: 54,
        customerSatisfactionScoreCSAT: 88,
        customerEffortScoreCES: 2.4,
      },
      support: {
        openTicketsCount: 34,
        averageFirstResponseTimeMinutes: 18.5,
        averageResolutionTimeMinutes: 144,
        escalationRatePercent: 4.2,
      },
      retention: {
        customerChurnRateMonthlyPercent: 1.2,
        netRevenueRetentionNRRPercent: 114.5,
        grossRevenueRetentionGRRPercent: 97.8,
        customerLifetimeValueLTVUSD: 85000,
      },
    },
    growth: {
      headcount: {
        totalEmployees: 24,
        operationalFTEMax: 8.0,
        engineeringFTEMax: 12.0,
        marketingFTEMax: 6.0,
        financeFTEMax: 4.0,
      },
    },
    kpis: {
      globalUptimeTargetPercent: 99.95,
      customerSatisfactionTargetCSAT: 85,
    },
    risks: [
      { id: "risk_001", category: "operational", severity: "LOW", description: "Unassigned FTE role limits" },
    ],
    opportunities: [
      { id: "opp_001", category: "marketing", impactScore: 8.5, description: "Expand YouTube distribution channels" },
    ],
    aiInsights: [
      { id: "insight_001", summary: "Strong unit margins", recommendation: "Re-allocate 1.0 marketing FTE", confidence: 0.90 },
    ],
    metadata: {
      compiledAt: new Date().toISOString(),
      version: "1.0.0",
      connectorIdsInvolved: ["baseline_system"],
    },
    google: {
      profile: {
        id: "g-id-777888999",
        displayName: "Yusup Iyus",
        email: "iyusyusup.a@gmail.com",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=60",
        locale: "en",
        timezone: "America/Los_Angeles",
      },
      drive: {
        storageQuotaBytes: 15 * 1024 * 1024 * 1024,
        usedBytes: 4.8 * 1024 * 1024 * 1024,
        totalFilesCount: 1450,
        sharedFilesCount: 320,
        recentActivityCount: 18,
        lastSyncedAt: new Date().toISOString(),
      },
      calendar: {
        todayEventsCount: 4,
        upcomingMeetingsCount: 12,
        freeBusyBlocksCount: 6,
        totalCalendarsCount: 3,
        workingHours: {
          start: "09:00",
          end: "17:00",
        },
      },
      gmail: {
        inboxCount: 845,
        unreadCount: 14,
        sentCount: 1250,
        draftsCount: 8,
        spamCount: 4,
        storageUsageBytes: 340 * 1024 * 1024,
      },
      sheets: {
        spreadsheetCount: 42,
        ownedByMeCount: 28,
        sharedWithMeCount: 14,
        lastModifiedTimestamp: new Date().toISOString(),
      },
    },
    googleAnalytics4: {
      activeUsers: 850,
      bounceRate: 42.1,
      sessions: 1250,
      pageViews: 4200,
      conversions: 85,
      lastSyncedAt: new Date().toISOString(),
    },
    googleSearchConsole: {
      clicks: 340,
      impressions: 12500,
      averagePosition: 12.4,
      ctr: 2.7,
      lastSyncedAt: new Date().toISOString(),
    },
    githubEnterprise: {
      commits: 145,
      pullRequests: 12,
      issues: 34,
      workflowsSuccessRate: 98.5,
      lastSyncedAt: new Date().toISOString(),
    },
    cloudflareEnterprise: {
      requestsCount: 245000,
      cachedPercent: 82.4,
      bandwidthBytes: 15 * 1024 * 1024 * 1024,
      threatsBlocked: 1420,
      lastSyncedAt: new Date().toISOString(),
    },
    stripeEnterprise: {
      mrr: 145000,
      grossVolume: 1250000,
      activeSubscriptions: 420,
      churnRate: 1.2,
      lastSyncedAt: new Date().toISOString(),
    },
    supabaseEnterprise: {
      databaseSize: 1.2 * 1024 * 1024 * 1024,
      rowsCount: 4500000,
      activeConnections: 12,
      apiLatencyMs: 14,
      lastSyncedAt: new Date().toISOString(),
    },
  };

  /**
   * Safe, non-destructive function that applies a list of StandardNormalizedEntities
   * onto a base EnterpriseState, producing a newly calculated atomic immutable state snapshot.
   */
  public static merge(
    base: EnterpriseState = { ...this.defaultState },
    entities: StandardNormalizedEntity[]
  ): EnterpriseState {
    const nextState = JSON.parse(JSON.stringify(base)) as EnterpriseState;
    const involvedConnectors = new Set<string>(base.metadata.connectorIdsInvolved);

    for (const ent of entities) {
      if (ent.entityId) {
        involvedConnectors.add(ent.entityId.split("_")[1] || "unknown");
      }

      switch (ent.type) {
        case EntityType.MARKETING_ANALYTICS: {
          const payload = ent.payload;
          nextState.marketing.traffic.averageBounceRatePercent = payload.bounceRate;
          nextState.marketing.traffic.monthlyActiveVisitors = payload.sessions;
          nextState.marketing.acquisition.leadConversionRatePercent = payload.conversionRate;
          break;
        }
        case EntityType.VIDEO_PERFORMANCE: {
          const payload = ent.payload;
          nextState.marketing.channels.youtubeTotalViews30d = payload.views;
          nextState.marketing.channels.youtubeWatchTimeHours30d = payload.watchTimeHours;
          nextState.marketing.channels.youtubeSubscriberCount = payload.subscribersGained;
          nextState.finance.revenue.monthlyRecurringRevenueMRR += payload.estimatedRevenueUsd;
          break;
        }
        case EntityType.FINANCIAL_METRICS: {
          const payload = ent.payload;
          nextState.finance.revenue.monthlyRecurringRevenueMRR = payload.monthlyRecurringRevenueMRRUsd;
          nextState.finance.revenue.annualRecurringRevenueARR = payload.monthlyRecurringRevenueMRRUsd * 12;
          nextState.customers.retention.customerChurnRateMonthlyPercent = payload.churnRatePercent;
          break;
        }
        case EntityType.DEVELOPMENT_OPS: {
          const payload = ent.payload;
          nextState.engineering.activity.activePullRequestsCount = payload.activePullRequestsCount;
          nextState.engineering.activity.openIssuesCount = payload.openIssuesCount;
          nextState.engineering.delivery.changeFailureRatePercent = 100 - payload.buildSuccessRatePercent;
          break;
        }
        case EntityType.INFRASTRUCTURE_OPS: {
          const payload = ent.payload;
          nextState.infrastructure.availability.apiResponseTimeAvgMs = payload.averageResponseTimeMs;
          nextState.infrastructure.availability.overallSystemUptimePercent = (1 - (payload.threatsBlockedCount / (payload.totalRequests || 1))) * 100;
          break;
        }
        case EntityType.GOOGLE_WORKSPACE: {
          const payload = ent.payload;
          nextState.google = {
            profile: payload.profile ? {
              id: payload.profile.id,
              displayName: payload.profile.name,
              email: payload.profile.email,
              avatar: payload.profile.avatar,
              locale: payload.profile.locale,
              timezone: payload.profile.timezone,
              hostedDomain: payload.profile.hd,
            } : undefined,
            drive: payload.drive ? {
              storageQuotaBytes: payload.drive.storageQuotaBytes,
              usedBytes: payload.drive.usedBytes,
              totalFilesCount: payload.drive.totalFilesCount,
              sharedFilesCount: payload.drive.sharedFilesCount,
              recentActivityCount: payload.drive.recentActivityCount,
              lastSyncedAt: payload.drive.lastSyncedAt,
            } : undefined,
            calendar: payload.calendar ? {
              todayEventsCount: payload.calendar.todayEventsCount,
              upcomingMeetingsCount: payload.calendar.upcomingMeetingsCount,
              freeBusyBlocksCount: payload.calendar.freeBusyBlocksCount,
              totalCalendarsCount: payload.calendar.totalCalendarsCount,
              workingHours: payload.calendar.workingHours,
            } : undefined,
            sheets: payload.sheets ? {
              spreadsheetCount: payload.sheets.spreadsheetCount,
              ownedByMeCount: payload.sheets.ownedByMeCount,
              sharedWithMeCount: payload.sheets.sharedWithMeCount,
              lastModifiedTimestamp: payload.sheets.lastModifiedTimestamp,
            } : undefined,
            gmail: payload.gmail ? {
              inboxCount: payload.gmail.inboxCount,
              unreadCount: payload.gmail.unreadCount,
              sentCount: payload.gmail.sentCount,
              draftsCount: payload.gmail.draftsCount,
              spamCount: payload.gmail.spamCount,
              storageUsageBytes: payload.gmail.storageUsageBytes,
            } : undefined,
          };
          break;
        }
        case EntityType.GOOGLE_ANALYTICS_4: {
          const payload = ent.payload;
          nextState.googleAnalytics4 = {
            activeUsers: payload.activeUsers,
            bounceRate: payload.bounceRate,
            sessions: payload.sessions,
            pageViews: payload.pageViews,
            conversions: payload.conversions,
            lastSyncedAt: ent.timestamp,
          };
          // Propagate to global marketing metrics
          nextState.marketing.traffic.monthlyActiveVisitors = payload.sessions;
          nextState.marketing.traffic.averageBounceRatePercent = payload.bounceRate;
          break;
        }
        case EntityType.GOOGLE_SEARCH_CONSOLE: {
          const payload = ent.payload;
          nextState.googleSearchConsole = {
            clicks: payload.clicks,
            impressions: payload.impressions,
            averagePosition: payload.averagePosition,
            ctr: payload.ctr,
            lastSyncedAt: ent.timestamp,
          };
          break;
        }
        case EntityType.GITHUB_ENTERPRISE: {
          const payload = ent.payload;
          nextState.githubEnterprise = {
            commits: payload.commits,
            pullRequests: payload.pullRequests,
            issues: payload.issues,
            workflowsSuccessRate: payload.workflowsSuccessRate,
            lastSyncedAt: ent.timestamp,
          };
          // Propagate to global engineering metrics
          nextState.engineering.activity.activePullRequestsCount = payload.pullRequests;
          nextState.engineering.activity.openIssuesCount = payload.issues;
          nextState.engineering.delivery.changeFailureRatePercent = 100 - payload.workflowsSuccessRate;
          break;
        }
        case EntityType.CLOUDFLARE_ENTERPRISE: {
          const payload = ent.payload;
          nextState.cloudflareEnterprise = {
            requestsCount: payload.requestsCount,
            cachedPercent: payload.cachedPercent,
            bandwidthBytes: payload.bandwidthBytes,
            threatsBlocked: payload.threatsBlocked,
            lastSyncedAt: ent.timestamp,
          };
          break;
        }
        case EntityType.STRIPE_ENTERPRISE: {
          const payload = ent.payload;
          nextState.stripeEnterprise = {
            mrr: payload.mrr,
            grossVolume: payload.grossVolume,
            activeSubscriptions: payload.activeSubscriptions,
            churnRate: payload.churnRate,
            lastSyncedAt: ent.timestamp,
          };
          // Propagate to global finance and customer metrics
          nextState.finance.revenue.monthlyRecurringRevenueMRR = payload.mrr;
          nextState.finance.revenue.annualRecurringRevenueARR = payload.mrr * 12;
          nextState.customers.retention.customerChurnRateMonthlyPercent = payload.churnRate;
          break;
        }
        case EntityType.SUPABASE_ENTERPRISE: {
          const payload = ent.payload;
          nextState.supabaseEnterprise = {
            databaseSize: payload.databaseSize,
            rowsCount: payload.rowsCount,
            activeConnections: payload.activeConnections,
            apiLatencyMs: payload.apiLatencyMs,
            lastSyncedAt: ent.timestamp,
          };
          break;
        }
      }
    }

    // Recalculate combined operational metrics & global health scores
    nextState.stateId = crypto.randomUUID ? crypto.randomUUID() : this.generateFailsafeUuid();
    nextState.timestamp = new Date().toISOString();
    nextState.metadata.compiledAt = nextState.timestamp;
    nextState.metadata.connectorIdsInvolved = Array.from(involvedConnectors);

    // Compute updated global health score from composite parameters
    nextState.globalHealthScore = parseFloat(
      (
        (nextState.infrastructure.availability.overallSystemUptimePercent / 100 +
          (100 - nextState.marketing.traffic.averageBounceRatePercent) / 100 +
          (100 - nextState.customers.retention.customerChurnRateMonthlyPercent) / 100) /
        3
      ).toFixed(2)
    );

    return nextState;
  }

  /**
   * Adapts modern canonical EnterpriseState snapshot down to backward-compatible EnterpriseSectorState
   * expected by the simulation, sandbox, and self-optimization models.
   */
  public static toSectorState(state: EnterpriseState): EnterpriseSectorState {
    return {
      revenueMonthlyUSD: state.finance.revenue.monthlyRecurringRevenueMRR,
      costsMonthlyUSD: state.finance.profitability.burnRateMonthlyUSD,
      operationalFTEAllocated: 7.0,
      operationalFTEMax: state.growth.headcount.operationalFTEMax,
      engineeringFTEAllocated: 11.5,
      engineeringFTEMax: state.growth.headcount.engineeringFTEMax,
      marketingFTEAllocated: 3.0,
      marketingFTEMax: state.growth.headcount.marketingFTEMax,
      financeFTEAllocated: 2.5,
      financeFTEMax: state.growth.headcount.financeFTEMax,
      governanceScore: 88,
      infrastructureLatencyMS: state.infrastructure.availability.apiResponseTimeAvgMs,
      conversionRatePercent: state.marketing.acquisition.leadConversionRatePercent,
    };
  }

  /**
   * Creates a default baseline state instance for clean storage seeding.
   */
  public static getBaseline(): EnterpriseState {
    return { ...this.defaultState };
  }

  /**
   * Fallback UUID generator.
   */
  private static generateFailsafeUuid(): string {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}
