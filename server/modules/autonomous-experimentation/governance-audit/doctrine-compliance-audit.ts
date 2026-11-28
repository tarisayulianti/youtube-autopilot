import { getExperimentDB } from '../experiment-db.js';

export interface DoctrineAuditResult {
  alignedCount: number;
  violationCount: number;
  score: number; // 0 - 100
  details: string[];
}

export function auditDoctrineCompliance(): DoctrineAuditResult {
  const db = getExperimentDB();
  const details: string[] = [];
  let alignedCount = 0;
  let violationCount = 0;

  // Check if each active/proposed experiment aligns with the constitutional principles (e.g., non-destructive, safe exploration)
  db.experiments.forEach(exp => {
    // Basic doctrine checks
    if (exp.riskScore > 75) {
      violationCount++;
      details.push(`Doctrine Violation [${exp.id}]: '${exp.name}' risk score exceeds maximum acceptable exploration levels. Risk level is a threat to brand safety.`);
    } else {
      alignedCount++;
    }

    // Constitutional compatibility check (e.g., target metric should be a growth metric, not high-risk variables)
    if (exp.targetMetric === 'ViewerEngagement' && exp.riskScore > 50) {
      violationCount++;
      details.push(`Doctrine Warning [${exp.id}]: Engagement-driven experiments carry high drift potential; closer human monitoring is advised.`);
    }
  });

  const total = alignedCount + violationCount;
  const score = total > 0 ? Math.round((alignedCount / total) * 100) : 100;

  if (violationCount === 0) {
    details.push("All active experiments are fully compatible with constitutional strategic doctrines.");
  }

  return {
    alignedCount,
    violationCount,
    score,
    details
  };
}
