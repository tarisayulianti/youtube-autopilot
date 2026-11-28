import { ParsedTimeline } from './timeline-parser.js';

export interface VideoComposerConfig {
  resolution: '1920x1080' | '1280x720' | '1080x1920' | string;
  fps: number;
  videoCodec: 'libx264';
  preset: 'fast' | 'medium' | 'ultrafast';
  pixFmt: 'yuv420p';
  subtitleFilter?: string;
  watermarkSnippet?: string;
  hasImageInput?: boolean;
}

export interface VideoFilterOptions {
  width: number;
  height: number;
  fps: number;
  duration: number;
}

/**
 * Builds FFmpeg visual filtergraph strings for scenes, resolutions, backgrounds, subtitles, watermarks, and transitions.
 */
export function buildVideoComposerFiltergraph(
  timeline: ParsedTimeline,
  config: VideoComposerConfig
): {
  filterComplex: string;
  videoMapLabel: string;
} {
  const duration = Math.max(1, timeline.totalDuration);
  const { width, height } = validateResolution(config.resolution);
  const fps = config.fps || 30;
  const fadeOutStart = Math.max(0, duration - 0.6);

  const filters: string[] = [];

  if (config.hasImageInput) {
    filters.push(
      `scale=${width}:${height}:force_original_aspect_ratio=decrease`,
      `pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=0x020617`,
      `fps=${fps}`,
      `format=yuv420p`
    );
  } else {
    filters.push(
      `drawgrid=w=40:h=40:t=1:c=0x1e293b@0.4`,
      `drawtext=text='AUTOPILOT STUDIO RENDER':fontcolor=0x38bdf8:fontsize=28:x=(w-text_w)/2:y=40:shadowcolor=0x000000@0.6:shadowx=2:shadowy=2`
    );
  }

  filters.push(`fade=t=in:st=0:d=0.5`, `fade=t=out:st=${fadeOutStart}:d=0.5`);

  if (config.subtitleFilter) {
    filters.push(config.subtitleFilter);
  }

  if (timeline.outros.length > 0) {
    const outro = timeline.outros[0];
    const outroStart = outro.startTime;
    filters.push(
      `drawtext=text='SUBSCRIBE & FOLLOW':fontcolor=0xa855f7:fontsize=34:x=(w-text_w)/2:y=h-90:box=1:boxcolor=0x020617@0.65:boxborderw=10:enable='between(t\\,${outroStart}\\,${duration})'`
    );
  }

  let filterChain = `[0:v]${filters.join(',')}[v_base]`;
  if (config.watermarkSnippet) {
    filterChain += `;${config.watermarkSnippet.replace(/;$/, '')}`;
    return {
      filterComplex: filterChain,
      videoMapLabel: '[v_out]',
    };
  }

  filterChain = `[0:v]${filters.join(',')}[v_out]`;
  return {
    filterComplex: filterChain,
    videoMapLabel: '[v_out]',
  };
}

/**
 * Validates resolution aspect ratio parameters.
 */
export function validateResolution(resolution: string): { width: number; height: number; valid: boolean } {
  const supported = ['1920x1080', '1280x720', '1080x1920'];
  const isValid = supported.includes(resolution);
  const [width, height] = resolution.split('x').map((n) => parseInt(n, 10));

  return {
    width: width || 1280,
    height: height || 720,
    valid: isValid,
  };
}
