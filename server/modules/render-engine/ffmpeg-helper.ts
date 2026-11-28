import { execSync, spawn, ChildProcess } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

export interface FFmpegProgress {
  frame: number;
  fps: number;
  bitrate: string;
  totalSize: string;
  outTimeMs: number;
  outTime: string;
  speed: string;
  progressPercent: number;
  currentStage: string;
}

export interface SystemResourceMetrics {
  cpuUsage: number;
  memoryUsage: number;
  freeMemoryMb: number;
  totalMemoryMb: number;
}

/**
 * Ensures required directories for rendering exist.
 */
export function ensureRenderDirectories(): {
  root: string;
  tmp: string;
  output: string;
  archive: string;
} {
  const root = path.join(process.cwd(), 'renders');
  const tmp = path.join(root, 'tmp');
  const output = path.join(root, 'output');
  const archive = path.join(root, 'archive');

  [root, tmp, output, archive].forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });

  return { root, tmp, output, archive };
}

/**
 * Checks if FFmpeg binary is installed and operational.
 */
export function isFFmpegInstalled(): boolean {
  try {
    execSync('ffmpeg -version', { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns the first line of `ffmpeg -version` (e.g. "ffmpeg version 8.1.2 ..."),
 * or null when the ffmpeg binary cannot be executed. Used by the render health
 * endpoint so it reports the real binary instead of a hardcoded version claim.
 */
export function getFFmpegVersion(): string | null {
  try {
    const out = execSync('ffmpeg -version', { encoding: 'utf-8', timeout: 10000 });
    const firstLine = out.split('\n')[0]?.trim();
    return firstLine ? firstLine : null;
  } catch {
    return null;
  }
}

/**
 * Returns real-time CPU and Memory usage.
 */
export function getSystemResourceMetrics(): SystemResourceMetrics {
  const cpus = os.cpus();
  let totalIdle = 0;
  let totalTick = 0;

  for (const cpu of cpus) {
    for (const type in cpu.times) {
      totalTick += (cpu.times as any)[type];
    }
    totalIdle += cpu.times.idle;
  }

  const idleRatio = totalIdle / (totalTick || 1);
  const cpuUsage = Math.round(Math.min(100, Math.max(5, (1 - idleRatio) * 100)));

  const freeMem = os.freemem();
  const totalMem = os.totalmem();
  const memoryUsage = Math.round(((totalMem - freeMem) / totalMem) * 100);

  return {
    cpuUsage,
    memoryUsage,
    freeMemoryMb: Math.round(freeMem / (1024 * 1024)),
    totalMemoryMb: Math.round(totalMem / (1024 * 1024)),
  };
}

/**
 * Parses stdout/stderr lines from FFmpeg progress logs.
 */
export function parseFFmpegProgressLine(
  line: string,
  totalDurationSec: number
): Partial<FFmpegProgress> | null {
  const progress: Partial<FFmpegProgress> = {};

  const frameMatch = line.match(/frame=\s*(\d+)/);
  if (frameMatch) progress.frame = parseInt(frameMatch[1], 10);

  const fpsMatch = line.match(/fps=\s*([\d.]+)/);
  if (fpsMatch) progress.fps = parseFloat(fpsMatch[1]);

  const bitrateMatch = line.match(/bitrate=\s*([\d.]+\s*\w+\/s|N\/A)/);
  if (bitrateMatch) progress.bitrate = bitrateMatch[1].trim();

  const sizeMatch = line.match(/size=\s*(\d+\s*\w+)/);
  if (sizeMatch) progress.totalSize = sizeMatch[1].trim();

  const speedMatch = line.match(/speed=\s*([\d.x]+)/);
  if (speedMatch) progress.speed = speedMatch[1].trim();

  const timeMatch = line.match(/time=\s*(\d+):(\d+):([\d.]+)/);
  if (timeMatch) {
    const hours = parseInt(timeMatch[1], 10);
    const minutes = parseInt(timeMatch[2], 10);
    const seconds = parseFloat(timeMatch[3]);
    const totalSec = hours * 3600 + minutes * 60 + seconds;
    progress.outTimeMs = Math.round(totalSec * 1000);
    progress.outTime = `${timeMatch[1]}:${timeMatch[2]}:${seconds.toFixed(1)}`;

    if (totalDurationSec > 0) {
      const rawPercent = (totalSec / totalDurationSec) * 100;
      progress.progressPercent = Math.min(99.9, Math.round(rawPercent * 10) / 10);
    }
  }

  return Object.keys(progress).length > 0 ? progress : null;
}
