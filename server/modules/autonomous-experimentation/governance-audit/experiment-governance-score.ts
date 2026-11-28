import { auditDoctrineCompliance } from './doctrine-compliance-audit.js';
import { auditPolicyCompliance } from './policy-compliance-audit.js';
import { auditPortfolioCompliance } from './portfolio-compliance-audit.js';
import { auditMemoryImpact } from './memory-impact-audit.js';
import { auditCertificationImpact } from './certification-impact-audit.js';
import { auditRiskMatrix } from './experiment-risk-matrix.js';

export interface GovernanceScoreReport {
  compositeScore: number | null; // null bila salah satu komponen belum terukur
  isPassing: boolean | null; // null bila komposit null
  breakdown: {
    doctrine: number;
    policy: number;
    portfolio: number | null;
    memory: number;
    certification: number;
    risk: number;
  };
  details: string[];
}

export function calculateExperimentGovernanceScore(): GovernanceScoreReport {
  const doctrine = auditDoctrineCompliance();
  const policy = auditPolicyCompliance();
  const portfolio = auditPortfolioCompliance();
  const memory = auditMemoryImpact();
  const certification = auditCertificationImpact();
  const risk = auditRiskMatrix();

  const details: string[] = [];

  // Weighted score calculation
  // HONESTY: dulu skor portofolio selalu 100 bila tidak ada eksperimen
  // berjalan, sehingga komposit ikut terangkat. Bila portofolio belum
  // terukur, komposit = null (bukan dirata-rata diam-diam).
  const weightedScore: number | null = portfolio.score === null ? null : Math.round(
    (doctrine.score * 0.15) +
    (policy.score * 0.20) +
    (portfolio.score * 0.15) +
    (memory.score * 0.20) +
    (certification.score * 0.15) +
    (risk.score * 0.15)
  );

  const isPassing: boolean | null = weightedScore === null ? null : weightedScore >= 95;

  if (weightedScore === null) {
    details.push("Composite Governance Score belum terukur: tidak ada data portofolio (tidak ada eksperimen berjalan).");
  } else if (isPassing) {
    details.push(`Composite Governance Score verified at ${weightedScore} PTS (Passes compliance threshold of >= 95).`);
  } else {
    details.push(`Compliance Failure: Composite Score (${weightedScore} PTS) is below required standard threshold of 95.`);
  }

  // Aggregate major details/alerts
  let totalWarnings = 0;
  [doctrine, policy, portfolio, memory, certification, risk].forEach(audit => {
    audit.details.forEach(line => {
      if (line.includes("Violation") || line.includes("Error") || line.includes("Alert")) {
        totalWarnings++;
        details.push(`[CRITICAL] ${line}`);
      }
    });
  });

  if (totalWarnings === 0) {
    details.push("Zero active compliance warnings or structural violations flagged across all levels.");
  }

  return {
    compositeScore: weightedScore,
    isPassing,
    breakdown: {
      doctrine: doctrine.score,
      policy: policy.score,
      portfolio: portfolio.score,
      memory: memory.score,
      certification: certification.score,
      risk: risk.score
    },
    details
  };
}
