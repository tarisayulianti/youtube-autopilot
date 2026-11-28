import { seedInitialDecisionMemories } from './decision-memory.js';
import { seedInitialExperienceMemories } from './experience-memory.js';
import { seedInitialKnowledge } from './knowledge-engine.js';
import { runPatternMiningEngine } from './pattern-mining.js';
import { seedInitialPublishingMemories } from './publishing-memory.js';
import { 
  getDecisionMemories, 
  getExperienceMemories, 
  getKnowledgeMemories, 
  getPatternMemories, 
  getPublishingMemories,
  getBusinessMemories
} from './memory-db.js';
import { answerCEOMemoryQuery } from './memory-search.js';
import { getMemoryEngineHealth } from './memory-health.js';

export interface CompleteMemoryDashboardData {
  analyzedAt: string;
  telemetry: ReturnType<typeof getMemoryEngineHealth>;
  summary: {
    totalKnowledgeObjects: number;
    totalPatternsDiscovered: number;
    totalExperiencesRecorded: number;
    totalDecisionsArchived: number;
    totalVideosInHistory: number;
    overallMemoryHealthScore: number;
  };
  knowledgeObjects: ReturnType<typeof getKnowledgeMemories>;
  patterns: ReturnType<typeof getPatternMemories>;
  experiences: ReturnType<typeof getExperienceMemories>;
  decisions: ReturnType<typeof getDecisionMemories>;
  publishingHistory: ReturnType<typeof getPublishingMemories>;
  topQueries: {
    bestStrategy: ReturnType<typeof answerCEOMemoryQuery>;
    worstDecision: ReturnType<typeof answerCEOMemoryQuery>;
    highestCTRTitle: ReturnType<typeof answerCEOMemoryQuery>;
    highestRevenueNiche: ReturnType<typeof answerCEOMemoryQuery>;
    bestUploadSchedule: ReturnType<typeof answerCEOMemoryQuery>;
    bestThumbnailPattern: ReturnType<typeof answerCEOMemoryQuery>;
    highestRPMAudience: ReturnType<typeof answerCEOMemoryQuery>;
    mostProfitableCategory: ReturnType<typeof answerCEOMemoryQuery>;
  };
}

export function initializeAndRunMemoryEngine(): CompleteMemoryDashboardData {
  console.log('[INFO] Initializing Autonomous CEO Memory Engine...');
  const startTime = Date.now();

  // Ensure seeds & pattern mining are active
  seedInitialDecisionMemories();
  seedInitialExperienceMemories();
  seedInitialKnowledge();
  runPatternMiningEngine();
  seedInitialPublishingMemories();

  const telemetry = getMemoryEngineHealth();
  const knowledgeObjects = getKnowledgeMemories();
  const patterns = getPatternMemories();
  const experiences = getExperienceMemories();
  const decisions = getDecisionMemories();
  const publishingHistory = getPublishingMemories();

  const topQueries = {
    bestStrategy: answerCEOMemoryQuery('best_performing_strategy'),
    worstDecision: answerCEOMemoryQuery('worst_strategic_decision'),
    highestCTRTitle: answerCEOMemoryQuery('highest_ctr_title'),
    highestRevenueNiche: answerCEOMemoryQuery('highest_revenue_niche'),
    bestUploadSchedule: answerCEOMemoryQuery('best_upload_schedule'),
    bestThumbnailPattern: answerCEOMemoryQuery('best_thumbnail_pattern'),
    highestRPMAudience: answerCEOMemoryQuery('highest_rpm_audience'),
    mostProfitableCategory: answerCEOMemoryQuery('most_profitable_category')
  };

  const durationMs = Date.now() - startTime;
  console.log(`[SUCCESS] Memory Engine Pipeline Completed in ${durationMs}ms. Total Memory Objects: ${telemetry.totalMemoryEntries}`);

  return {
    analyzedAt: new Date().toISOString(),
    telemetry,
    summary: {
      totalKnowledgeObjects: knowledgeObjects.length,
      totalPatternsDiscovered: patterns.length,
      totalExperiencesRecorded: experiences.length,
      totalDecisionsArchived: decisions.length,
      totalVideosInHistory: publishingHistory.length,
      overallMemoryHealthScore: 98
    },
    knowledgeObjects,
    patterns,
    experiences,
    decisions,
    publishingHistory,
    topQueries
  };
}
