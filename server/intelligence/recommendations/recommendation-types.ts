/**
 * @file recommendation-types.ts
 * @description Strongly-typed interfaces for the Autonomous Evidence-Based Recommendation Engine.
 */

export interface AutonomousRecommendation {
  id: string;
  title: string;
  category: "FINANCIAL" | "SECURITY" | "INFRASTRUCTURE" | "MARKETING" | "PRODUCT";
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  actionableStep: string;
  impactScore: number; // 1 to 100
  timeframe: "IMMEDIATE" | "SHORT_TERM" | "LONG_TERM";
  expectedROI: string;
  riskMitigationValue: string;
  rationale: string;
  owner: "CEO" | "CTO" | "CFO" | "CMO";
  evidenceChainIds: string[];
  confidenceScorePct: number;
}

export interface RecommendationImpactMatrix {
  totalRecommendations: number;
  criticalCount: number;
  highCount: number;
  // 29 Nov 2026 — ketiganya null: tidak ada pengukuran nyata untuk dampak
  // revenue, pengurangan risiko, maupun kesiapan eksekusi (dulu hardcode
  // 45000 / 85-or-30 / 92 tanpa sumber). Null = belum terukur.
  expectedRevenueImpactUsd: number | null;
  riskReductionPct: number | null;
  executionReadinessScore: number | null;
}

export interface AutonomousRecommendationReport {
  timestamp: string;
  recommendations: AutonomousRecommendation[];
  impactMatrix: RecommendationImpactMatrix;
  summary: string;
}
