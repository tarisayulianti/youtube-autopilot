/**
 * @file recommendation-engine.ts
 * @description Translates identified risks and opportunities into deterministic, actionable corporate board recommendations without LLM dependencies.
 */

import { RiskEngine } from "./risk-engine";
import { OpportunityEngine } from "./opportunity-engine";

export interface ExecutiveRecommendation {
  id: string;
  title: string;
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  actionableStep: string;
  impactScore: number; // 1-100 scale
  timeframe: "IMMEDIATE" | "SHORT_TERM" | "LONG_TERM";
  rationale: string;
  owner: "CEO" | "CTO" | "CFO" | "CMO";
}

export class RecommendationEngine {
  /**
   * Generates deterministic list of executive actions.
   */
  public static generateRecommendations(): ExecutiveRecommendation[] {
    const risks = RiskEngine.assessRisks();
    const opportunities = OpportunityEngine.assessOpportunities();
    const recommendations: ExecutiveRecommendation[] = [];

    // Rule 1: Handle Limited Financial Runway Risk
    const runwayRisk = risks.find(r => r.id === "risk-fin-01");
    if (runwayRisk) {
      recommendations.push({
        id: "rec-fin-01",
        title: "Enforce Cash Preservation and Runway Expansion",
        priority: runwayRisk.severity === "CRITICAL" ? "CRITICAL" : "HIGH",
        actionableStep: "Freeze non-essential operational headcounts, negotiate cloud vendor discounts, and re-allocate R&D capacity to high-yield client integrations.",
        impactScore: 95,
        timeframe: "IMMEDIATE",
        rationale: runwayRisk.description,
        owner: "CFO"
      });
    }

    // Rule 2: Handle Critical Security Vulnerabilities
    const securityRisk = risks.find(r => r.id === "risk-sec-02");
    if (securityRisk) {
      recommendations.push({
        id: "rec-sec-02",
        title: "Initiate Emergency Repository Security Patch Cycle",
        priority: "CRITICAL",
        actionableStep: "Halt feature delivery sprint for 48 hours to dedicate engineering teams to refactoring dependencies and resolving known critical vulnerabilities.",
        impactScore: 90,
        timeframe: "IMMEDIATE",
        rationale: securityRisk.description,
        owner: "CTO"
      });
    }

    // Rule 3: Reclaim Cloud Waste Opportunity
    const cloudWasteOpp = opportunities.find(o => o.id === "opp-ops-01");
    if (cloudWasteOpp) {
      recommendations.push({
        id: "rec-ops-03",
        title: "Automate Idle Server Shutdown & Database Rightsizing",
        priority: "HIGH",
        actionableStep: "Deploy container-orchestration scaling policies to scale down idle node pools after hours and decommission unused Postgres staging instances.",
        impactScore: 85,
        timeframe: "SHORT_TERM",
        rationale: cloudWasteOpp.description,
        owner: "CTO"
      });
    }

    // Rule 4: System Availability Breaches
    const uptimeRisk = risks.find(r => r.id === "risk-sta-03");
    if (uptimeRisk) {
      recommendations.push({
        id: "rec-sta-04",
        title: "Strengthen Multizone Availability Failovers",
        priority: "HIGH",
        actionableStep: "Configure automated multi-region replication and circuit-breaker headers to gracefully route API traffic during zone degradation.",
        impactScore: 88,
        timeframe: "SHORT_TERM",
        rationale: uptimeRisk.description,
        owner: "CTO"
      });
    }

    // Rule 5: Channel views and audience acquisition
    const youtubeOpp = opportunities.find(o => o.id === "opp-mkt-03");
    if (youtubeOpp) {
      recommendations.push({
        id: "rec-mkt-05",
        title: "Deploy YouTube Content Lead Capture Funnels",
        priority: "MEDIUM",
        actionableStep: "Add pinned comments and standardized description links offering free enterprise resource downloads across our highest-performing videos.",
        impactScore: 78,
        timeframe: "SHORT_TERM",
        rationale: youtubeOpp.description,
        owner: "CMO"
      });
    }

    // Rule 6: Customer churn mitigation
    const churnRisk = risks.find(r => r.id === "risk-ret-05");
    if (churnRisk) {
      recommendations.push({
        id: "rec-ret-06",
        title: "Launch Proactive Account Health Review Initiative",
        priority: "HIGH",
        actionableStep: "Delegate client support leads to conduct personal check-ins with top accounts possessing low satisfaction scores or high tickets.",
        impactScore: 80,
        timeframe: "SHORT_TERM",
        rationale: churnRisk.description,
        owner: "CEO"
      });
    }

    // Sort: Critical first, then high, medium, low
    const priorityWeight = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
    recommendations.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);

    // Baseline fallback recommendation
    if (recommendations.length === 0) {
      recommendations.push({
        id: "rec-def-01",
        title: "Conduct Quarterly Efficiency Benchmarking",
        priority: "LOW",
        actionableStep: "Synthesize operational speed KPIs and infrastructure costs to set optimization priorities for the coming fiscal quarter.",
        impactScore: 40,
        timeframe: "LONG_TERM",
        rationale: "Enterprise metrics reside within standard baseline bands. Regular strategic tuning checks are recommended.",
        owner: "CEO"
      });
    }

    return recommendations;
  }
}
