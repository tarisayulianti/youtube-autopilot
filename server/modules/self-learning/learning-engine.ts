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
  if (titlePatterns.length > 0) {
    const topTitle = titlePatterns[0];
    appendNewKnowledge('Titles', topTitle.patternName, topTitle.example, 92, 'Self-Learning Pipeline');
  }

  if (thumbnailKnowledge.length > 0) {
    const topThumb = thumbnailKnowledge[0];
    appendNewKnowledge('Thumbnails', topThumb.concept, topThumb.textOverlayRule, 90, 'Self-Learning Pipeline');
  }

  if (timingInsights.length > 0) {
    const topTime = timingInsights[0];
    appendNewKnowledge('Timing', `Optimal Window: ${topTime.region}`, topTime.optimalWindows.join(', '), 94, 'Self-Learning Pipeline');
  }

  // Step 8: Store Session Record
  const completedAt = new Date().toISOString();
  const sessionRecord: LearningSessionRecord = {
    id: sessionId,
    startedAt,
    completedAt,
    candidatesProcessed: collectorResult.processedCount,
    averageAccuracy: diagnostics.predictionAccuracy,
    weightsUpdated: true,
    knowledgeAdded: 3,
    status: 'COMPLETED',
    notes: `Successfully processed ${collectorResult.processedCount} metrics records. Prediction accuracy: ${diagnostics.predictionAccuracy}%.`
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
