import { UnifiedTimeline } from './timeline-builder.js';

export interface RenderManifestV2 {
  manifestId: string;
  schemaRelease: 'V2.0.0-PROD';
  videoSpecs: {
    resolution: string;
    fps: number;
    codec: string;
    aspectRatio: string;
    // T5: null = encoder tidak menargetkan bitrate (libx264 CRF default).
    // Sebelumnya hardcode '6500 kbps' padahal hasil nyata ~463 kbps.
    targetBitrate: string | null;
  };
  audioSpecs: {
    sampleRate: number;
    channels: number;
    codec: string;
  };
  layers: Array<{
    id: string;
    type: 'BACKGROUND' | 'GRAPHIC_OVERLAY' | 'BRANDING' | 'TEXT_CAPTION' | 'AUDIO_NARRATION' | 'EFFECT';
    name: string;
    timeline: {
      start: number; // seconds
      end: number;   // seconds
    };
    source: string;
    renderParams: Record<string, any>;
  }>;
  outroSpecs: {
    duration: number; // seconds
    templateId: string;
    subscribeCall: boolean;
  };
}

/**
 * Compiles a rich UnifiedTimeline into a standardized Render Manifest V2.
 */
export function composeScenes(timeline: UnifiedTimeline, resolution: string = '1280x720', fps: number = 30): RenderManifestV2 {
  const manifestId = `manifest-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  
  const layers: RenderManifestV2['layers'] = [];

  // Add the base digital environment layout (Neon grid or particle matrix background)
  layers.push({
    id: 'layer-0-env-bg',
    type: 'BACKGROUND',
    name: 'Dynamic Cyber Tech Grid Background Environment',
    timeline: {
      start: 0,
      end: timeline.duration
    },
    source: 'internal://shaders/tech-neon-grid.glsl',
    renderParams: {
      intensity: 0.6,
      gridSpacing: 40,
      primaryColor: '#0f172a',
      glowColor: '#06b6d4',
      pacing: 1.0
    }
  });

  // Flat-bind visual, sound, text tracks to Manifest Layers
  timeline.tracks.forEach(track => {
    track.items.forEach(item => {
      let layerType: RenderManifestV2['layers'][number]['type'] = 'GRAPHIC_OVERLAY';

      if (track.trackType === 'AUDIO') {
        layerType = 'AUDIO_NARRATION';
      } else if (track.trackType === 'TEXT') {
        layerType = 'TEXT_CAPTION';
      } else if (track.trackType === 'EFFECT') {
        layerType = 'EFFECT';
      } else if (item.id.includes('branding')) {
        layerType = 'BRANDING';
      }

      layers.push({
        id: `layer-manifest-${item.id}`,
        type: layerType,
        name: item.name,
        timeline: {
          start: item.startTime,
          end: item.endTime
        },
        source: item.properties?.src || 'internal://source',
        renderParams: {
          volume: item.volume,
          opacity: item.opacity,
          position: item.position,
          scale: item.scale,
          ...item.properties
        }
      });
    });
  });

  // Inject professional outro screen layer (Last 3.5 seconds)
  const outroDuration = 3.5;
  layers.push({
    id: 'layer-manifest-outro-overlay',
    type: 'GRAPHIC_OVERLAY',
    name: 'Dynamic Social Outro Slate Layer',
    timeline: {
      start: Math.max(0, timeline.duration - outroDuration),
      end: timeline.duration
    },
    source: 'internal://assets/outro-slate-tech.svg',
    renderParams: {
      animateIn: 'Slide-Up',
      socials: ['YouTube Autopilot', '@ScaleToZero'],
      subscribeTrigger: true
    }
  });

  // T5: codec + aspect ratio dari kenyataan (ffprobe: H.264 Constrained Baseline,
  // AAC LC, satu stream stereo). targetBitrate = null karena encoder tidak
  // menargetkan bitrate. aspectRatio dihitung dari resolusi, bukan hardcode 16:9
  // (resolusi vertikal 1080x1920 sebelumnya salah diklaim 16:9).
  const [w, h] = resolution.split('x').map((n) => parseInt(n, 10));
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(w || 1280, h || 720) || 1;
  const aspectRatio = `${(w || 1280) / divisor}:${(h || 720) / divisor}`;

  return {
    manifestId,
    schemaRelease: 'V2.0.0-PROD',
    videoSpecs: {
      resolution,
      fps,
      codec: 'H.264 (Constrained Baseline)',
      aspectRatio,
      targetBitrate: null
    },
    audioSpecs: {
      sampleRate: 48000,
      channels: 2,
      codec: 'AAC-LC'
    },
    layers,
    outroSpecs: {
      duration: outroDuration,
      templateId: 'dark-luxury-tech-out-1',
      subscribeCall: true
    }
  };
}
