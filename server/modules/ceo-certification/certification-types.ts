export type CertificationLevel = 'LEVEL 0' | 'LEVEL 1' | 'LEVEL 2' | 'LEVEL 3' | 'LEVEL 4' | 'LEVEL 5';

export interface AuditScoreMatrix {
  // SISA 2c: kategori A–I `number | null` — null = "belum ada data"
  // (DULU: 0, sehingga skor 0 tampil sebagai nilai terukur, memicu
  // failure palsu sekaligus menarik rata-rata berbobot ke bawah
  // seolah-olah sistem dinilai buruk — padahal belum dinilai sama
  // sekali). Rumus berbobot di certification-score.ts hanya memakai
  // kategori yang terukur (renormalisasi bobot) dan overallScore
  // menjadi null bila tidak satu pun kategori terukur.
  dataIntegrity: number | null;        // Cat A (Youtube API, Token refreshes, lock integrity, duplications)
  memoryQuality: number | null;        // Cat B (Embedding coverage, similarity precision, recall ratios)
  brainIntelligence: number | null;    // Cat C (Pattern validations, survival rates)
  knowledgeReliability: number | null;  // Cat D (Relational graph consistency, orphan ratios)
  twinAccuracy: number | null;         // Cat E (DNA profiles, preference matches)
  simulationScore: number | null;      // Cat F (Opportunity recall and forecast accuracy)
  executionReadiness: number | null;   // Cat G (Queue locks, approval ratios, simulation success)
  ceoReadiness: number | null;         // Cat H (Overall readiness consolidation checks)
  realityValidation: number | null;    // Cat I (Module 23 Patch G reality validation index score)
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
  // null = kategori belum terukur (bukan 0). Dashboard menampilkan "—".
  actualScore: number | null;
  critical: boolean;
}

export interface CeoCertificationRun {
  runId: string;
  timestamp: string;
  triggeredBy: 'automatic_watchdog' | 'manual_audit';
  score: number | null; // null bila tidak satu pun kategori terukur
  status: 'passed' | 'failed';
}

export interface CeoCertificationReport {
  certId: string;
  timestamp: string;
  overallScore: number | null; // null bila tidak satu pun kategori terukur
  certificationLevel: CertificationLevel;
  status: 'passed' | 'failed';
  metrics: AuditScoreMatrix;
  confidence: number;   // 0-100% (confidence in the audit accuracy based on sample sizes)
  freshness: number;    // 0-100% (based on elapsed hours since stats changed)
  drift: number | null; // null bila tidak ada skor sebelumnya yang terukur
  riskIndex: number | null; // null bila overallScore null (risiko tak dapat dihitung)
  failures: CeoFailureReason[];
  gapsToNextLevel: string[];
  effortToCloseGaps: string; // text breakdown of hours / scope per level
}

export interface CeoCertificationHistoryLog {
  date: string;
  score: number | null;
  level: CertificationLevel;
  status: 'passed' | 'failed';
}

export interface CeoCertificationDB {
  ceo_certifications: CeoCertificationReport[];
  ceo_certification_runs: CeoCertificationRun[];
  ceo_certification_scores: (number | null)[];
  ceo_certification_failures: CeoFailureReason[];
  ceo_certification_history: CeoCertificationHistoryLog[];
  lastWatchdogRun: string | null;
}
