export type CertificationLevel = 'LEVEL 0' | 'LEVEL 1' | 'LEVEL 2' | 'LEVEL 3' | 'LEVEL 4' | 'LEVEL 5';

export interface AuditScoreMatrix {
  dataIntegrity: number;        // Cat A (Youtube API, Token refreshes, lock integrity, duplications)
  memoryQuality: number;        // Cat B (Embedding coverage, similarity precision, recall ratios)
  brainIntelligence: number;    // Cat C (Pattern validations, survival rates)
  knowledgeReliability: number;  // Cat D (Relational graph consistency, orphan ratios)
  twinAccuracy: number;         // Cat E (DNA profiles, preference matches)
  simulationScore: number;      // Cat F (Opportunity recall and forecast accuracy)
  executionReadiness: number;   // Cat G (Queue locks, approval ratios, simulation success)
  ceoReadiness: number;         // Cat H (Overall readiness consolidation checks)
  realityValidation: number;    // Cat I (Module 23 Patch G reality validation index score)
  causalIntelligence?: number;  // Cat J (Module 24 Causal Intelligence Validation index score)
  autonomousPlanning?: number;  // Cat K (Module 25 Autonomous Planning Validation index score)
  executiveGovernance?: number; // Cat L (Module 26 Executive Governance Index score)
  strategicDoctrine?: number;   // Cat M (Module 26 Patch B Strategic Doctrine Validation score)
  strategicPolicy?: number;     // Cat N (Module 26 Patch C Strategic Policy Validation score)
  strategicPortfolio?: number;  // Cat O (Module 26 Patch D Strategic Portfolio Governance score)
  executiveMemory?: number;     // Cat P (Module 27 Executive Memory Validation score)
}

export interface CeoFailureReason {
  id: string;
  category: string;
  title: string;
  reason: string;
  thresholdScore: number;
  actualScore: number;
  critical: boolean;
}

export interface CeoCertificationRun {
  runId: string;
  timestamp: string;
  triggeredBy: 'automatic_watchdog' | 'manual_audit';
  score: number;
  status: 'passed' | 'failed';
}

export interface CeoCertificationReport {
  certId: string;
  timestamp: string;
  overallScore: number;
  certificationLevel: CertificationLevel;
  status: 'passed' | 'failed';
  metrics: AuditScoreMatrix;
  confidence: number;   // 0-100% (confidence in the audit accuracy based on sample sizes)
  freshness: number;    // 0-100% (based on elapsed hours since stats changed)
  drift: number;        // 0-100% (variance from previous audit runs)
  riskIndex: number;    // 0-100% (calculated risk index of releasing autopilot)
  failures: CeoFailureReason[];
  gapsToNextLevel: string[];
  effortToCloseGaps: string; // text breakdown of hours / scope per level
}

export interface CeoCertificationHistoryLog {
  date: string;
  score: number;
  level: CertificationLevel;
  status: 'passed' | 'failed';
}

export interface CeoCertificationDB {
  ceo_certifications: CeoCertificationReport[];
  ceo_certification_runs: CeoCertificationRun[];
  ceo_certification_scores: number[];
  ceo_certification_failures: CeoFailureReason[];
  ceo_certification_history: CeoCertificationHistoryLog[];
  lastWatchdogRun: string | null;
}
