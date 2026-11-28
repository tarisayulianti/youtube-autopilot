import { getCertificationDB } from './certification-db.js';
import { CeoCertificationHistoryLog, CeoCertificationReport } from './certification-types.js';

export interface CertificationRegressionAnalysis {
  hasRegression: boolean;
  scoreDifference: number;
  message: string;
}

/**
 * Retrieves list of past certification runs
 */
export function getCertificationHistory(): CeoCertificationHistoryLog[] {
  const db = getCertificationDB();
  return db.ceo_certification_history || [];
}

/**
 * Analyzes regression between the latest report and the previous report
 */
export function analyzePerformanceRegression(): CertificationRegressionAnalysis {
  const db = getCertificationDB();
  const certs = db.ceo_certifications || [];
  
  if (certs.length < 2) {
    return {
      hasRegression: false,
      scoreDifference: 0,
      message: "Incomplete sample size for comparative regression analysis."
    };
  }

  const current = certs[0];
  const previous = certs[1];
  // SISA 2c: skor null = belum terukur — regresi tidak dapat dihitung.
  if (current.overallScore === null || previous.overallScore === null) {
    return {
      hasRegression: false,
      scoreDifference: 0,
      message: "Belum dapat dibandingkan — skor sertifikasi belum terukur."
    };
  }
  const diff = current.overallScore - previous.overallScore;

  if (diff < 0) {
    return {
      hasRegression: true,
      scoreDifference: Math.abs(diff),
      message: `System performance has regressed by ${Math.abs(diff)} points compared to the last audit run. Check Category reviews.`
    };
  }

  return {
    hasRegression: false,
    scoreDifference: diff,
    message: `System continues stable growth index (diff: +${diff} points from previous audit cycle).`
  };
}
