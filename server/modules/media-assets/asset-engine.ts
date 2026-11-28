import { getContentFactoryJobById } from '../content-factory/factory-db.js';
import { renderThumbnail } from './thumbnail-renderer.js';
import { renderVoice } from './voice-renderer.js';
import { renderSubtitles } from './subtitle-renderer.js';
import { createMediaAsset, MediaAsset, getMediaAssets } from './asset-storage.js';

export interface MediaGenerationResult {
  thumbnail?: MediaAsset;
  voice?: MediaAsset;
  subtitle?: MediaAsset;
}

/**
 * Triggers the complete media generation pipeline for a specific Content Factory Job.
 * Pulls textual conceptual assets, processes them into high-fidelity renderable media
 * assets, and registers them inside the persistent Media Registry.
 */
export async function generateMediaAssetsForJob(jobId: string): Promise<MediaGenerationResult> {
  const job = getContentFactoryJobById(jobId);
  if (!job) {
    throw new Error(`Content Factory Job with ID ${jobId} not found.`);
  }

  const result: MediaGenerationResult = {};

  // 1. Compile Thumbnail Asset
  if (job.output.thumbnailResult?.thumbnailPrompt) {
    const renderedThumb = await renderThumbnail({
      prompt: job.output.thumbnailResult.thumbnailPrompt,
      title: job.output.ideaResult?.videoTitle || job.input.topicHint,
      topic: job.input.topicHint
    });

    result.thumbnail = createMediaAsset({
      assetId: renderedThumb.assetId,
      assetType: 'THUMBNAIL',
      ownerJob: jobId,
      storagePath: renderedThumb.storagePath,
      provider: renderedThumb.provider,
      status: renderedThumb.status,
      generationTime: renderedThumb.generationTime,
      metadata: {
        resolution: renderedThumb.resolution,
        title: job.output.ideaResult?.videoTitle || job.input.topicHint,
        topic: job.input.topicHint
      }
    });
  }

  // 2. Compile Voice Asset
  if (job.output.voiceResult?.voiceScript) {
    const renderedVoice = await renderVoice({
      voiceScript: job.output.voiceResult.voiceScript,
      voiceProfile: 'Nate (Professional Tech)',
      language: 'en-US'
    });

    result.voice = createMediaAsset({
      assetId: renderedVoice.assetId,
      assetType: 'VOICE',
      ownerJob: jobId,
      storagePath: renderedVoice.storagePath,
      provider: renderedVoice.provider,
      status: renderedVoice.status,
      generationTime: renderedVoice.generationTime,
      metadata: {
        duration: renderedVoice.duration,
        voiceProfile: renderedVoice.voiceProfile,
        language: renderedVoice.language
      }
    });
  }

  // 3. Compile Subtitles Asset
  if (job.output.subtitleResult?.subtitleDraft) {
    const wordCount = job.output.subtitleResult.subtitleDraft.split(/\s+/).filter(Boolean).length;
    // Estimated natural duration based on script (~2.3 words/sec) or fallback to 30s
    const estimatedDuration = Math.max(10, Math.round(wordCount / 2.3));

    const renderedSubs = await renderSubtitles({
      subtitleDraft: job.output.subtitleResult.subtitleDraft,
      language: 'en-US',
      duration: estimatedDuration
    });

    result.subtitle = createMediaAsset({
      assetId: renderedSubs.assetId,
      assetType: 'SUBTITLE',
      ownerJob: jobId,
      storagePath: renderedSubs.storagePath,
      provider: 'Autopilot Sync Engine',
      status: renderedSubs.status,
      generationTime: renderedSubs.generationTime,
      metadata: {
        language: renderedSubs.language,
        cueCount: renderedSubs.cueCount,
        duration: renderedSubs.duration,
        srtContent: renderedSubs.srtContent,
        vttContent: renderedSubs.vttContent
      }
    });
  }

  return result;
}

/**
 * Executes on-demand asset generation for an individual asset type or custom inputs.
 */
export async function generateCustomMediaAsset(params: {
  assetType: 'THUMBNAIL' | 'VOICE' | 'SUBTITLE';
  ownerJob?: string;
  prompt?: string;
  title?: string;
  content?: string; // script or draft
  provider?: string;
  voiceProfile?: string;
  language?: string;
}): Promise<MediaAsset> {
  const jobId = params.ownerJob || `cfjob-manual-${Date.now()}`;
  
  if (params.assetType === 'THUMBNAIL') {
    const prompt = params.prompt || "Minimalist gradient with glowing typography";
    const rendered = await renderThumbnail({
      prompt: prompt,
      title: params.title || "Custom Media Asset Publication",
      provider: params.provider || "Gemini Imagen 3"
    });

    return createMediaAsset({
      assetId: rendered.assetId,
      assetType: 'THUMBNAIL',
      ownerJob: jobId,
      storagePath: rendered.storagePath,
      provider: rendered.provider,
      status: rendered.status,
      generationTime: rendered.generationTime,
      metadata: {
        resolution: rendered.resolution,
        title: params.title || "Custom Media Asset Publication"
      }
    });
  } else if (params.assetType === 'VOICE') {
    const script = params.content || "Welcome to the future of automated tech content production pipelines.";
    const rendered = await renderVoice({
      voiceScript: script,
      voiceProfile: params.voiceProfile || "Rachel (Warm Professional)",
      provider: params.provider || "ElevenLabs v2",
      language: params.language || "en-US"
    });

    return createMediaAsset({
      assetId: rendered.assetId,
      assetType: 'VOICE',
      ownerJob: jobId,
      storagePath: rendered.storagePath,
      provider: rendered.provider,
      status: rendered.status,
      generationTime: rendered.generationTime,
      metadata: {
        duration: rendered.duration,
        voiceProfile: rendered.voiceProfile,
        language: rendered.language
      }
    });
  } else {
    // SUBTITLE
    const draft = params.content || "Synchronized subtitles formatting engine activated.";
    const rendered = await renderSubtitles({
      subtitleDraft: draft,
      language: params.language || "en-US"
    });

    return createMediaAsset({
      assetId: rendered.assetId,
      assetType: 'SUBTITLE',
      ownerJob: jobId,
      storagePath: rendered.storagePath,
      provider: 'Autopilot Sub Sync',
      status: rendered.status,
      generationTime: rendered.generationTime,
      metadata: {
        language: rendered.language,
        cueCount: rendered.cueCount,
        duration: rendered.duration,
        srtContent: rendered.srtContent,
        vttContent: rendered.vttContent
      }
    });
  }
}
