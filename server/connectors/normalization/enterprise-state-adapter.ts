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
  /**
   * K4 — Baseline KOSONG ("belum ada data"), BUKAN perusahaan fiktif.
   * DULU: state ini berisi metrik perusahaan karangan (MRR 1.450.000,
   * 24 karyawan, 24.500 subscriber YouTube, profil Google palsu
   * "Yusup Iyus", angka GA4/GSC/GitHub/Cloudflare/Stripe/Supabase)
   * yang tampil sebagai data nyata di semua konsumen state
   * (EnterpriseStateStore, merge(), dashboard, briefing).
   * SEKARANG: semua besaran terukur = 0, semua daftar = [], semua
   * sub-state konektor opsional = tidak ada (undefined). Angka 0 di
   * sini artinya "belum ada data dari konektor", bukan hasil ukur.
   * Tipe EnterpriseState memakai `number` non-nullable, jadi null
   * tidak dimungkinkan tanpa refactor puluhan file — itu dicatat
   * sebagai SISA, bukan dipaksakan di sini. Nilai hanya berubah
   * menjadi nyata lewat merge() saat konektor mengirim entity asli.
   */
  private static defaultState: EnterpriseState = {
    stateId: "ent_state_baseline",
    timestamp: new Date().toISOString(),
    globalHealthScore: 0,
    finance: {
      currency: "USD",
      revenue: {
        totalGrossRevenueYTD: 0,
        monthlyRecurringRevenueMRR: 0,
        annualRecurringRevenueARR: 0,
        quarterlyTargetAchievementPercent: 0,
        yearOverYearGrowthPercent: 0,
      },
      cost: {
        totalCostBasisYTD: 0,
        customerAcquisitionCostCAC: 0,
        costOfGoodsSoldCOGS: 0,
        overheadOperationalCost: 0,
        rAndDCostBasis: 0,
        marketingSpendMonthly: 0,
      },
      profitability: {
        grossMarginPercent: 0,
        netProfitMarginPercent: 0,
        ebitdaUSD: 0,
        burnRateMonthlyUSD: 0,
        runwayMonths: 0,
      },
    },
    marketing: {
      traffic: {
        monthlyActiveVisitors: 0,
        organicSearchSharePercent: 0,
        paidAdSharePercent: 0,
        referralTrafficSharePercent: 0,
        averageBounceRatePercent: 0,
        averageSessionDurationSeconds: 0,
      },
      channels: {
        youtubeSubscriberCount: 0,
        youtubeTotalViews30d: 0,
        youtubeWatchTimeHours30d: 0,
        socialMediaFollowersCount: 0,
        newsletterSubscriberCount: 0,
        newsletterOpenRatePercent: 0,
      },
      acquisition: {
        leadConversionRatePercent: 0,
        costPerLeadUSD: 0,
        marketingQualifiedLeadsMQLs: 0,
        salesQualifiedLeadsSQLs: 0,
      },
    },
    sales: {
      pipeline: {
        totalPipelineValueUSD: 0,
        weightedPipelineValueUSD: 0,
        averageSalesCycleDays: 0,
        winRatePercent: 0,
        averageDealSizeUSD: 0,
      },
      revenue: {
        closedWonARRThisMonth: 0,
        newLogoCountThisMonth: 0,
        expansionRevenueThisMonthUSD: 0,
        contractionRevenueThisMonthUSD: 0,
        churnedRevenueThisMonthUSD: 0,
      },
    },
    product: {
      engagement: {
        dailyActiveUsersDAU: 0,
        monthlyActiveUsersMAU: 0,
        dauToMauRatioPercent: 0,
        averageUserRetentionDay30Percent: 0,
        featureAdoptionRates: {},
      },
      performance: {
        applicationApdexScore: 0,
        crashFreeUsersPercent: 0,
        pageLoadTime95thPercentileSeconds: 0,
      },
    },
    engineering: {
      delivery: {
        deploymentFrequencyDaily: 0,
        leadTimeForChangesDays: 0,
        changeFailureRatePercent: 0,
        meanTimeToRestoreMTTRMinutes: 0,
      },
      activity: {
        activePullRequestsCount: 0,
        mergedPullRequestsCount30d: 0,
        openIssuesCount: 0,
        averageCodeReviewTimeHours: 0,
      },
      health: {
        codeTestCoveragePercent: 0,
        technicalDebtBacklogRatioPercent: 0,
        securityVulnerabilitiesCount: { critical: 0, high: 0, medium: 0, low: 0 },
      },
    },
    infrastructure: {
      availability: {
        overallSystemUptimePercent: 0,
        apiResponseTimeAvgMs: 0,
        errorRate4xxAnd5xxPercent: 0,
      },
      utilization: {
        averageCpuUtilizationPercent: 0,
        averageMemoryUtilizationPercent: 0,
        diskSpaceUsedPercent: 0,
        networkBandwidthUsageGbps: 0,
      },
      cost: {
        cloudSpendCurrentMonthUSD: 0,
        forecastedCloudSpendUSD: 0,
        idleResourceWastedSpendUSD: 0,
      },
    },
    customers: {
      satisfaction: {
        netPromoterScoreNPS: 0,
        customerSatisfactionScoreCSAT: 0,
        customerEffortScoreCES: 0,
      },
      support: {
        openTicketsCount: 0,
        averageFirstResponseTimeMinutes: 0,
        averageResolutionTimeMinutes: 0,
        escalationRatePercent: 0,
      },
      retention: {
        customerChurnRateMonthlyPercent: 0,
        netRevenueRetentionNRRPercent: 0,
        grossRevenueRetentionGRRPercent: 0,
        customerLifetimeValueLTVUSD: 0,
      },
    },
    growth: {
      headcount: {
        totalEmployees: 0,
        operationalFTEMax: 0,
        engineeringFTEMax: 0,
        marketingFTEMax: 0,
        financeFTEMax: 0,
      },
    },
    kpis: {
      // Target default (bukan hasil ukur): ambang yang dituju, bukan klaim tercapai.
      globalUptimeTargetPercent: 99.95,
      customerSatisfactionTargetCSAT: 85,
    },
    // K4 — DULU: satu risiko/opportunity/insight karangan ("Strong unit
    // margins", confidence 0.90). Sekarang kosong: belum ada temuan nyata.
    risks: [],
    opportunities: [],
    aiInsights: [],
    metadata: {
      compiledAt: new Date().toISOString(),
      version: "1.0.0",
      // Belum ada konektor yang menyumbang data.
      connectorIdsInvolved: [],
    },
    // K4 — DULU: profil Google palsu ("Yusup Iyus", g-id-777888999,
    // iyusyusup.a@gmail.com) + angka Drive/Gmail/Calendar/Sheets dan
    // sub-state GA4/GSC/GitHub/Cloudflare/Stripe/Supabase karangan
    // (mis. Stripe grossVolume 1.250.000). Semua field ini opsional di
    // EnterpriseState: dihapus sampai konektor asli mengisinya lewat
    // merge(). Menghapusnya aman — merge() membangun ulang tiap
    // sub-state dari entity konektor, dan tidak ada konsumen yang
    // mengasumsikan sub-state ini selalu ada.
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

    // Compute updated global health score from composite parameters.
    // K4 — bila belum ada sinyal liveness yang terukur sama sekali
    // (uptime 0 = belum ada data infrastruktur), skor kesehatan = 0.
    // Rumus lama menghasilkan 0.67 dari input kosong (0 uptime +
    // 0 bounce + 0 churn), seolah sistem "cukup sehat" tanpa data.
    const hasLivenessSignal =
      nextState.infrastructure.availability.overallSystemUptimePercent > 0;
    nextState.globalHealthScore = hasLivenessSignal
      ? parseFloat(
          (
            (nextState.infrastructure.availability.overallSystemUptimePercent / 100 +
              (100 - nextState.marketing.traffic.averageBounceRatePercent) / 100 +
              (100 - nextState.customers.retention.customerChurnRateMonthlyPercent) / 100) /
            3
          ).toFixed(2)
        )
      : 0;

    return nextState;
  }

  /**
   * Adapts modern canonical EnterpriseState snapshot down to backward-compatible EnterpriseSectorState
   * expected by the simulation, sandbox, and self-optimization models.
   */
  public static toSectorState(state: EnterpriseState): EnterpriseSectorState {
    // K4 — DULU: FTE teralokasi karangan (7.0/11.5/3.0/2.5) dan
    // governanceScore 88 tanpa sumber. Sekarang 0 = belum ada data.
    // Tidak ada konsumen toSectorState di repo saat ini, jadi aman.
    return {
      revenueMonthlyUSD: state.finance.revenue.monthlyRecurringRevenueMRR,
      costsMonthlyUSD: state.finance.profitability.burnRateMonthlyUSD,
      operationalFTEAllocated: 0,
      operationalFTEMax: state.growth.headcount.operationalFTEMax,
      engineeringFTEAllocated: 0,
      engineeringFTEMax: state.growth.headcount.engineeringFTEMax,
      marketingFTEAllocated: 0,
      marketingFTEMax: state.growth.headcount.marketingFTEMax,
      financeFTEAllocated: 0,
      financeFTEMax: state.growth.headcount.financeFTEMax,
      governanceScore: 0,
      infrastructureLatencyMS: state.infrastructure.availability.apiResponseTimeAvgMs,
      conversionRatePercent: state.marketing.acquisition.leadConversionRatePercent,
    };
  }

  /**
   * Creates an empty baseline state instance for clean storage seeding.
   * Semua besaran terukur = 0 / kosong sampai konektor mengirim data nyata.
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
