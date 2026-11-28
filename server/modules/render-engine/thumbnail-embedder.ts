import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

export interface ThumbnailConfig {
  sourcePath?: string;
  outputDirectory: string;
  videoWidth: number;
  videoHeight: number;
  jobId?: string;
}

/**
 * Ensures a cover thumbnail JPG file exists in output directory without shell interpolation.
 */
export function processAndExportThumbnail(
  config: ThumbnailConfig
): { thumbnailJpgPath: string; success: boolean } {
  const fileName = config.jobId ? `thumbnail_${config.jobId}.jpg` : 'thumbnail.jpg';
  const thumbnailJpgPath = path.join(config.outputDirectory, fileName);
  const canonicalThumbPath = path.join(config.outputDirectory, 'thumbnail.jpg');

  try {
    const width = config.videoWidth || 1280;
    const height = config.videoHeight || 720;

    if (config.sourcePath && fs.existsSync(config.sourcePath)) {
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-i',
          config.sourcePath,
          '-vf',
          `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2`,
          '-vframes',
          '1',
          thumbnailJpgPath,
        ],
        { stdio: 'ignore' }
      );
    } else {
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-f',
          'lavfi',
          '-i',
          `color=c=0x0f172a:s=${width}x${height}:d=1`,
          '-vf',
          "drawgrid=w=40:h=40:t=1:c=0x1e293b,drawtext=text='AUTOPILOT VIDEO RENDER':fontcolor=0x38bdf8:fontsize=32:x=(w-text_w)/2:y=(h-text_h)/2",
          '-vframes',
          '1',
          thumbnailJpgPath,
        ],
        { stdio: 'ignore' }
      );
    }

    if (fs.existsSync(thumbnailJpgPath) && thumbnailJpgPath !== canonicalThumbPath) {
      try {
        fs.copyFileSync(thumbnailJpgPath, canonicalThumbPath);
      } catch {}
    }

    return {
      thumbnailJpgPath,
      success: fs.existsSync(thumbnailJpgPath),
    };
  } catch (err) {
    console.warn('[THUMBNAIL_EMBEDDER] Failed to build thumbnail via FFmpeg:', err);
    return {
      thumbnailJpgPath,
      success: false,
    };
  }
}
