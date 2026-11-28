import { RenderManifestV2 } from './scene-composer.js';

export type TrackType =
  | 'VIDEO'
  | 'AUDIO'
  | 'SUBTITLE'
  | 'OVERLAY'
  | 'TRANSITION'
  | 'BACKGROUND'
  | 'WATERMARK'
  | 'INTRO'
  | 'OUTRO';

export interface TimelineClip {
  id: string;
  source: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  duration: number; // in seconds
  volume?: number; // 0.0 to 1.0
  opacity?: number; // 0.0 to 1.0
  position?: { x: number; y: number; width?: number; height?: number };
  renderParams?: Record<string, any>;
}

export interface TimelineTrack {
  trackId: string;
  type: TrackType;
  name: string;
  zIndex: number;
  clips: TimelineClip[];
}

export interface ParsedTimeline {
  manifestId: string;
  resolution: string;
  width: number;
  height: number;
  fps: number;
  aspectRatio: string;
  totalDuration: number;
  videoSpecs: RenderManifestV2['videoSpecs'];
  audioSpecs: RenderManifestV2['audioSpecs'];
  tracks: TimelineTrack[];
  backgrounds: TimelineClip[];
  watermarks: TimelineClip[];
  intros: TimelineClip[];
  outros: TimelineClip[];
  subtitles: TimelineClip[];
  narrationAudio: TimelineClip[];
  musicAudio: TimelineClip[];
  overlays: TimelineClip[];
  transitions: TimelineClip[];
}

/**
 * Parses a RenderManifestV2 object into isolated audio/video/text/overlay timeline tracks.
 */
export function parseManifestToTimeline(manifest: RenderManifestV2): ParsedTimeline {
  const resolution = manifest.videoSpecs?.resolution || '1280x720';
  const [width, height] = resolution.split('x').map((dim) => parseInt(dim, 10) || (dim === '1080x1920' ? 1080 : 1280));
  const fps = manifest.videoSpecs?.fps || 30;

  let maxDuration = 10;
  manifest.layers.forEach((layer) => {
    if (layer.timeline && typeof layer.timeline.end === 'number') {
      maxDuration = Math.max(maxDuration, layer.timeline.end);
    }
  });

  const backgrounds: TimelineClip[] = [];
  const watermarks: TimelineClip[] = [];
  const intros: TimelineClip[] = [];
  const outros: TimelineClip[] = [];
  const subtitles: TimelineClip[] = [];
  const narrationAudio: TimelineClip[] = [];
  const musicAudio: TimelineClip[] = [];
  const overlays: TimelineClip[] = [];
  const transitions: TimelineClip[] = [];

  manifest.layers.forEach((layer, index) => {
    const startTime = layer.timeline?.start ?? 0;
    const endTime = layer.timeline?.end ?? maxDuration;
    const clip: TimelineClip = {
      id: layer.id || `clip-${index}`,
      source: layer.source,
      startTime,
      endTime,
      duration: Math.max(0.1, endTime - startTime),
      volume: layer.renderParams?.volume ?? (layer.type === 'AUDIO_NARRATION' ? 1.0 : 0.2),
      opacity: layer.renderParams?.opacity ?? 1.0,
      renderParams: layer.renderParams || {},
    };

    switch (layer.type) {
      case 'BACKGROUND':
        backgrounds.push(clip);
        break;
      case 'BRANDING':
        watermarks.push(clip);
        break;
      case 'TEXT_CAPTION':
        subtitles.push(clip);
        break;
      case 'AUDIO_NARRATION':
        narrationAudio.push(clip);
        break;
      case 'GRAPHIC_OVERLAY':
        if (layer.name.toLowerCase().includes('outro')) {
          outros.push(clip);
        } else if (layer.name.toLowerCase().includes('intro')) {
          intros.push(clip);
        } else {
          overlays.push(clip);
        }
        break;
      case 'EFFECT':
        transitions.push(clip);
        break;
      default:
        overlays.push(clip);
        break;
    }
  });

  // Outro spec check from manifest
  if (manifest.outroSpecs && manifest.outroSpecs.duration > 0 && outros.length === 0) {
    const outroDuration = manifest.outroSpecs.duration;
    outros.push({
      id: 'outro-generated-clip',
      source: 'internal://assets/outro-slate-tech.svg',
      startTime: Math.max(0, maxDuration - outroDuration),
      endTime: maxDuration,
      duration: outroDuration,
      opacity: 1.0,
      renderParams: { templateId: manifest.outroSpecs.templateId },
    });
  }

  const tracks: TimelineTrack[] = [
    { trackId: 'tr-background', type: 'BACKGROUND', name: 'Background Track', zIndex: 0, clips: backgrounds },
    { trackId: 'tr-intro', type: 'INTRO', name: 'Intro Track', zIndex: 1, clips: intros },
    { trackId: 'tr-video', type: 'VIDEO', name: 'Main Video Track', zIndex: 2, clips: overlays },
    { trackId: 'tr-outro', type: 'OUTRO', name: 'Outro Track', zIndex: 3, clips: outros },
    { trackId: 'tr-watermark', type: 'WATERMARK', name: 'Watermark Track', zIndex: 4, clips: watermarks },
    { trackId: 'tr-subtitles', type: 'SUBTITLE', name: 'Subtitle Track', zIndex: 5, clips: subtitles },
    { trackId: 'tr-audio-narration', type: 'AUDIO', name: 'Voice Narration Track', zIndex: 6, clips: narrationAudio },
    { trackId: 'tr-audio-music', type: 'AUDIO', name: 'Background Music Track', zIndex: 7, clips: musicAudio },
    { trackId: 'tr-transitions', type: 'TRANSITION', name: 'Transitions Track', zIndex: 8, clips: transitions },
  ];

  return {
    manifestId: manifest.manifestId,
    resolution,
    width,
    height: height || (resolution === '1080x1920' ? 1920 : 720),
    fps,
    aspectRatio: manifest.videoSpecs?.aspectRatio || '16:9',
    totalDuration: maxDuration,
    videoSpecs: manifest.videoSpecs,
    audioSpecs: manifest.audioSpecs,
    tracks,
    backgrounds,
    watermarks,
    intros,
    outros,
    subtitles,
    narrationAudio,
    musicAudio,
    overlays,
    transitions,
  };
}
