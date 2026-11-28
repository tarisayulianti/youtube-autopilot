import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { RenderManifestV2 } from './scene-composer.js';
import { parseManifestToTimeline } from './timeline-parser.js';
import { buildVideoComposerFiltergraph } from './video-composer.js';
import { buildAudioMixerFiltergraph } from './audio-mixer.js';
import { generateSubtitleFile, buildSubtitleFilterSnippet } from './subtitle-burner.js';
import { processAndExportThumbnail } from './thumbnail-embedder.js';
import { buildWatermarkFilterSnippet } from './watermark-engine.js';
import {
  ensureRenderDirectories,
  isFFmpegInstalled,
  parseFFmpegProgressLine,
  FFmpegProgress,
  getSystemResourceMetrics,
} from './ffmpeg-helper.js';

export interface RenderExecutionOptions {
  jobId: string;
  manifest: RenderManifestV2;
  resolution?: string; // e.g. 1280x720
  fps?: number;
  onProgress?: (progress: FFmpegProgress & { currentStage: string; cpu: number; ram: number }) => void;
  onLog?: (logLine: string) => void;
}

export interface RenderExecutionResult {
  success: boolean;
  outputPath: string;
  thumbnailPath: string;
  durationSec: number;
  fileSizeBytes: number;
  fileSizeMb: string;
  avgFps: number;
  stdoutLogs: string[];
  stderrLogs: string[];
  error?: string;
  retryAttempts: number;
}

/**
 * Spawns real FFmpeg subprocess to compile RenderManifestV2 into a real MP4 file.
 * Handles validation, filtergraph assembly, real-time progress parsing, failure retry backoffs, and file cleanup.
 */
export async function executeFFmpegRender(
  options: RenderExecutionOptions
): Promise<RenderExecutionResult> {
  // T5: fail-fast bila binary ffmpeg tidak ada — retry 3x dengan backoff
  // 5+10+20 detik untuk binary yang tidak ada hanya membuang ~35 detik.
  // isFFmpegInstalled() sebelumnya di-import tapi TIDAK PERNAH dipanggil.
  if (!isFFmpegInstalled()) {
    throw new Error(
      'FFmpeg tidak terinstal di server ini (perintah `ffmpeg` tidak ditemukan di PATH). ' +
        'Instal FFmpeg untuk mengaktifkan render video.'
    );
  }

  const dirs = ensureRenderDirectories();
  const jobId = options.jobId;
  const outputFileName = `${jobId}.mp4`;
  const outputPath = path.join(dirs.output, outputFileName);
  const defaultVideoPath = path.join(dirs.output, 'video.mp4');

  const maxRetries = 3;
  const backoffDelaysMs = [5000, 10000, 20000];

  let retryAttempt = 0;
  let lastError = '';

  while (retryAttempt <= maxRetries) {
    try {
      if (options.onLog) {
        options.onLog(
          `[FFMPEG_ENGINE] Initiating compilation attempt ${retryAttempt + 1}/${maxRetries + 1} for job ${jobId}`
        );
      }

      const result = await runFFmpegSingleAttempt(options, dirs, outputPath);

      // Create symlink or copy to default output/video.mp4 for canonical path compatibility
      try {
        fs.copyFileSync(outputPath, defaultVideoPath);
      } catch (err) {
        console.warn('[FFMPEG_ENGINE] Failed to mirror video.mp4:', err);
      }

      result.retryAttempts = retryAttempt;
      return result;
    } catch (err: any) {
      lastError = err.message || 'FFmpeg process terminated with error code';
      retryAttempt++;

      if (options.onLog) {
        options.onLog(`[FFMPEG_ENGINE] Attempt ${retryAttempt} failed: ${lastError}`);
      }

      if (retryAttempt <= maxRetries) {
        const delay = backoffDelaysMs[retryAttempt - 1] || 5000;
        if (options.onLog) {
          options.onLog(`[FFMPEG_ENGINE] Backoff delay active. Retrying in ${delay / 1000}s...`);
        }
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw new Error(`FFmpeg rendering failed after ${maxRetries} retries. Final Error: ${lastError}`);
}

function materializeDataUriToFile(
  source: string | undefined,
  tmpDir: string,
  baseName: string,
  allowedKinds: 'image' | 'audio'
): string | null {
  if (!source) return null;

  try {
    if (source.startsWith('data:')) {
      const commaIdx = source.indexOf(',');
      if (commaIdx === -1) return null;
      const header = source.slice(5, commaIdx);
      const dataPayload = source.slice(commaIdx + 1);
      const isBase64 = header.includes(';base64');
      const mime = header.split(';')[0].toLowerCase();

      let ext = '';
      if (allowedKinds === 'image') {
        if (mime === 'image/png') ext = 'png';
        else if (mime === 'image/jpeg' || mime === 'image/jpg') ext = 'jpg';
        else if (mime === 'image/webp') ext = 'webp';
        else if (mime === 'image/svg+xml') ext = 'svg';
      } else {
        if (mime === 'audio/wav' || mime === 'audio/x-wav') ext = 'wav';
        else if (mime === 'audio/mpeg' || mime === 'audio/mp3') ext = 'mp3';
        else if (mime === 'audio/ogg') ext = 'ogg';
      }
      if (!ext) return null;

      const targetPath = path.join(tmpDir, `${baseName}.${ext}`);
      if (isBase64) {
        fs.writeFileSync(targetPath, Buffer.from(dataPayload, 'base64'));
      } else {
        fs.writeFileSync(targetPath, decodeURIComponent(dataPayload), 'utf-8');
      }
      return fs.existsSync(targetPath) ? targetPath : null;
    }

    if (!source.startsWith('http://') && !source.startsWith('https://') && !source.startsWith('internal://')) {
      const resolved = path.resolve(source);
      if (fs.existsSync(resolved)) {
        return resolved;
      }
    }
  } catch (err) {
    console.warn(`[FFMPEG_ENGINE] Failed to materialize ${allowedKinds} asset:`, err);
  }

  return null;
}

async function runFFmpegSingleAttempt(
  options: RenderExecutionOptions,
  dirs: ReturnType<typeof ensureRenderDirectories>,
  outputPath: string
): Promise<RenderExecutionResult> {
  const stdoutLogs: string[] = [];
  const stderrLogs: string[] = [];
  const tempFilesToClean: string[] = [];

  const timeline = parseManifestToTimeline(options.manifest);
  const resolution = options.resolution || options.manifest.videoSpecs?.resolution || '1280x720';
  const fps = options.fps || options.manifest.videoSpecs?.fps || 30;
  const totalDurationSec = Math.max(1, timeline.totalDuration);

  const [width, height] = resolution.split('x').map((n) => parseInt(n, 10));

  // Materialize real visual thumbnail and voice audio tracks from timeline
  const visualSource = timeline.overlays.find((o) => o.source && !o.source.startsWith('internal://'))?.source;
  const materializedImage = materializeDataUriToFile(
    visualSource,
    dirs.tmp,
    `thumb_${options.jobId}_${Date.now()}`,
    'image'
  );
  if (materializedImage && materializedImage.startsWith(dirs.tmp)) {
    tempFilesToClean.push(materializedImage);
  }

  const voiceSource = timeline.narrationAudio.find((a) => a.source && !a.source.startsWith('internal://'))?.source;
  const materializedAudio = materializeDataUriToFile(
    voiceSource,
    dirs.tmp,
    `voice_${options.jobId}_${Date.now()}`,
    'audio'
  );
  if (materializedAudio && materializedAudio.startsWith(dirs.tmp)) {
    tempFilesToClean.push(materializedAudio);
  }

  // Generate thumbnail and subtitle assets
  const thumbnailResult = processAndExportThumbnail({
    sourcePath: materializedImage || undefined,
    outputDirectory: dirs.output,
    videoWidth: width || 1280,
    videoHeight: height || 720,
    jobId: options.jobId,
  });

  const subtitleFilePath = generateSubtitleFile(timeline, dirs.tmp, 'SRT');
  if (subtitleFilePath) {
    tempFilesToClean.push(subtitleFilePath);
  }

  const subtitleFilter = subtitleFilePath
    ? buildSubtitleFilterSnippet(subtitleFilePath, {
        mode: 'HARD_BURN',
        format: 'SRT',
        fontSize: 22,
        primaryColor: '0xffffff',
        outlineColor: '0x000000',
      })
    : '';

  const watermarkSnippet = buildWatermarkFilterSnippet(
    {
      opacity: 0.75,
      position: 'TOP_RIGHT',
      scale: 0.15,
      padding: 20,
    },
    'v_base',
    'v_out'
  );

  // Video and Audio filtergraphs
  const videoComposer = buildVideoComposerFiltergraph(timeline, {
    resolution,
    fps,
    videoCodec: 'libx264',
    preset: 'fast',
    pixFmt: 'yuv420p',
    hasImageInput: Boolean(materializedImage),
    subtitleFilter,
    watermarkSnippet,
  });

  const audioMixer = buildAudioMixerFiltergraph(timeline, {
    sampleRate: 48000,
    channels: 2,
    codec: 'aac',
    normalizeLoudness: true,
    fadeInDuration: 0.5,
    fadeOutDuration: 0.5,
    hasVoiceAudio: Boolean(materializedAudio),
  });

  const filterComplexStr = `${videoComposer.filterComplex};${audioMixer.filterComplex}`;

  const videoInputArgs: string[] = materializedImage
    ? ['-loop', '1', '-t', String(totalDurationSec), '-i', materializedImage]
    : ['-f', 'lavfi', '-i', `color=c=0x0f172a:s=${width || 1280}x${height || 720}:d=${totalDurationSec}:r=${fps}`];

  // T5: tanpa audio narasi, pakai keheningan (anullsrc), bukan nada sine 220 Hz.
  // Render tanpa voice sebelumnya diisi dengungan 220 Hz yang terdengar di hasil akhir.
  const audioInputArgs: string[] = materializedAudio
    ? ['-i', materializedAudio]
    : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo'];

  // Construct FFmpeg arguments
  const ffmpegArgs: string[] = [
    '-y',
    ...videoInputArgs,
    ...audioInputArgs,
    '-filter_complex',
    filterComplexStr,
    '-map',
    videoComposer.videoMapLabel,
    '-map',
    audioMixer.audioMapLabel,
    '-c:v',
    'libx264',
    '-preset',
    'ultrafast',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-t',
    String(totalDurationSec),
    '-metadata',
    `title=Autopilot Render Job ${options.jobId}`,
    outputPath,
  ];

  if (options.onLog) {
    options.onLog(`[FFMPEG_CMD] ffmpeg ${ffmpegArgs.join(' ')}`);
  }

  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', ffmpegArgs);

    child.stdout.on('data', (chunk) => {
      const line = chunk.toString().trim();
      if (!line) return;
      stdoutLogs.push(line);
      if (stdoutLogs.length > 100) stdoutLogs.shift();
      if (options.onLog) options.onLog(`[STDOUT] ${line}`);
    });

    child.stderr.on('data', (chunk) => {
      const raw = chunk.toString();
      const trimmed = raw.trim();
      if (!trimmed) return;

      const progressData = parseFFmpegProgressLine(raw, totalDurationSec);
      const isProgressOnlyTick = /^(frame=|size=|\s*fps=|bitrate=)/.test(trimmed);

      if (!isProgressOnlyTick) {
        stderrLogs.push(trimmed);
        if (stderrLogs.length > 100) stderrLogs.shift();
        if (options.onLog) options.onLog(`[STDERR] ${trimmed}`);
      }

      if (progressData && options.onProgress) {
        const sys = getSystemResourceMetrics();
        options.onProgress({
          frame: progressData.frame || 0,
          fps: progressData.fps || fps,
          // T5: bitrate yang belum terukur = string kosong, bukan '6500 kbps' karangan.
          bitrate: progressData.bitrate || '',
          totalSize: progressData.totalSize || '0kB',
          outTimeMs: progressData.outTimeMs || 0,
          outTime: progressData.outTime || '00:00:00',
          speed: progressData.speed || '1.0x',
          progressPercent: progressData.progressPercent || 0,
          currentStage: 'RENDERING_ENCODING',
          cpu: sys.cpuUsage,
          ram: sys.memoryUsage,
        });
      }
    });

    child.on('error', (err) => {
      reject(err);
    });

    child.on('close', (code) => {
      // Clean temporary files
      for (const tmpFile of tempFilesToClean) {
        if (tmpFile && fs.existsSync(tmpFile)) {
          try {
            fs.unlinkSync(tmpFile);
          } catch {}
        }
      }

      if (code === 0 && fs.existsSync(outputPath)) {
        const stats = fs.statSync(outputPath);
        const fileSizeMb = (stats.size / (1024 * 1024)).toFixed(2);

        resolve({
          success: true,
          outputPath,
          thumbnailPath: thumbnailResult.thumbnailJpgPath,
          durationSec: totalDurationSec,
          fileSizeBytes: stats.size,
          fileSizeMb: `${fileSizeMb} MB`,
          avgFps: fps,
          stdoutLogs,
          stderrLogs,
          retryAttempts: 0,
        });
      } else {
        if (fs.existsSync(outputPath)) {
          try {
            fs.unlinkSync(outputPath);
          } catch {}
        }
        reject(new Error(`FFmpeg exited with non-zero code ${code}`));
      }
    });
  });
}
