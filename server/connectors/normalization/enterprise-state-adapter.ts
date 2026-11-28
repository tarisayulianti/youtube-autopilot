/**
 * @file enterprise-state-adapter.ts
 * @description Defines the canonical EnterpriseState structure and adapts normalized entities into it.
 * Provides backward compatibility transformations with the EnterpriseSectorState.
 *
 * NULLABLE: every measured magnitude is `number | null`. `null` means
 * "no real data source has measured this yet" — it must NEVER be rendered
 * or computed as if it were a measured 0. Consumers must treat null as
 * "Belum ada data" (display "—"), not as zero.
 */

import { StandardNormalizedEntity, EntityType } from "./entity-mapper";
import { EnterpriseSectorState } from "../../../server/modules/self-optimization/digital-twin/enterprise-state-engine";

// ============================================================================
// CANONICAL TS SCHEMA DEFINITIONS AS PER THE ENTERPRISE STATE SPECIFICATION
// Nullable magnitudes: `number | null` = unmeasured / no real source yet.
// ============================================================================

export interface FinanceMetrics {
  currency: "USD";
  revenue: {
    totalGrossRevenueYTD: number | null;
    monthlyRecurringRevenueMRR: number | null;
    annualRecurringRevenueARR: number | null;
    quarterlyTargetAchievementPercent: number | null;
    yearOverYearGrowthPercent: number | null;
  };
  cost: {
    totalCostBasisYTD: number | null;
    customerAcquisitionCostCAC: number | null;
    costOfGoodsSoldCOGS: number | null;
    overheadOperationalCost: number | null;
    rAndDCostBasis: number | null;
    marketingSpendMonthly: number | null;
  };
  profitability: {
    grossMarginPercent: number | null;
    netProfitMarginPercent: number | null;
    ebitdaUSD: number | null;
    burnRateMonthlyUSD: number | null;
    runwayMonths: number | null;
  };
}

export interface MarketingMetrics {
  traffic: {
    monthlyActiveVisitors: number | null;
    organicSearchSharePercent: number | null;
    paidAdSharePercent: number | null;
    referralTrafficSharePercent: number | null;
    averageBounceRatePercent: number | null;
    averageSessionDurationSeconds: number | null;
  };
  channels: {
    youtubeSubscriberCount: number | null;
    youtubeTotalViews30d: number | null;
    youtubeWatchTimeHours30d: number | null;
    socialMediaFollowersCount: number | null;
    newsletterSubscriberCount: number | null;
    newsletterOpenRatePercent: number | null;
  };
  acquisition: {
    leadConversionRatePercent: number | null;
    costPerLeadUSD: number | null;
    marketingQualifiedLeadsMQLs: number | null;
    salesQualifiedLeadsSQLs: number | null;
  };
}

export interface SalesMetrics {
  pipeline: {
    totalPipelineValueUSD: number | null;
    weightedPipelineValueUSD: number | null;
    averageSalesCycleDays: number | null;
    winRatePercent: number | null;
    averageDealSizeUSD: number | null;
  };
  revenue: {
    closedWonARRThisMonth: number | null;
    newLogoCountThisMonth: number | null;
    expansionRevenueThisMonthUSD: number | null;
    contractionRevenueThisMonthUSD: number | null;
    churnedRevenueThisMonthUSD: number | null;
  };
}

export interface ProductMetrics {
  engagement: {
    dailyActiveUsersDAU: number | null;
    monthlyActiveUsersMAU: number | null;
    dauToMauRatioPercent: number | null;
    averageUserRetentionDay30Percent: number | null;
    featureAdoptionRates: Record<string, number | null>;
  };
  performance: {
    applicationApdexScore: number | null;
    crashFreeUsersPercent: number | null;
    pageLoadTime95thPercentileSeconds: number | null;
  };
}

export interface EngineeringMetrics {
  delivery: {
    deploymentFrequencyDaily: number | null;
    leadTimeForChangesDays: number | null;
    changeFailureRatePercent: number | null;
    meanTimeToRestoreMTTRMinutes: number | null;
  };
  activity: {
    activePullRequestsCount: number | null;
    mergedPullRequestsCount30d: number | null;
    openIssuesCount: number | null;
    averageCodeReviewTimeHours: number | null;
  };
  health: {
    codeTestCoveragePercent: number | null;
    technicalDebtBacklogRatioPercent: number | null;
    securityVulnerabilitiesCount: {
      critical: number | null;
      high: number | null;
      medium: number | null;
      low: number | null;
    };
  };
}

export interface InfrastructureMetrics {
  availability: {
    overallSystemUptimePercent: number | null;
    apiResponseTimeAvgMs: number | null;
    errorRate4xxAnd5xxPercent: number | null;
  };
  utilization: {
    averageCpuUtilizationPercent: number | null;
    averageMemoryUtilizationPercent: number | null;
    diskSpaceUsedPercent: number | null;
    networkBandwidthUsageGbps: number | null;
  };
  cost: {
    cloudSpendCurrentMonthUSD: number | null;
    forecastedCloudSpendUSD: number | null;
    idleResourceWastedSpendUSD: number | null;
  };
}

export interface CustomerMetrics {
  satisfaction: {
    netPromoterScoreNPS: number | null;
    customerSatisfactionScoreCSAT: number | null;
    customerEffortScoreCES: number | null;
  };
  support: {
    openTicketsCount: number | null;
    averageFirstResponseTimeMinutes: number | null;
    averageResolutionTimeMinutes: number | null;
    escalationRatePercent: number | null;
  };
  retention: {
    customerChurnRateMonthlyPercent: number | null;
    netRevenueRetentionNRRPercent: number | null;
    grossRevenueRetentionGRRPercent: number | null;
    customerLifetimeValueLTVUSD: number | null;
  };
}

export interface GrowthMetrics {
  headcount: {
    totalEmployees: number | null;
    operationalFTEMax: number | null;
    engineeringFTEMax: number | null;
    marketingFTEMax: number | null;
    financeFTEMax: number | null;
  };
}

export interface KPISuite {
  // Targets (bukan hasil ukur) — null sampai ada target yang ditetapkan nyata.
  globalUptimeTargetPercent: number | null;
  customerSatisfactionTargetCSAT: number | null;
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
  impactScore: number | null;
  description: string;
}

export interface AIInsight {
  id: string;
  summary: string;
  recommendation: string;
  confidence: number | null;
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
  storageQuotaBytes: number | null;
  usedBytes: number | null;
  totalFilesCount: number | null;
  sharedFilesCount: number | null;
  recentActivityCount: number | null;
  lastSyncedAt: string;
}

export interface GoogleCalendarState {
  todayEventsCount: number | null;
  upcomingMeetingsCount: number | null;
  freeBusyBlocksCount: number | null;
  totalCalendarsCount: number | null;
  workingHours?: {
    start: string;
    end: string;
  };
}

export interface GoogleSheetsState {
  spreadsheetCount: number | null;
  ownedByMeCount: number | null;
  sharedWithMeCount: number | null;
  lastModifiedTimestamp?: string;
}

export interface GoogleGmailState {
  inboxCount: number | null;
  unreadCount: number | null;
  sentCount: number | null;
  draftsCount: number | null;
  spamCount: number | null;
  storageUsageBytes: number | null;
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
  globalHealthScore: number | null;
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
    activeUsers: number | null;
    bounceRate: number | null;
    sessions: number | null;
    pageViews: number | null;
    conversions: number | null;
    lastSyncedAt: string;
  };
  googleSearchConsole?: {
    clicks: number | null;
    impressions: number | null;
    averagePosition: number | null;
    ctr: number | null;
    lastSyncedAt: string;
  };
  githubEnterprise?: {
    commits: number | null;
    pullRequests: number | null;
    issues: number | null;
    workflowsSuccessRate: number | null;
    lastSyncedAt: string;
  };
  cloudflareEnterprise?: {
    requestsCount: number | null;
    cachedPercent: number | null;
    bandwidthBytes: number | null;
    threatsBlocked: number | null;
    lastSyncedAt: string;
  };
  stripeEnterprise?: {
    mrr: number | null;
    grossVolume: number | null;
    activeSubscriptions: number | null;
    churnRate: number | null;
    lastSyncedAt: string;
  };
  supabaseEnterprise?: {
    databaseSize: number | null;
    rowsCount: number | null;
    activeConnections: number | null;
    apiLatencyMs: number | null;
    lastSyncedAt: string;
  };
}

// ============================================================================
// ADAPTER IMPLEMENTATION
// ============================================================================

export class EnterpriseStateAdapter {
  /**
   * Baseline KOSONG ("belum ada data"), BUKAN perusahaan fiktif.
   * Semua besaran terukur = null (bukan 0 — 0 menyamar jadi hasil ukur
   * dan ikut terhitung di agregat/skor). Semua daftar = [], semua
   * sub-state konektor opsional = tidak ada (undefined). Nilai hanya
   * berubah menjadi nyata lewat merge() saat konektor mengirim entity asli.
   * Riwayat: DULU state ini berisi metrik perusahaan karangan
   * (MRR 1.450.000, 24 karyawan, 24.500 subscriber YouTube, profil
   * Google palsu "Yusup Iyus", angka GA4/GSC/GitHub/Cloudflare/
   * Stripe/Supabase, globalHealthScore 0.85) yang tampil sebagai data
   * nyata di semua konsumen. Tahap peralihan sempat memakai 0;
   * 0 dihapus karena 0 = klaim "terukur nol", bukan "belum diukur".
   */
  private static defaultState: EnterpriseState = {
    stateId: "ent_state_baseline",
    timestamp: new Date().toISOString(),
    globalHealthScore: null,
    finance: {
      currency: "USD",
      revenue: {
        totalGrossRevenueYTD: null,
        monthlyRecurringRevenueMRR: null,
        annualRecurringRevenueARR: null,
        quarterlyTargetAchievementPercent: null,
        yearOverYearGrowthPercent: null,
      },
      cost: {
        totalCostBasisYTD: null,
        customerAcquisitionCostCAC: null,
        costOfGoodsSoldCOGS: null,
        overheadOperationalCost: null,
        rAndDCostBasis: null,
        marketingSpendMonthly: null,
      },
      profitability: {
        grossMarginPercent: null,
        netProfitMarginPercent: null,
        ebitdaUSD: null,
        burnRateMonthlyUSD: null,
        runwayMonths: null,
      },
    },
    marketing: {
      traffic: {
        monthlyActiveVisitors: null,
        organicSearchSharePercent: null,
        paidAdSharePercent: null,
        referralTrafficSharePercent: null,
        averageBounceRatePercent: null,
        averageSessionDurationSeconds: null,
      },
      channels: {
        youtubeSubscriberCount: null,
        youtubeTotalViews30d: null,
        youtubeWatchTimeHours30d: null,
        socialMediaFollowersCount: null,
        newsletterSubscriberCount: null,
        newsletterOpenRatePercent: null,
      },
      acquisition: {
        leadConversionRatePercent: null,
        costPerLeadUSD: null,
        marketingQualifiedLeadsMQLs: null,
        salesQualifiedLeadsSQLs: null,
      },
    },
    sales: {
      pipeline: {
        totalPipelineValueUSD: null,
        weightedPipelineValueUSD: null,
        averageSalesCycleDays: null,
        winRatePercent: null,
        averageDealSizeUSD: null,
      },
      revenue: {
        closedWonARRThisMonth: null,
        newLogoCountThisMonth: null,
        expansionRevenueThisMonthUSD: null,
        contractionRevenueThisMonthUSD: null,
        churnedRevenueThisMonthUSD: null,
      },
    },
    product: {
      engagement: {
        dailyActiveUsersDAU: null,
        monthlyActiveUsersMAU: null,
        dauToMauRatioPercent: null,
        averageUserRetentionDay30Percent: null,
        featureAdoptionRates: {},
      },
      performance: {
        applicationApdexScore: null,
        crashFreeUsersPercent: null,
        pageLoadTime95thPercentileSeconds: null,
      },
    },
    engineering: {
      delivery: {
        deploymentFrequencyDaily: null,
        leadTimeForChangesDays: null,
        changeFailureRatePercent: null,
        meanTimeToRestoreMTTRMinutes: null,
      },
      activity: {
        activePullRequestsCount: null,
        mergedPullRequestsCount30d: null,
        openIssuesCount: null,
        averageCodeReviewTimeHours: null,
      },
      health: {
        codeTestCoveragePercent: null,
        technicalDebtBacklogRatioPercent: null,
        securityVulnerabilitiesCount: { critical: null, high: null, medium: null, low: null },
      },
    },
    infrastructure: {
      availability: {
        overallSystemUptimePercent: null,
        apiResponseTimeAvgMs: null,
        errorRate4xxAnd5xxPercent: null,
      },
      utilization: {
        averageCpuUtilizationPercent: null,
        averageMemoryUtilizationPercent: null,
        diskSpaceUsedPercent: null,
        networkBandwidthUsageGbps: null,
      },
      cost: {
        cloudSpendCurrentMonthUSD: null,
        forecastedCloudSpendUSD: null,
        idleResourceWastedSpendUSD: null,
      },
    },
    customers: {
      satisfaction: {
        netPromoterScoreNPS: null,
        customerSatisfactionScoreCSAT: null,
        customerEffortScoreCES: null,
      },
      support: {
        openTicketsCount: null,
        averageFirstResponseTimeMinutes: null,
        averageResolutionTimeMinutes: null,
        escalationRatePercent: null,
      },
      retention: {
        customerChurnRateMonthlyPercent: null,
        netRevenueRetentionNRRPercent: null,
        grossRevenueRetentionGRRPercent: null,
        customerLifetimeValueLTVUSD: null,
      },
    },
    growth: {
      headcount: {
        totalEmployees: null,
        operationalFTEMax: null,
        engineeringFTEMax: null,
        marketingFTEMax: null,
        financeFTEMax: null,
      },
    },
    kpis: {
      // Target default lama (uptime 99.95, CSAT 85) dihapus: itu ambang
      // karangan tanpa sumber. Null = belum ada target ditetapkan.
      globalUptimeTargetPercent: null,
      customerSatisfactionTargetCSAT: null,
    },
    risks: [],
    opportunities: [],
    aiInsights: [],
    metadata: {
      compiledAt: new Date().toISOString(),
      version: "1.0.0",
      // Belum ada konektor yang menyumbang data.
      connectorIdsInvolved: [],
    },
    // Sub-state Google/GA4/GSC/GitHub/Cloudflare/Stripe/Supabase
    // opsional: tidak ada sampai konektor asli mengisinya lewat merge().
  };

  /**
   * Normalizes a raw payload value to the EnterpriseState invariant:
   * a finite number stays, anything else (null / undefined / NaN /
   * Infinity / non-number) becomes null ("belum terukur") — never
   * undefined (would vanish in JSON round-trips) and never NaN
   * (would fail validator deepSafetyCheck and poison aggregates).
   */
  private static numOrNull(value: unknown): number | null {
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  }

  /**
   * Safe, non-destructive function that applies a list of StandardNormalizedEntities
   * onto a base EnterpriseState, producing a newly calculated atomic immutable state snapshot.
   * Null-safe: a null field stays null unless a real entity value arrives;
   * accumulating onto null starts from 0 only because a real value arrived.
   */
  public static merge(
    base: EnterpriseState = { ...this.defaultState },
    entities: StandardNormalizedEntity[]
  ): EnterpriseState {
    const nextState = JSON.parse(JSON.stringify(base)) as EnterpriseState;
    const involvedConnectors = new Set<string>(base.metadata.connectorIdsInvolved);
    const numOrNull = EnterpriseStateAdapter.numOrNull;

    for (const ent of entities) {
      if (ent.entityId) {
        involvedConnectors.add(ent.entityId.split("_")[1] || "unknown");
      }

      switch (ent.type) {
        case EntityType.MARKETING_ANALYTICS: {
          const payload = ent.payload;
          nextState.marketing.traffic.averageBounceRatePercent = numOrNull(payload.bounceRate);
          nextState.marketing.traffic.monthlyActiveVisitors = numOrNull(payload.sessions);
          nextState.marketing.acquisition.leadConversionRatePercent = numOrNull(payload.conversionRate);
          break;
        }
        case EntityType.VIDEO_PERFORMANCE: {
          const payload = ent.payload;
          nextState.marketing.channels.youtubeTotalViews30d = numOrNull(payload.views);
          nextState.marketing.channels.youtubeWatchTimeHours30d = numOrNull(payload.watchTimeHours);
          nextState.marketing.channels.youtubeSubscriberCount = numOrNull(payload.subscribersGained);
          // Only accumulate when a real revenue figure arrived; a missing
          // figure must leave MRR null, not fabricate 0 via (null ?? 0) + null.
          const revenue = numOrNull(payload.estimatedRevenueUsd);
          if (revenue != null) {
            nextState.finance.revenue.monthlyRecurringRevenueMRR =
              (nextState.finance.revenue.monthlyRecurringRevenueMRR ?? 0) + revenue;
          }
          break;
        }
        case EntityType.FINANCIAL_METRICS: {
          const payload = ent.payload;
          const mrr = numOrNull(payload.monthlyRecurringRevenueMRRUsd);
          nextState.finance.revenue.monthlyRecurringRevenueMRR = mrr;
          nextState.finance.revenue.annualRecurringRevenueARR = mrr != null ? mrr * 12 : null;
          nextState.customers.retention.customerChurnRateMonthlyPercent = numOrNull(payload.churnRatePercent);
          break;
        }
        case EntityType.DEVELOPMENT_OPS: {
          const payload = ent.payload;
          nextState.engineering.activity.activePullRequestsCount = numOrNull(payload.activePullRequestsCount);
          nextState.engineering.activity.openIssuesCount = numOrNull(payload.openIssuesCount);
          const success = numOrNull(payload.buildSuccessRatePercent);
          nextState.engineering.delivery.changeFailureRatePercent = success != null ? 100 - success : null;
          break;
        }
        case EntityType.INFRASTRUCTURE_OPS: {
          const payload = ent.payload;
          nextState.infrastructure.availability.apiResponseTimeAvgMs = numOrNull(payload.averageResponseTimeMs);
          // Uptime is only derivable when BOTH inputs are real. Missing
          // inputs used to fabricate 100% uptime ((1 - null/1) * 100).
          const threats = numOrNull(payload.threatsBlockedCount);
          const total = numOrNull(payload.totalRequests);
          nextState.infrastructure.availability.overallSystemUptimePercent =
            threats != null && total != null && total > 0
              ? (1 - threats / total) * 100
              : null;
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
              storageQuotaBytes: numOrNull(payload.drive.storageQuotaBytes),
              usedBytes: numOrNull(payload.drive.usedBytes),
              totalFilesCount: numOrNull(payload.drive.totalFilesCount),
              sharedFilesCount: numOrNull(payload.drive.sharedFilesCount),
              recentActivityCount: numOrNull(payload.drive.recentActivityCount),
              lastSyncedAt: payload.drive.lastSyncedAt,
            } : undefined,
            calendar: payload.calendar ? {
              todayEventsCount: numOrNull(payload.calendar.todayEventsCount),
              upcomingMeetingsCount: numOrNull(payload.calendar.upcomingMeetingsCount),
              freeBusyBlocksCount: numOrNull(payload.calendar.freeBusyBlocksCount),
              totalCalendarsCount: numOrNull(payload.calendar.totalCalendarsCount),
              workingHours: payload.calendar.workingHours,
            } : undefined,
            sheets: payload.sheets ? {
              spreadsheetCount: numOrNull(payload.sheets.spreadsheetCount),
              ownedByMeCount: numOrNull(payload.sheets.ownedByMeCount),
              sharedWithMeCount: numOrNull(payload.sheets.sharedWithMeCount),
              lastModifiedTimestamp: payload.sheets.lastModifiedTimestamp,
            } : undefined,
            gmail: payload.gmail ? {
              inboxCount: numOrNull(payload.gmail.inboxCount),
              unreadCount: numOrNull(payload.gmail.unreadCount),
              sentCount: numOrNull(payload.gmail.sentCount),
              draftsCount: numOrNull(payload.gmail.draftsCount),
              spamCount: numOrNull(payload.gmail.spamCount),
              storageUsageBytes: numOrNull(payload.gmail.storageUsageBytes),
            } : undefined,
          };
          break;
        }
        case EntityType.GOOGLE_ANALYTICS_4: {
          const payload = ent.payload;
          nextState.googleAnalytics4 = {
            activeUsers: numOrNull(payload.activeUsers),
            bounceRate: numOrNull(payload.bounceRate),
            sessions: numOrNull(payload.sessions),
            pageViews: numOrNull(payload.pageViews),
            conversions: numOrNull(payload.conversions),
            lastSyncedAt: ent.timestamp,
          };
          // Propagate to global marketing metrics
          nextState.marketing.traffic.monthlyActiveVisitors = numOrNull(payload.sessions);
          nextState.marketing.traffic.averageBounceRatePercent = numOrNull(payload.bounceRate);
          break;
        }
        case EntityType.GOOGLE_SEARCH_CONSOLE: {
          const payload = ent.payload;
          nextState.googleSearchConsole = {
            clicks: numOrNull(payload.clicks),
            impressions: numOrNull(payload.impressions),
            averagePosition: numOrNull(payload.averagePosition),
            ctr: numOrNull(payload.ctr),
            lastSyncedAt: ent.timestamp,
          };
          break;
        }
        case EntityType.GITHUB_ENTERPRISE: {
          const payload = ent.payload;
          const workflowsSuccessRate = numOrNull(payload.workflowsSuccessRate);
          nextState.githubEnterprise = {
            commits: numOrNull(payload.commits),
            pullRequests: numOrNull(payload.pullRequests),
            issues: numOrNull(payload.issues),
            workflowsSuccessRate,
            lastSyncedAt: ent.timestamp,
          };
          // Propagate to global engineering metrics
          nextState.engineering.activity.activePullRequestsCount = numOrNull(payload.pullRequests);
          nextState.engineering.activity.openIssuesCount = numOrNull(payload.issues);
          nextState.engineering.delivery.changeFailureRatePercent =
            workflowsSuccessRate != null ? 100 - workflowsSuccessRate : null;
          break;
        }
        case EntityType.CLOUDFLARE_ENTERPRISE: {
          const payload = ent.payload;
          nextState.cloudflareEnterprise = {
            requestsCount: numOrNull(payload.requestsCount),
            cachedPercent: numOrNull(payload.cachedPercent),
            bandwidthBytes: numOrNull(payload.bandwidthBytes),
            threatsBlocked: numOrNull(payload.threatsBlocked),
            lastSyncedAt: ent.timestamp,
          };
          break;
        }
        case EntityType.STRIPE_ENTERPRISE: {
          const payload = ent.payload;
          const mrr = numOrNull(payload.mrr);
          nextState.stripeEnterprise = {
            mrr,
            grossVolume: numOrNull(payload.grossVolume),
            activeSubscriptions: numOrNull(payload.activeSubscriptions),
            churnRate: numOrNull(payload.churnRate),
            lastSyncedAt: ent.timestamp,
          };
          // Propagate to global finance and customer metrics
          nextState.finance.revenue.monthlyRecurringRevenueMRR = mrr;
          nextState.finance.revenue.annualRecurringRevenueARR = mrr != null ? mrr * 12 : null;
          nextState.customers.retention.customerChurnRateMonthlyPercent = numOrNull(payload.churnRate);
          break;
        }
        case EntityType.SUPABASE_ENTERPRISE: {
          const payload = ent.payload;
          nextState.supabaseEnterprise = {
            databaseSize: numOrNull(payload.databaseSize),
            rowsCount: numOrNull(payload.rowsCount),
            activeConnections: numOrNull(payload.activeConnections),
            apiLatencyMs: numOrNull(payload.apiLatencyMs),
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
    // Nullable: skor hanya dihitung dari komponen yang TERUKUR.
    // Bila belum ada satu pun komponen (uptime/bounce/churn) yang
    // terukur, skor = null ("belum ada data"), bukan 0 dan bukan
    // 0.67 hasil rumus lama dari input kosong.
    const uptime = nextState.infrastructure.availability.overallSystemUptimePercent;
    const bounce = nextState.marketing.traffic.averageBounceRatePercent;
    const churn = nextState.customers.retention.customerChurnRateMonthlyPercent;
    const components: number[] = [];
    if (uptime != null) components.push(uptime / 100);
    if (bounce != null) components.push((100 - bounce) / 100);
    if (churn != null) components.push((100 - churn) / 100);
    nextState.globalHealthScore = components.length > 0
      ? parseFloat((components.reduce((a, b) => a + b, 0) / components.length).toFixed(2))
      : null;

    return nextState;
  }

  /**
   * Adapts modern canonical EnterpriseState snapshot down to backward-compatible EnterpriseSectorState
   * expected by the simulation, sandbox, and self-optimization models.
   *
   * Boundary conversion: EnterpriseSectorState (milik digital-twin engine)
   * kini nullable — null di EnterpriseState diteruskan sebagai null
   * ("belum terukur"), BUKAN dipetakan ke 0. Dulu null -> 0 di batas
   * ini, sehingga simulasi menghitung dari baseline 0 fiktif.
   * Field yang tidak punya sumber di state kanonis (FTE allocated,
   * governanceScore) juga null, bukan 0.
   */
  public static toSectorState(state: EnterpriseState): EnterpriseSectorState {
    return {
      revenueMonthlyUSD: state.finance.revenue.monthlyRecurringRevenueMRR ?? null,
      costsMonthlyUSD: state.finance.profitability.burnRateMonthlyUSD ?? null,
      operationalFTEAllocated: null,
      operationalFTEMax: state.growth.headcount.operationalFTEMax ?? null,
      engineeringFTEAllocated: null,
      engineeringFTEMax: state.growth.headcount.engineeringFTEMax ?? null,
      marketingFTEAllocated: null,
      marketingFTEMax: state.growth.headcount.marketingFTEMax ?? null,
      financeFTEAllocated: null,
      financeFTEMax: state.growth.headcount.financeFTEMax ?? null,
      governanceScore: null,
      infrastructureLatencyMS: state.infrastructure.availability.apiResponseTimeAvgMs ?? null,
      conversionRatePercent: state.marketing.acquisition.leadConversionRatePercent ?? null,
    };
  }

  /**
   * Creates an empty baseline state instance for clean storage seeding.
   * Semua besaran terukur = null / kosong sampai konektor mengirim data nyata.
   * Deep copy: shallow spread would share nested objects with the static
   * defaultState, so a caller mutating the baseline would corrupt it.
   */
  public static getBaseline(): EnterpriseState {
    return JSON.parse(JSON.stringify(this.defaultState)) as EnterpriseState;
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
