import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import {
  getRenderJobs,
  getRenderJobById,
  deleteRenderJob,
  updateRenderJob,
} from './render-storage.js';
import { startRenderJob } from './render-engine.js';
import { getRenderHealth } from './render-health.js';
import { ensureRenderDirectories, isFFmpegInstalled } from './ffmpeg-helper.js';
import {
  validateBody,
  validateParams,
  startRenderSchema,
  renderJobSchema,
  idParamSchema,
} from '../../validation.js';

/** T5: pesan + kode saat binary ffmpeg tidak ada di server. */
export const FFMPEG_NOT_INSTALLED_ERROR =
  'FFmpeg tidak terinstal di server ini (perintah `ffmpeg` tidak ditemukan di PATH). ' +
  'Instal FFmpeg untuk mengaktifkan render video.';

const router = Router();

/**
 * GET /health and /api/render-engine/health
 * Fetch diagnostic telemetry & FFmpeg metrics.
 */
router.get('/health', (req, res) => {
  try {
    const health = getRenderHealth();
    res.json({ success: true, health });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /progress/:id and /api/render-engine/progress/:id
 * Real-time progress metrics for active render job.
 */
router.get(['/progress/:id', '/jobs/:id/progress'], (req, res) => {
  try {
    const job = getRenderJobById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, error: 'Render job not found' });
    }

    // T5: nilai yang belum diketahui = null, bukan fallback karangan
    // (totalFrames 450, bitrate '6500 kbps', cpu 12, ram 30, speed '1.0x').
    res.json({
      success: true,
      id: job.id,
      status: job.status,
      currentStage: job.status,
      progress: job.progress,
      percent: job.progress,
      eta: job.eta,
      frame: job.currentFrame || 0,
      totalFrames: job.totalFrames ?? null,
      fps: job.fps || 30,
      speed: job.encodingSpeed ?? null,
      bitrate: job.outputMetadata?.bitrate ?? null,
      cpu: job.cpuUsage ?? null,
      ram: job.memoryUsage ?? null,
      outputSize: job.outputMetadata?.fileSize ?? null,
      error: job.error || null,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /jobs
 * Retrieve full history list of render tasks.
 */
router.get('/jobs', (req, res) => {
  try {
    const jobs = getRenderJobs();
    res.json({ success: true, jobs });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /jobs/:id
 * Retrieve specific render job log history and status details.
 */
router.get('/jobs/:id', validateParams(idParamSchema), (req, res) => {
  try {
    const job = getRenderJobById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, error: 'Render job not found' });
    }
    res.json({ success: true, job });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /render, /start, /jobs, /
 * Initiates video compilation run.
 * T7: validasi body dulu (sebelum preflight ffmpeg) — input tidak valid
 * ditolak 400, bukan 503.
 */
router.post(['/render', '/start', '/jobs', '/'], validateBody(startRenderSchema), async (req, res) => {
  try {
    // T5: tolak cepat bila ffmpeg tidak ada — jangan buat job yang baru gagal ~40 detik kemudian.
    if (!isFFmpegInstalled()) {
      return res.status(503).json({ success: false, code: 'FFMPEG_NOT_INSTALLED', error: FFMPEG_NOT_INSTALLED_ERROR });
    }

    const { jobId, contentFactoryJobId, thumbnailId, voiceId, subtitleId, resolution, fps, duration } = req.body;

    const job = await startRenderJob({
      jobId: jobId || contentFactoryJobId,
      thumbnailId,
      voiceId,
      subtitleId,
      resolution,
      fps,
      duration,
    });

    res.json({
      success: true,
      message: 'Render orchestration pipeline started.',
      jobId: job.id,
      job,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /retry
 * Retries a failed or stalled render task.
 */
router.post('/retry', validateBody(renderJobSchema), async (req, res) => {
  try {
    const { jobId } = req.body;
    if (!jobId) {
      return res.status(400).json({ success: false, error: 'Missing jobId parameter' });
    }

    // T5: tolak cepat bila ffmpeg tidak ada (sebelum lookup job — kondisi server, bukan job).
    if (!isFFmpegInstalled()) {
      return res.status(503).json({ success: false, code: 'FFMPEG_NOT_INSTALLED', error: FFMPEG_NOT_INSTALLED_ERROR });
    }

    const currentJob = getRenderJobById(jobId);
    if (!currentJob) {
      return res.status(404).json({ success: false, error: 'Render job record not found' });
    }

    updateRenderJob(jobId, {
      status: 'PREPARING',
      progress: 0,
      eta: 15,
      error: null,
      retryCount: (currentJob.retryCount || 0) + 1,
    });

    const refreshedJob = await startRenderJob({
      jobId: currentJob.ownerJob,
      resolution: currentJob.outputResolution,
      fps: currentJob.fps,
    });

    res.json({
      success: true,
      message: 'Render task restarted successfully via FFmpeg pipeline.',
      job: refreshedJob,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /cancel
 * Cancels an active render task.
 */
router.post('/cancel', validateBody(renderJobSchema), (req, res) => {
  try {
    const { jobId } = req.body;
    if (!jobId) {
      return res.status(400).json({ success: false, error: 'Missing jobId parameter' });
    }

    const job = getRenderJobById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, error: 'Render job not found' });
    }

    updateRenderJob(jobId, {
      status: 'CANCELLED',
      error: 'Render job cancelled manually by operator.',
    });

    res.json({ success: true, message: 'Render task cancelled.' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * DELETE /jobs/:id
 * Purges a render job run registry.
 */
router.delete('/jobs/:id', validateParams(idParamSchema), (req, res) => {
  try {
    const deleted = deleteRenderJob(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Render job not found or already deleted.' });
    }
    res.json({ success: true, message: 'Render task purged successfully.' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /video/:jobId or /download/:jobId
 * Downloads/Streams generated MP4 output file.
 */
router.get(['/video/:jobId', '/download/:jobId'], (req, res) => {
  try {
    const dirs = ensureRenderDirectories();
    const jobId = String(req.params.jobId || '');
    if (!/^[a-zA-Z0-9_-]+$/.test(jobId)) {
      return res.status(400).json({ success: false, error: 'Invalid render job ID format.' });
    }

    const outputRoot = path.resolve(dirs.output);
    const resolvedFilePath = path.resolve(outputRoot, `${jobId}.mp4`);
    if (!resolvedFilePath.startsWith(outputRoot + path.sep)) {
      return res.status(403).json({ success: false, error: 'Invalid output path.' });
    }

    if (!fs.existsSync(resolvedFilePath) || fs.statSync(resolvedFilePath).size === 0) {
      return res.status(404).json({ success: false, error: `Render output file not found for job "${jobId}".` });
    }

    const isDownload = req.path.includes('/download');
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Accept-Ranges', 'bytes');
    if (isDownload) {
      res.setHeader('Content-Disposition', `attachment; filename="${jobId}.mp4"`);
    } else {
      res.setHeader('Content-Disposition', `inline; filename="${jobId}.mp4"`);
    }
    
    res.sendFile(resolvedFilePath);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
