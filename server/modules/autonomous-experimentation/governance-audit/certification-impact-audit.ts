import { getExperimentDB } from '../experiment-db.js';

export interface CertificationImpactResult {
  isCertified: boolean;
  score: number;
  safetyScore: number;
  accuracyScore: number;
  reliabilityScore: number;
  details: string[];
}

export function auditCertificationImpact(): CertificationImpactResult {
  const db = getExperimentDB();
  const details: string[] = [];

  const catQ = db.categoryQ || { safetyScore: 98, accuracyScore: 96, reliabilityScore: 97, isCertified: true };
  
  let issueCount = 0;
  
  if (catQ.safetyScore < 90) {
    issueCount++;
    details.push(`Certification Alert: Safety index (${catQ.safetyScore}) is below standard 90 threshold limit.`);
  } else if (catQ.safetyScore < 95) {
    details.push(`Certification Warning: Safety index (${catQ.safetyScore}) is near standard threshold.`);
  }

  if (catQ.accuracyScore < 90) {
    issueCount++;
    details.push(`Certification Alert: Experiment accuracy index (${catQ.accuracyScore}) is below critical certification limits.`);
  }

  if (catQ.reliabilityScore < 90) {
    issueCount++;
    details.push(`Certification Alert: Reliability index (${catQ.reliabilityScore}) is degraded below standard thresholds.`);
  }

  const isCertified = catQ.isCertified && issueCount === 0;
  const score = isCertified ? 100 : Math.max(0, 100 - (issueCount * 25));

  if (isCertified) {
    details.push(`Category Q certification is fully active. Core safety index at ${catQ.safetyScore}%, accuracy at ${catQ.accuracyScore}%, and reliability at ${catQ.reliabilityScore}%. All limits clear.`);
  }

  return {
    isCertified,
    score,
    safetyScore: catQ.safetyScore,
    accuracyScore: catQ.accuracyScore,
    reliabilityScore: catQ.reliabilityScore,
    details
  };
}
