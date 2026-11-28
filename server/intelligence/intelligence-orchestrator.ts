/**
 * @file intelligence-orchestrator.ts
 * @description Master class coordinating and compiling the outputs of the executive intelligence reasoning layer.
 */

import { TrendEngine, TrendAnalysis } from "./trend-engine";
import { CorrelationEngine, CorrelationStrength } from "./correlation-engine";
import { OpportunityEngine, OpportunityFactor } from "./opportunity-engine";
import { RiskEngine, RiskFactor } from "./risk-engine";
import { RecommendationEngine, ExecutiveRecommendation } from "./recommendation-engine";
import { ExecutiveScoreEngine, ExecutiveScores } from "./executive-score-engine";
import { NarrativeEngine, NarrativeSummary } from "./narrative-engine";
import { IntelligenceWatchdog, WatchdogAuditResult } from "./intelligence-watchdog";

import { EnterpriseIntelligenceCore, MasterEnterpriseIntelligenceReport } from "./enterprise-intelligence-core";

export interface MasterIntelligenceReport {
  timestamp: string;
  scores: ExecutiveScores;
  trends: TrendAnalysis[];
  correlations: CorrelationStrength[];
  risks: RiskFactor[];
  opportunities: OpportunityFactor[];
  recommendations: ExecutiveRecommendation[];
  narrative: NarrativeSummary;
  watchdog: WatchdogAuditResult;
}

export class IntelligenceOrchestrator {
  /**
   * Retrieves the comprehensive Sprint B1 Enterprise Intelligence Core report.
   */
  public static getCoreIntelligencePipeline(): MasterEnterpriseIntelligenceReport {
    return EnterpriseIntelligenceCore.getInstance().runFullIntelligencePipeline();
  }

  /**
   * Compiles the master executive intelligence report.
   */
  public static compileMasterReport(): MasterIntelligenceReport {
    const scores = ExecutiveScoreEngine.calculateScores();
    const trends = TrendEngine.analyzeTrends();
    const correlations = CorrelationEngine.discoverCorrelations();
    const risks = RiskEngine.assessRisks();
    const opportunities = OpportunityEngine.assessOpportunities();
    const recommendations = RecommendationEngine.generateRecommendations();
    const narrative = NarrativeEngine.compileNarrative();
    const watchdog = IntelligenceWatchdog.auditReasoning(scores, risks, opportunities);

    return {
      timestamp: new Date().toISOString(),
      scores,
      trends,
      correlations,
      risks,
      opportunities,
      recommendations,
      narrative,
      watchdog
    };
  }

  public static getScores(): ExecutiveScores {
    return ExecutiveScoreEngine.calculateScores();
  }

  public static getTrends(): TrendAnalysis[] {
    return TrendEngine.analyzeTrends();
  }

  public static getCorrelations(): CorrelationStrength[] {
    return CorrelationEngine.discoverCorrelations();
  }

  public static getRisks(): RiskFactor[] {
    return RiskEngine.assessRisks();
  }

  public static getOpportunities(): OpportunityFactor[] {
    return OpportunityEngine.assessOpportunities();
  }

  public static getRecommendations(): ExecutiveRecommendation[] {
    return RecommendationEngine.generateRecommendations();
  }

  public static getNarrative(): NarrativeSummary {
    return NarrativeEngine.compileNarrative();
  }
}
export default IntelligenceOrchestrator;
