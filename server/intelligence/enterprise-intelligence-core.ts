/**
 * @file enterprise-intelligence-core.ts
 * @description Central Enterprise Intelligence Core Foundation orchestrating the layered intelligence pipeline:
 * Data Sources -> Normalization -> Feature Engineering -> Intelligence Core -> Reasoning Layer -> Recommendation Layer -> Executive API
 */

import { FeatureStore } from "./feature-engineering/feature-store";
import { FeatureEngineeringReport } from "./feature-engineering/feature-types";
import { ReasoningEngine } from "./reasoning-layer/reasoning-engine";
import { ExecutiveReasoningResult } from "./reasoning-layer/reasoning-types";
import { AutonomousRecommendationEngine } from "./recommendations/autonomous-recommendation-engine";
import { AutonomousRecommendationReport } from "./recommendations/recommendation-types";
import { ExecutiveScoreEngine, ExecutiveScores } from "./executive-score-engine";
import { TrendEngine, TrendAnalysis } from "./trend-engine";
import { CorrelationEngine, CorrelationStrength } from "./correlation-engine";
import { RiskEngine, RiskFactor } from "./risk-engine";
import { OpportunityEngine, OpportunityFactor } from "./opportunity-engine";
import { NarrativeEngine, NarrativeSummary } from "./narrative-engine";
import { IntelligenceWatchdog, WatchdogAuditResult } from "./intelligence-watchdog";

export interface MasterEnterpriseIntelligenceReport {
  timestamp: string;
  architectureStatus: {
    // 29 Nov 2026 — nullable: tidak ada registry sumber data yang bisa
    // dihitung (FeatureStore adalah registry fitur berkategori, bukan
    // sumber data). Angka 8 dulu hardcode tanpa dasar.
    dataSourcesActive: number | null;
    // 29 Nov 2026 — "HEALTHY" dulu hardcode tanpa pemeriksaan apa pun;
    // tanpa pemeriksaan nyata, statusnya NOT_MEASURED.
    normalizationLayerStatus: "HEALTHY" | "DEGRADED" | "NOT_MEASURED";
    featureEngineeringHealthScore: number;
    reasoningConfidencePct: number;
    // 29 Nov 2026 — nullable: sumbernya impactMatrix.executionReadinessScore
    // yang kini null bila belum terukur (dulu hardcode 92).
    recommendationReadinessScore: number | null;
  };
  features: FeatureEngineeringReport;
  reasoning: ExecutiveReasoningResult;
  recommendations: AutonomousRecommendationReport;
  scores: ExecutiveScores;
  trends: TrendAnalysis[];
  correlations: CorrelationStrength[];
  risks: RiskFactor[];
  opportunities: OpportunityFactor[];
  narrative: NarrativeSummary;
  watchdog: WatchdogAuditResult;
}

export class EnterpriseIntelligenceCore {
  private static instance: EnterpriseIntelligenceCore | null = null;

  private constructor() {
    // Initialize FeatureStore
    FeatureStore.getInstance();
  }

  public static getInstance(): EnterpriseIntelligenceCore {
    if (!EnterpriseIntelligenceCore.instance) {
      EnterpriseIntelligenceCore.instance = new EnterpriseIntelligenceCore();
    }
    return EnterpriseIntelligenceCore.instance;
  }

  /**
   * Executes the full end-to-end Enterprise Intelligence Pipeline.
   */
  public runFullIntelligencePipeline(): MasterEnterpriseIntelligenceReport {
    // 1. Feature Engineering Layer
    const featureReport = FeatureStore.getInstance().generateReport();

    // 2. Intelligence Core Baseline Calculations
    const scores = ExecutiveScoreEngine.calculateScores();
    const trends = TrendEngine.analyzeTrends();
    const correlations = CorrelationEngine.discoverCorrelations();
    const risks = RiskEngine.assessRisks();
    const opportunities = OpportunityEngine.assessOpportunities();

    // 3. Reasoning Layer
    const reasoning = ReasoningEngine.executeReasoning();

    // 4. Recommendation Layer
    const recommendations = AutonomousRecommendationEngine.generateAutonomousRecommendations();

    // 5. Executive Narrative & Watchdog Audit
    const narrative = NarrativeEngine.compileNarrative();
    const watchdog = IntelligenceWatchdog.auditReasoning(scores, risks, opportunities);

    return {
      timestamp: new Date().toISOString(),
      architectureStatus: {
        // 29 Nov 2026 — dulu hardcode jumlah sumber (delapan) + status
        // HEALTHY tanpa dasar hitungan.
        // Tidak ada registry sumber data di FeatureStore (yang ada hanya
        // deskriptor fitur berkategori FINANCIAL/MARKETING/INFRASTRUCTURE/
        // SECURITY/PRODUCT — kategori bukan sumber data, jadi tidak dihitung
        // sebagai jumlah sumber). Nilai tanpa dasar → null / NOT_MEASURED;
        // konsumen (GET /api/intelligence/core) menampilkan "—"/"Belum terukur".
        dataSourcesActive: null,
        normalizationLayerStatus: "NOT_MEASURED",
        featureEngineeringHealthScore: featureReport.featureHealthScore,
        reasoningConfidencePct: reasoning.overallReasoningConfidence,
        recommendationReadinessScore: recommendations.impactMatrix.executionReadinessScore
      },
      features: featureReport,
      reasoning,
      recommendations,
      scores,
      trends,
      correlations,
      risks,
      opportunities,
      narrative,
      watchdog
    };
  }

  public getFeatureReport(): FeatureEngineeringReport {
    return FeatureStore.getInstance().generateReport();
  }

  public getReasoningResult(): ExecutiveReasoningResult {
    return ReasoningEngine.executeReasoning();
  }

  public getAutonomousRecommendations(): AutonomousRecommendationReport {
    return AutonomousRecommendationEngine.generateAutonomousRecommendations();
  }
}
