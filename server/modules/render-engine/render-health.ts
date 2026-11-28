import os from 'os';
import { getRenderJobs } from './render-storage.js';
import { getSystemResourceMetrics, isFFmpegInstalled, getFFmpegVersion } from './ffmpeg-helper.js';

export interface RenderHealthStatus {
  status: 'HEALTHY' | 'DEGRADED' | 'UNAVAILABLE';
  engineState: 'Running' | 'Idle' | 'Rendering';
  version: string;
  driver: {
    name: string;
    initialized: boolean;
    acceleration: 'HARDWARE' | 'SOFTWARE' | 'HYBRID';
    threadsCount: number;
    // T5: kenyataan binary ffmpeg, bukan klaim hardcode.
    ffmpegInstalled: boolean;
    ffmpegVersion: string | null;
  };
  metrics: {
    totalRenderedVideos: number;
    failedCount: number;
    activeQueueDepth: number;
    hardwareLoadPercentage: number;
    // T5: null = tidak ada pengukuran kecepatan render yang tersimpan.
    // Sebelumnya hardcode 58.4 FPS bahkan saat belum pernah ada render sama sekali.
    averageRenderSpeedFps: number | null;
    cpuUsage: number;
    memoryUsage: number;
    freeMemoryMb: number;
    totalMemoryMb: number;
  };
  currentJob: {
    id: string;
    ownerJob: string;
    stage: string;
    progress: number;
    fps: number;
    frame: number;
    // T5: null = belum diketahui (sebelumnya fallback karangan 450 / '1.8x' / '0.00 MB').
    totalFrames: number | null;
    encodingSpeed: string | null;
    etaSec: number;
    outputSize: string | null;
    resolution: string;
  } | null;
}

/**
 * Diagnoses overall health and real-time FFmpeg engine metrics.
 */
export function getRenderHealth(): RenderHealthStatus {
  const jobs = getRenderJobs();
  const sys = getSystemResourceMetrics();

  const totalRenderedVideos = jobs.filter(j => j.status === 'READY').length;
  const failedCount = jobs.filter(j => j.status === 'FAILED').length;
  const activeJobs = jobs.filter(j => j.status !== 'READY' && j.status !== 'FAILED' && j.status !== 'CANCELLED');
  const activeQueueDepth = activeJobs.length;

  const activeJob = activeJobs[0] || null;

  const engineState = activeQueueDepth > 0 ? 'Rendering' : 'Idle';

  let currentJobTelemetry = null;
  if (activeJob) {
    currentJobTelemetry = {
      id: activeJob.id,
      ownerJob: activeJob.ownerJob || 'N/A',
      stage: activeJob.status,
      progress: activeJob.progress || 0,
      fps: activeJob.fps || 30,
      frame: activeJob.currentFrame || 0,
      // T5: totalFrames/encodingSpeed/outputSize yang belum diketahui = null,
      // bukan 450 / '1.8x' / '0.00 MB' karangan.
      totalFrames: activeJob.totalFrames ?? null,
      encodingSpeed: activeJob.encodingSpeed ?? null,
      etaSec: activeJob.eta || 0,
      outputSize: activeJob.outputMetadata?.fileSize ?? null,
      resolution: activeJob.outputResolution || '1280x720',
    };
  }

  // T5: status dan driver dari kenyataan, bukan hardcode.
  // - ffmpeg tidak ada -> UNAVAILABLE (sebelumnya tetap HEALTHY + klaim HARDWARE).
  // - encode memakai libx264 = SOFTWARE (tidak ada akselerasi hardware yang dikonfigurasi).
  // - threads = jumlah CPU asli; kecepatan render = null karena tidak ada pengukuran tersimpan.
  const ffmpegInstalled = isFFmpegInstalled();
  return {
    status: !ffmpegInstalled ? 'UNAVAILABLE' : activeQueueDepth > 3 ? 'DEGRADED' : 'HEALTHY',
    engineState,
    version: 'G-Engine v4.4.0-FFmpeg-PROD',
    driver: {
      name: 'Autopilot FFmpeg Software Render Engine (libx264)',
      initialized: ffmpegInstalled,
      acceleration: 'SOFTWARE',
      threadsCount: os.cpus().length,
      ffmpegInstalled,
      ffmpegVersion: getFFmpegVersion(),
    },
    metrics: {
      totalRenderedVideos,
      failedCount,
      activeQueueDepth,
      hardwareLoadPercentage: sys.cpuUsage,
      averageRenderSpeedFps: null,
      cpuUsage: sys.cpuUsage,
      memoryUsage: sys.memoryUsage,
      freeMemoryMb: sys.freeMemoryMb,
      totalMemoryMb: sys.totalMemoryMb,
    },
    currentJob: currentJobTelemetry,
  };
}
