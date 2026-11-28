import { updateContentFactoryJob, addJobHistory, getContentFactoryJobById, ContentFactoryJob } from './factory-db.js';
import { analyzeTrend } from './trend-engine.js';
import { researchTopic } from './research-engine.js';
import { generateIdea } from './idea-engine.js';
import { generateScript } from './script-engine.js';
import { optimizeSEO } from './seo-engine.js';
import { generateThumbnailPrompt } from './thumbnail-engine.js';
import { generateVoiceScript } from './voice-engine.js';
import { generateSubtitleDraft } from './subtitle-engine.js';
import { generateRenderManifest } from './manifest-engine.js';
import { processContentFactoryJobCandidate } from '../decision-engine/decision-engine.js';
import { enqueueTask } from '../youtube/queue-db.js';
import { generateMediaAssetsForJob } from '../media-assets/asset-engine.js';

/**
 * Executes the entire AI Content Factory pipeline asynchronously.
 * Orchestrates all 9 modular engines sequentially, tracking progress,
 * history audits, and pushing into the Publishing Queue upon completion.
 */
export async function executeContentFactoryPipeline(jobId: string): Promise<void> {
  const startTime = Date.now();
  const job = getContentFactoryJobById(jobId);
  if (!job) return;

  // Mark job as running
  updateContentFactoryJob(jobId, {
    status: 'RUNNING',
    progress: 5,
    currentStage: 'INITIALIZATION',
    duration: 0
  });
  addJobHistory(jobId, 'INITIALIZATION', 'RUNNING', 'AI Content Factory pipeline execution started.');

  try {
    const topicHint = job.input.topicHint || 'Tech Trends';
    const targetKeywords = job.input.targetKeywords || [];

    // STAGE 1: Trend Analysis
    updateContentFactoryJob(jobId, { currentStage: 'TREND_ANALYSIS', progress: 11, duration: Date.now() - startTime });
    addJobHistory(jobId, 'TREND_ANALYSIS', 'RUNNING', `Initiating trend discovery for theme: "${topicHint}"`);
    const trendResult = await analyzeTrend(topicHint, targetKeywords);
    updateContentFactoryJob(jobId, {
      output: { ...getContentFactoryJobById(jobId)!.output, trendResult },
      duration: Date.now() - startTime
    });
    addJobHistory(jobId, 'TREND_ANALYSIS', 'SUCCESS', `Trend analysis finished with score: ${trendResult.trendingScore}`);

    // STAGE 2: Topic Research
    updateContentFactoryJob(jobId, { currentStage: 'TOPIC_RESEARCH', progress: 22, duration: Date.now() - startTime });
    addJobHistory(jobId, 'TOPIC_RESEARCH', 'RUNNING', 'Analyzing user queries, market benchmarks, and gap indicators.');
    const researchResult = await researchTopic(topicHint, trendResult);
    updateContentFactoryJob(jobId, {
      output: { ...getContentFactoryJobById(jobId)!.output, researchResult },
      duration: Date.now() - startTime
    });
    addJobHistory(jobId, 'TOPIC_RESEARCH', 'SUCCESS', 'Topic research summarized successfully.');

    // STAGE 3: Content Idea Generation
    updateContentFactoryJob(jobId, { currentStage: 'CONTENT_IDEA', progress: 33, duration: Date.now() - startTime });
    addJobHistory(jobId, 'CONTENT_IDEA', 'RUNNING', 'Brainstorming viral video angles and high-CTR titles.');
    const ideaResult = await generateIdea(topicHint, researchResult);
    updateContentFactoryJob(jobId, {
      output: { ...getContentFactoryJobById(jobId)!.output, ideaResult },
      duration: Date.now() - startTime
    });
    addJobHistory(jobId, 'CONTENT_IDEA', 'SUCCESS', `Resolved primary high-CTR video title: "${ideaResult.videoTitle}"`);

    // STAGE 4: Script Generation
    updateContentFactoryJob(jobId, { currentStage: 'SCRIPT_GENERATION', progress: 44, duration: Date.now() - startTime });
    addJobHistory(jobId, 'SCRIPT_GENERATION', 'RUNNING', 'Drafting video script dialogue, visual cues, and section structures.');
    const scriptResult = await generateScript(topicHint, researchResult, ideaResult);
    updateContentFactoryJob(jobId, {
      output: { ...getContentFactoryJobById(jobId)!.output, scriptResult },
      duration: Date.now() - startTime
    });
    addJobHistory(jobId, 'SCRIPT_GENERATION', 'SUCCESS', 'Fully structured video script generated successfully.');

    // STAGE 5: SEO Optimization
    updateContentFactoryJob(jobId, { currentStage: 'SEO_OPTIMIZATION', progress: 55, duration: Date.now() - startTime });
    addJobHistory(jobId, 'SEO_OPTIMIZATION', 'RUNNING', 'Optimizing long description metadata and discovering search tags.');
    const seoResult = await optimizeSEO(topicHint, ideaResult);
    updateContentFactoryJob(jobId, {
      output: { ...getContentFactoryJobById(jobId)!.output, seoResult },
      duration: Date.now() - startTime
    });
    addJobHistory(jobId, 'SEO_OPTIMIZATION', 'SUCCESS', `Generated optimized metadata containing ${seoResult.seoKeywords.length} tags and ${seoResult.hashtags.length} hashtags.`);

    // STAGE 6: Thumbnail Prompt Generation
    updateContentFactoryJob(jobId, { currentStage: 'THUMBNAIL_PROMPT', progress: 66, duration: Date.now() - startTime });
    addJobHistory(jobId, 'THUMBNAIL_PROMPT', 'RUNNING', 'Designing art direction concept prompt for thumbnail creators.');
    const thumbnailResult = await generateThumbnailPrompt(topicHint, ideaResult);
    updateContentFactoryJob(jobId, {
      output: { ...getContentFactoryJobById(jobId)!.output, thumbnailResult },
      duration: Date.now() - startTime
    });
    addJobHistory(jobId, 'THUMBNAIL_PROMPT', 'SUCCESS', 'Thumbnail prompt synthesized.');

    // STAGE 7: Voice Narration Script
    updateContentFactoryJob(jobId, { currentStage: 'VOICE_NARRATION', progress: 77, duration: Date.now() - startTime });
    addJobHistory(jobId, 'VOICE_NARRATION', 'RUNNING', 'Synthesizing voice cues, annotations, and vocal tempos.');
    const voiceResult = await generateVoiceScript(scriptResult);
    updateContentFactoryJob(jobId, {
      output: { ...getContentFactoryJobById(jobId)!.output, voiceResult },
      duration: Date.now() - startTime
    });
    addJobHistory(jobId, 'VOICE_NARRATION', 'SUCCESS', 'Voice narration sheet created.');

    // STAGE 8: Subtitle Draft
    updateContentFactoryJob(jobId, { currentStage: 'SUBTITLE_DRAFT', progress: 88, duration: Date.now() - startTime });
    addJobHistory(jobId, 'SUBTITLE_DRAFT', 'RUNNING', 'Formatting timeline subtitle track markers.');
    const subtitleResult = await generateSubtitleDraft(voiceResult);
    updateContentFactoryJob(jobId, {
      output: { ...getContentFactoryJobById(jobId)!.output, subtitleResult },
      duration: Date.now() - startTime
    });
    addJobHistory(jobId, 'SUBTITLE_DRAFT', 'SUCCESS', 'Synchronized subtitle markers constructed.');

    // STAGE 9: Render Manifest
    updateContentFactoryJob(jobId, { currentStage: 'RENDER_MANIFEST', progress: 92, duration: Date.now() - startTime });
    addJobHistory(jobId, 'RENDER_MANIFEST', 'RUNNING', 'Compiling the final structural assets render manifest.');
    const manifestResult = await generateRenderManifest(topicHint, seoResult, subtitleResult);
    updateContentFactoryJob(jobId, {
      output: { ...getContentFactoryJobById(jobId)!.output, manifestResult },
      duration: Date.now() - startTime
    });
    addJobHistory(jobId, 'RENDER_MANIFEST', 'SUCCESS', 'Production video rendering timeline manifest constructed.');

    // STAGE 10: Decision Intelligence Engine Evaluation
    updateContentFactoryJob(jobId, { currentStage: 'DECISION_EVALUATION', progress: 96, duration: Date.now() - startTime });
    addJobHistory(jobId, 'DECISION_EVALUATION', 'RUNNING', 'Evaluating candidate against AI Decision Intelligence Engine.');

    const currentJobState = getContentFactoryJobById(jobId)!;
    const decisionResult = await processContentFactoryJobCandidate(currentJobState);

    // K4 — processContentFactoryJobCandidate() kini bisa return null bila
    // riwayat video tidak cukup untuk evaluasi (perbaikan decision-engine).
    // Tanpa guard ini, akses decisionResult.status di bawah crash runtime.
    if (decisionResult === null) {
      addJobHistory(jobId, 'DECISION_EVALUATION', 'FAILED', 'Decision evaluation unavailable: insufficient video history for a prediction (need at least 3 videos with views > 0). Halting pipeline before Render.');
      updateContentFactoryJob(jobId, {
        status: 'FAILED',
        progress: 96,
        currentStage: 'DECISION_REJECTED',
        error: 'Decision evaluation unavailable: insufficient video history for a prediction.',
        duration: Date.now() - startTime
      });
      console.log(`[CONTENT FACTORY] Job ${jobId} halted: decision evaluation unavailable (insufficient data).`);
      return;
    }

    updateContentFactoryJob(jobId, {
      output: { ...getContentFactoryJobById(jobId)!.output, decisionResult },
      duration: Date.now() - startTime
    });

    if (decisionResult.status === 'REJECTED' || decisionResult.strategy.action === 'Should Reject') {
      addJobHistory(jobId, 'DECISION_EVALUATION', 'FAILED', `Candidate REJECTED by Decision Engine (Score: ${decisionResult.overallScore}/100). Halting pipeline before Render.`);
      updateContentFactoryJob(jobId, {
        status: 'FAILED',
        progress: 96,
        currentStage: 'DECISION_REJECTED',
        error: `Rejected by Decision Intelligence Engine (Score: ${decisionResult.overallScore}/100).`,
        duration: Date.now() - startTime
      });
      console.log(`[CONTENT FACTORY] Job ${jobId} REJECTED by Decision Engine. Halting execution.`);
      return;
    }

    addJobHistory(jobId, 'DECISION_EVALUATION', 'SUCCESS', `Candidate APPROVED by Decision Engine (Score: ${decisionResult.overallScore}/100, Action: ${decisionResult.strategy.action}).`);

    // Automatically compile media assets into Media Registry
    try {
      addJobHistory(jobId, 'MEDIA_ASSETS_GENERATION', 'RUNNING', 'Compiling media assets (Thumbnail, Voice narration, Subtitles) into Media Registry.');
      await generateMediaAssetsForJob(jobId);
      addJobHistory(jobId, 'MEDIA_ASSETS_GENERATION', 'SUCCESS', 'Media assets registered and ready for Video Render Engine.');
    } catch (assetErr: any) {
      console.warn(`[Content Factory Asset Generation Warning] Job ${jobId}:`, assetErr);
    }

    // PUSH TO PUBLISHING QUEUE
    updateContentFactoryJob(jobId, { currentStage: 'PUBLISHING_QUEUE_INTEGRATION', progress: 98, duration: Date.now() - startTime });
    addJobHistory(jobId, 'PUBLISHING_QUEUE_INTEGRATION', 'RUNNING', 'Injecting the finalized content asset into the Publishing Autopilot Queue.');
    
    // Automatically enqueue into existing publishing queue structure
    enqueueTask({
      channelId: job.input.channelId,
      taskType: 'publish_video',
      createdBy: 'AI Content Factory',
      payload: {
        title: ideaResult.videoTitle,
        description: seoResult.longDescription,
        tags: seoResult.seoKeywords,
        strategy: 'SIMULATION', // Integrates smoothly into default publishing pipeline
        category: '22',
        language: 'en',
        visibility: 'private',
        jobSourceId: jobId
      }
    });

    // Mark job as successful
    updateContentFactoryJob(jobId, {
      status: 'SUCCESS',
      progress: 100,
      currentStage: 'COMPLETED',
      duration: Date.now() - startTime
    });
    addJobHistory(jobId, 'COMPLETED', 'SUCCESS', 'AI Content Factory workflow compiled and pushed to publishing pipeline.');

  } catch (err: any) {
    console.error(`[Content Factory Pipeline Error] Job: ${jobId}`, err);
    updateContentFactoryJob(jobId, {
      status: 'FAILED',
      progress: job.progress, // maintain current progress on failure for retry optimization
      currentStage: job.currentStage,
      error: err.message || 'Workflow pipeline interrupted due to an unknown socket error.',
      duration: Date.now() - startTime
    });
    addJobHistory(jobId, job.currentStage, 'FAILED', `Error encountered: ${err.message || 'Execution error.'}`);
  }
}
