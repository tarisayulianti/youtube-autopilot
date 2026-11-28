import { getDB, saveDB } from '../../db.js';
import { 
  CEOReadinessDB, 
  CEOReadinessReport, 
  CeoMaturityHistoryLog,
  FailureAnalytic,
  CEORecommendation
} from './readiness-types.js';

export function getReadinessDB(): CEOReadinessDB {
  const db = getDB() as any;
  if (!db.ceo_readiness_reports) {
    db.ceo_readiness_reports = [];
  }
  if (!db.ceo_readiness_history) {
    db.ceo_readiness_history = [];
  }
  if (!db.ceo_readiness_scores) {
    db.ceo_readiness_scores = [];
  }
  if (!db.ceo_readiness_failures) {
    db.ceo_readiness_failures = [];
  }
  if (!db.ceo_readiness_recommendations) {
    db.ceo_readiness_recommendations = [];
  }
  return {
    ceo_readiness_reports: db.ceo_readiness_reports,
    ceo_readiness_history: db.ceo_readiness_history,
    ceo_readiness_scores: db.ceo_readiness_scores,
    ceo_readiness_failures: db.ceo_readiness_failures,
    ceo_readiness_recommendations: db.ceo_readiness_recommendations
  };
}

export function saveReadinessDB(data: Partial<CEOReadinessDB>): void {
  const db = getDB() as any;
  if (data.ceo_readiness_reports) db.ceo_readiness_reports = data.ceo_readiness_reports;
  if (data.ceo_readiness_history) db.ceo_readiness_history = data.ceo_readiness_history;
  if (data.ceo_readiness_scores) db.ceo_readiness_scores = data.ceo_readiness_scores;
  if (data.ceo_readiness_failures) db.ceo_readiness_failures = data.ceo_readiness_failures;
  if (data.ceo_readiness_recommendations) db.ceo_readiness_recommendations = data.ceo_readiness_recommendations;
  saveDB(db);
}
