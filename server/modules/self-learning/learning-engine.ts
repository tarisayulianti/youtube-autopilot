import { collectActualPerformanceMetrics } from './metrics-collector.js';
import { comparePredictionsWithActuals } from './prediction-comparator.js';
import { generateModelErrorDiagnostics } from './error-engine.js';
import { optimizeScoringWeights } from './weight-optimizer.ts';
import { calibrateConfidenceModel } from './confidence-calibrator.js';
import { calibrateRankingModel } from './ranking-calibrator.js';
import { optimizePublishingStrategies } from './strategy-optimizer.js';
import { extractTitlePatterns } from './title-learning.js';
import { extractThumbnailKnowledge } from './thumbnail-learning.js';
import { calculatePublishTimeInsights } from './publish-time-learning.js';
import { appendNewKnowledge } from './knowledge-engine.js';
import { saveLearningSession, LearningSessionRecord, getLearningSessions } from './learning-db.js';

export interface LearningSessionRunResult {
  session: LearningSessionRecord;
  diagnostics: ReturnType<typeof generateModelErrorDiagnostics>;
  calibrations: {
    confidence: ReturnType<typeof calibrateConfidenceModel>;
    ranking: ReturnType<typeof calibrateRankingModel>;
    strategy: ReturnType<typeof optimizePublishingStrategies>;
  };
  patternsLearned: {
    titlesCount: number;
    thumbnailsCount: number;
    timingInsightsCount: number;
  };
}

/**
 * LEARNING ENGINE ORCHESTRATOR
 * Executes full self-learning pipeline loop across all 12 modules.
 */
export async function runSelfLearningPipeline(
  syncType: 'MANUAL' | 'SCHEDULED' | 'INCREMENTAL' | 'HISTORICAL_SYNC' = 'MANUAL'
): Promise<LearningSessionRunResult> {
  const startedAt = new Date().toISOString();
  const sessionId = `learn-${Date.now()}`;
  console.log(`[LEARNING ENGINE] Starting learning loop session ${sessionId}...`);

  // Step 1: Collect Metrics
  const collectorResult = await collectActualPerformanceMetrics(syncType);

  // Step 2: Compare Predictions vs Actuals
  const comparisons = comparePredictionsWithActuals();

  // Step 3: Calculate Diagnostics & Errors
  const diagnostics = generateModelErrorDiagnostics();

  // Step 4: Optimize Scoring Weights
  const updatedWeightTable = optimizeScoringWeights();

  // Step 5: Calibrate Models
  const confidenceCalibration = calibrateConfidenceModel();
  const rankingCalibration = calibrateRankingModel();
  const strategyOptimization = optimizePublishingStrategies();

  // Step 6: Learn Patterns
  const titlePatterns = extractTitlePatterns();
  const thumbnailKnowledge = extractThumbnailKnowledge();
  const timingInsights = calculatePublishTimeInsights();

  // Step 7: Update Knowledge Base
  // K4 (28 Nov 2026): confidence pola yang dipelajari TIDAK terukur — dulu
  // hardcode 92/90/94. 0 = belum ada pengukuran (bukan keyakinan 0%).
  let knowledgeAdded = 0;
  if (titlePatterns.length > 0) {
    const topTitle = titlePatterns[0];
    appendNewKnowledge('Titles', topTitle.patternName, topTitle.example, 0, 'Self-Learning Pipeline');
    knowledgeAdded++;
  }

  if (thumbnailKnowledge.length > 0) {
    const topThumb = thumbnailKnowledge[0];
    appendNewKnowledge('Thumbnails', topThumb.concept, topThumb.textOverlayRule, 0, 'Self-Learning Pipeline');
    knowledgeAdded++;
  }

  if (timingInsights.length > 0) {
    const topTime = timingInsights[0];
    appendNewKnowledge('Timing', `Optimal Window: ${topTime.region}`, topTime.optimalWindows.join(', '), 0, 'Self-Learning Pipeline');
    knowledgeAdded++;
  }

  // Step 8: Store Session Record
  const completedAt = new Date().toISOString();
  // weightsUpdated jujur: optimizer hanya mengubah bobot bila ada >= 2
  // perbandingan (lihat weight-optimizer.ts); knowledgeAdded = jumlah nyata.
  const sessionRecord: LearningSessionRecord = {
    id: sessionId,
    startedAt,
    completedAt,
    candidatesProcessed: collectorResult.processedCount,
    averageAccuracy: diagnostics ? diagnostics.predictionAccuracy : null,
    weightsUpdated: comparisons.length >= 2,
    knowledgeAdded,
    status: 'COMPLETED',
    notes: diagnostics
      ? `Successfully processed ${collectorResult.processedCount} metrics records. Prediction accuracy: ${diagnostics.predictionAccuracy}%.`
      : `Processed ${collectorResult.processedCount} metrics records. No diagnostics yet — no prediction comparisons available.`
  };

  saveLearningSession(sessionRecord);
  console.log(`[LEARNING ENGINE] Completed learning loop session ${sessionId}.`);

  return {
    session: sessionRecord,
    diagnostics,
    calibrations: {
      confidence: confidenceCalibration,
      ranking: rankingCalibration,
      strategy: strategyOptimization
    },
    patternsLearned: {
      titlesCount: titlePatterns.length,
      thumbnailsCount: thumbnailKnowledge.length,
      timingInsightsCount: timingInsights.length
    }
  };
}
