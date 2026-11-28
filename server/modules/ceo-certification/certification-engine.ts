import { validateSubsystems } from './certification-validator.js';
import { evaluateCertification } from './certification-score.js';
import { getCertificationDB, saveCertificationDB } from './certification-db.js';
import { CeoCertificationReport, CeoCertificationRun, CeoCertificationHistoryLog } from './certification-types.js';

/**
 * runCertificationAudit
 * Compiles real-time metrics across all modules and registers a new certification audit result in the system DB.
 */
export function runCertificationAudit(triggeredBy: 'automatic_watchdog' | 'manual_audit'): CeoCertificationReport {
  const db = getCertificationDB();

  // 1. Fetch live metrics across A-H Categories
  const metrics = validateSubsystems();

  // 2. Compute certification metrics using Master Certification Formula & Automatic failures thresholds
  const report = evaluateCertification(metrics);

  // 3. Store results in local database collections
  db.ceo_certifications.unshift(report);
  if (db.ceo_certifications.length > 50) {
    db.ceo_certifications.pop(); // keep history bounded
  }

  // Record separate runs log
  const runRecord: CeoCertificationRun = {
    runId: `run-${Date.now()}`,
    timestamp: report.timestamp,
    triggeredBy,
    score: report.overallScore,
    status: report.status
  };
  db.ceo_certification_runs.unshift(runRecord);
  if (db.ceo_certification_runs.length > 100) {
    db.ceo_certification_runs.pop();
  }

  // Record historical scores for quick trend chart lookup
  db.ceo_certification_scores.unshift(report.overallScore);
  if (db.ceo_certification_scores.length > 50) {
    db.ceo_certification_scores.pop();
  }

  // Update actively reported failures list
  db.ceo_certification_failures = report.failures;

  // Record timeline history logs
  const historyLog: CeoCertificationHistoryLog = {
    date: new Date(report.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    score: report.overallScore,
    level: report.certificationLevel,
    status: report.status
  };
  db.ceo_certification_history.unshift(historyLog);
  if (db.ceo_certification_history.length > 50) {
    db.ceo_certification_history.pop();
  }

  saveCertificationDB(db);

  return report;
}
