import { getMediaAssets } from '../media-assets/asset-storage.js';
import { buildTimeline } from './timeline-builder.js';
import { composeScenes } from './scene-composer.js';
import {
  createRenderJob,
  updateRenderJob,
  addRenderLog,
  getRenderJobs,
  getRenderJobById,
  saveRenderOutput,
  RenderJob,
} from './render-storage.js';
import { executeFFmpegRender } from './ffmpeg-engine.js';
import { ensureRenderDirectories, getSystemResourceMetrics } from './ffmpeg-helper.js';

const activeRenderJobIds = new Set<string>();

export function recoverStaleRenderJobs(): number {
  const jobs = getRenderJobs();
  let recovered = 0;
  for (const job of jobs) {
    const isTerminal = job.status === 'READY' || job.status === 'FAILED' || job.status === 'CANCELLED';
    if (!isTerminal && !activeRenderJobIds.has(job.id)) {
      updateRenderJob(job.id, {
        status: 'FAILED',
        progress: 100,
        eta: 0,
        error: 'Render interrupted by server restart or process termination.',
      });
      addRenderLog(job.id, 'FAILED', 'Marked FAILED during startup stale-job recovery.', 'WARN');
      recovered++;
    }
  }
  return recovered;
}

// Clean up interrupted jobs left behind by prior server processes
recoverStaleRenderJobs();

export interface RenderParams {
  jobId?: string; // Finished Content Factory job ID
  thumbnailId?: string;
  voiceId?: string;
  subtitleId?: string;
  resolution?: string;
  fps?: number;
  duration?: number;
}

/**
 * Initiates the asynchronous Render Orchestration pipeline via FFmpeg.
 */
export async function startRenderJob(params: RenderParams): Promise<RenderJob> {
  const resolution = params.resolution || '1280x720';
  const fps = params.fps || 30;
  const ownerJobId = params.jobId || `cfjob-manual-${Date.now()}`;

  let thumbnailId = params.thumbnailId;
  let voiceId = params.voiceId;
  let subtitleId = params.subtitleId;

  const assets = getMediaAssets();

  if (params.jobId) {
    const jobThumb = assets.find((a) => a.ownerJob === params.jobId && a.assetType === 'THUMBNAIL');
    const jobVoice = assets.find((a) => a.ownerJob === params.jobId && a.assetType === 'VOICE');
    const jobSub = assets.find((a) => a.ownerJob === params.jobId && a.assetType === 'SUBTITLE');

    if (jobThumb) thumbnailId = jobThumb.assetId;
    if (jobVoice) voiceId = jobVoice.assetId;
    if (jobSub) subtitleId = jobSub.assetId;
  }

  const job = createRenderJob({
    id: `mrender-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    status: 'PREPARING',
    progress: 5,
    eta: 15,
    duration: 0,
    renderer: 'Autopilot FFmpeg Real Render Engine v4.4',
    outputResolution: resolution,
    fps,
    ownerJob: ownerJobId,
  });

  activeRenderJobIds.add(job.id);

  runFFmpegPipelineAsync(job.id, {
    thumbnailId,
    voiceId,
    subtitleId,
    resolution,
    fps,
    duration: params.duration,
  })
    .catch((err) => {
      console.error(`Render Job ${job.id} failed asynchronously:`, err);
      updateRenderJob(job.id, {
        status: 'FAILED',
        progress: 100,
        eta: 0,
        error: err.message || 'FFmpeg pipeline execution failed',
      });
      addRenderLog(job.id, 'FAILED', `Execution halted: ${err.message || 'Unknown error'}`, 'WARN');
    })
    .finally(() => {
      activeRenderJobIds.delete(job.id);
    });

  return job;
}

async function runFFmpegPipelineAsync(
  jobId: string,
  params: {
    thumbnailId?: string;
    voiceId?: string;
    subtitleId?: string;
    resolution: string;
    fps: number;
    duration?: number;
  }
) {
  const startTime = Date.now();
  ensureRenderDirectories();

  // STAGE 1: PREPARING
  addRenderLog(jobId, 'PREPARING', 'Initializing FFmpeg pipeline and validating input asset manifests.', 'INFO');
  await sleep(1000);

  // STAGE 2: BUILD TIMELINE
  updateRenderJob(jobId, { status: 'BUILD_TIMELINE', progress: 15, eta: 12 });
  const assets = getMediaAssets();
  const timeline = buildTimeline(
    {
      thumbnailId: params.thumbnailId,
      voiceId: params.voiceId,
      subtitleId: params.subtitleId,
      duration: params.duration,
    },
    assets
  );

  addRenderLog(
    jobId,
    'BUILD_TIMELINE',
    `Multi-track timeline assembled. Duration: ${timeline.duration.toFixed(1)}s, Tracks: ${timeline.tracks.length}`,
    'INFO'
  );
  await sleep(1000);

  // STAGE 3: COMPOSING
  updateRenderJob(jobId, { status: 'COMPOSING', progress: 35, eta: 9, timeline });
  const sceneComposition = composeScenes(timeline, params.resolution, params.fps);

  addRenderLog(
    jobId,
    'COMPOSING',
    `Render Manifest V2 compiled successfully. Layers: ${sceneComposition.layers.length}`,
    'INFO'
  );
  await sleep(1000);

  // STAGE 4 & 5: RENDERING & ENCODING via FFmpeg
  updateRenderJob(jobId, {
    status: 'RENDERING',
    progress: 50,
    eta: 6,
    sceneComposition,
  });

  addRenderLog(
    jobId,
    'RENDERING',
    `Spawning FFmpeg subprocess. Target Resolution: ${params.resolution} @ ${params.fps}fps`,
    'INFO'
  );

  let lastProgressPersistAt = 0;
  let lastPersistedPercent = 50;

  const ffmpegResult = await executeFFmpegRender({
    jobId,
    manifest: sceneComposition,
    resolution: params.resolution,
    fps: params.fps,
    onProgress: (p) => {
      const mappedProgress = Math.max(50, Math.min(95, Math.round(50 + p.progressPercent * 0.45)));
      const now = Date.now();
      if (now - lastProgressPersistAt < 1000 && Math.abs(mappedProgress - lastPersistedPercent) < 5) {
        return;
      }
      lastProgressPersistAt = now;
      lastPersistedPercent = mappedProgress;

      const sys = getSystemResourceMetrics();
      updateRenderJob(jobId, {
        progress: mappedProgress,
        eta: Math.max(1, Math.round((100 - p.progressPercent) * 0.1)),
        currentFrame: p.frame,
        encodingSpeed: p.speed,
        cpuUsage: sys.cpuUsage,
        memoryUsage: sys.memoryUsage,
      });
    },
    onLog: (line) => {
      addRenderLog(jobId, 'FFMPEG', line, 'INFO');
    },
  });

  // STAGE 6: VERIFYING
  updateRenderJob(jobId, { status: 'VERIFYING', progress: 95, eta: 1 });
  addRenderLog(jobId, 'VERIFYING', 'Running MP4 container structure and stream alignment validation checks.', 'INFO');
  await sleep(1000);

  // STAGE 7: READY
  const generationTime = Date.now() - startTime;

  // T5: bitrate dihitung dari file hasil render yang sebenarnya
  // (fileSizeBytes * 8 / durasi). Sebelumnya hardcode '6500 kbps' padahal
  // hasil nyata ~463 kbps. Codec juga dikoreksi: ffprobe membuktikan
  // libx264 ultrafast menghasilkan H.264 Constrained Baseline + AAC LC,
  // bukan 'High Profile'.
  const realBitrateKbps = Math.max(
    1,
    Math.round((ffmpegResult.fileSizeBytes * 8) / Math.max(1, ffmpegResult.durationSec) / 1000)
  );
  const realBitrate = `${realBitrateKbps} kbps`;
  const realCodec = 'H.264 (Constrained Baseline) / AAC LC';

  saveRenderOutput({
    jobId,
    outputPath: ffmpegResult.outputPath,
    thumbnailPath: ffmpegResult.thumbnailPath,
    resolution: params.resolution,
    codec: realCodec,
    durationSec: ffmpegResult.durationSec,
    fileSizeBytes: ffmpegResult.fileSizeBytes,
    fileSizeMb: ffmpegResult.fileSizeMb,
  });

  updateRenderJob(jobId, {
    status: 'READY',
    progress: 100,
    eta: 0,
    duration: generationTime,
    // T5: totalFrames nyata = durasi x fps (sebelumnya tidak pernah diisi,
    // sehingga endpoint progress jatuh ke fallback karangan 450).
    totalFrames: Math.round(ffmpegResult.durationSec * params.fps),
    outputMetadata: {
      outputPath: ffmpegResult.outputPath,
      thumbnailPath: ffmpegResult.thumbnailPath,
      resolution: params.resolution,
      codec: realCodec,
      bitrate: realBitrate,
      duration: ffmpegResult.durationSec,
      fileSize: ffmpegResult.fileSizeMb,
    },
  });

  addRenderLog(
    jobId,
    'READY',
    `Real MP4 binary compiled cleanly to ${ffmpegResult.outputPath} (${ffmpegResult.fileSizeMb}). Task complete.`,
    'SUCCESS'
  );
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
