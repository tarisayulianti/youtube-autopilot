import { getDB, saveDB } from '../../db.js';
import { CeoCertificationDB, CeoCertificationReport, CeoCertificationRun, CeoFailureReason, CeoCertificationHistoryLog } from './certification-types.js';

export function getCertificationDB(): CeoCertificationDB {
  const db = getDB() as any;
  if (!db.ceo_certifications) {
    db.ceo_certifications = [];
  }
  if (!db.ceo_certification_runs) {
    db.ceo_certification_runs = [];
  }
  if (!db.ceo_certification_scores) {
    db.ceo_certification_scores = [];
  }
  if (!db.ceo_certification_failures) {
    db.ceo_certification_failures = [];
  }
  if (!db.ceo_certification_history) {
    db.ceo_certification_history = [];
  }
  if (db.lastWatchdogRun === undefined) {
    db.lastWatchdogRun = null;
  }
  return {
    ceo_certifications: db.ceo_certifications,
    ceo_certification_runs: db.ceo_certification_runs,
    ceo_certification_scores: db.ceo_certification_scores,
    ceo_certification_failures: db.ceo_certification_failures,
    ceo_certification_history: db.ceo_certification_history,
    lastWatchdogRun: db.lastWatchdogRun
  };
}

export function saveCertificationDB(data: Partial<CeoCertificationDB>): void {
  const db = getDB() as any;
  if (data.ceo_certifications !== undefined) db.ceo_certifications = data.ceo_certifications;
  if (data.ceo_certification_runs !== undefined) db.ceo_certification_runs = data.ceo_certification_runs;
  if (data.ceo_certification_scores !== undefined) db.ceo_certification_scores = data.ceo_certification_scores;
  if (data.ceo_certification_failures !== undefined) db.ceo_certification_failures = data.ceo_certification_failures;
  if (data.ceo_certification_history !== undefined) db.ceo_certification_history = data.ceo_certification_history;
  if (data.lastWatchdogRun !== undefined) db.lastWatchdogRun = data.lastWatchdogRun;
  saveDB(db);
}
