export interface TimelineInput {
  thumbnailId?: string;
  voiceId?: string;
  subtitleId?: string;
  duration?: number; // total video length in seconds
  transitions?: Array<{
    type: string;
    duration: number; // in seconds
    timestamp: number; // trigger time
  }>;
}

export interface TimelineTrackItem {
  id: string;
  name: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  volume?: number;
  opacity?: number;
  position?: { x: number; y: number; z: number };
  scale?: number;
  properties?: Record<string, any>;
}

export interface TimelineTrack {
  trackId: string;
  trackType: 'VISUAL' | 'AUDIO' | 'TEXT' | 'EFFECT';
  items: TimelineTrackItem[];
}

export interface UnifiedTimeline {
  duration: number;
  tracks: TimelineTrack[];
  scenes: Array<{
    sceneId: string;
    startTime: number;
    endTime: number;
    backgroundStyle: string;
    visualElements: string[];
  }>;
}

/**
 * Builds a unified rendering timeline from individual Media Asset components.
 */
export function buildTimeline(input: TimelineInput, assetsRegistry: any[]): UnifiedTimeline {
  // Find referenced media assets
  const thumbnail = assetsRegistry.find((a: any) => a.assetId === input.thumbnailId);
  const voice = assetsRegistry.find((a: any) => a.assetId === input.voiceId);
  const subtitle = assetsRegistry.find((a: any) => a.assetId === input.subtitleId);

  // Calculate dynamic constraints
  const audioDuration = voice?.metadata?.duration || 0;
  const subtitleDuration = subtitle?.metadata?.duration || 0;
  const targetDuration = input.duration || Math.max(10, audioDuration, subtitleDuration);

  // Build standard track containers
  const visualTrack: TimelineTrack = {
    trackId: 'track-visual-main',
    trackType: 'VISUAL',
    items: []
  };

  const audioTrack: TimelineTrack = {
    trackId: 'track-audio-narration',
    trackType: 'AUDIO',
    items: []
  };

  const subtitleTrack: TimelineTrack = {
    trackId: 'track-text-captions',
    trackType: 'TEXT',
    items: []
  };

  const transitionTrack: TimelineTrack = {
    trackId: 'track-effects-transition',
    trackType: 'EFFECT',
    items: []
  };

  // 1. Arrange Visual Layers (e.g. static template, glowing tech overlays, dynamic title)
  visualTrack.items.push({
    id: 'item-visual-thumbnail',
    name: thumbnail ? `Thumbnail Overlay: ${thumbnail.assetId}` : 'Default Tech Base Visual',
    startTime: 0,
    endTime: targetDuration,
    opacity: 1.0,
    position: { x: 0, y: 0, z: 1 },
    scale: 1.0,
    properties: {
      src: thumbnail?.storagePath || '',
      resolution: thumbnail?.metadata?.resolution || '1280x720'
    }
  });

  // Adding premium intro branding layer
  visualTrack.items.push({
    id: 'item-visual-branding',
    name: 'Autopilot Premium Branding Watermark',
    startTime: 0,
    endTime: Math.min(4, targetDuration),
    opacity: 0.8,
    position: { x: 50, y: 50, z: 5 },
    scale: 0.15,
    properties: {
      tagline: 'AUTOPILOT NETWORKS'
    }
  });

  // 2. Lay out Voice Sound Track
  if (voice) {
    audioTrack.items.push({
      id: 'item-audio-voice',
      name: `Voice Narration: ${voice.metadata?.voiceProfile || 'Professional'}`,
      startTime: 0,
      endTime: audioDuration || targetDuration,
      volume: 1.0,
      properties: {
        src: voice.storagePath,
        provider: voice.provider
      }
    });
  }

  // Inject a subtle, synthesized luxury dark-synth background soundtrack (15% volume)
  audioTrack.items.push({
    id: 'item-audio-synth',
    name: 'Synthesized Ambient Tech Synth Loop',
    startTime: 0,
    endTime: targetDuration,
    volume: 0.15,
    properties: {
      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
    }
  });

  // 3. Coordinate timed-text captions
  const rawCaptionContent = subtitle?.metadata?.vttContent || subtitle?.metadata?.srtContent;
  if (rawCaptionContent) {
    // Parse individual cues from WebVTT/SRT metadata
    const lines = rawCaptionContent.split('\n');
    let cueIndex = 0;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.includes('-->')) {
        const timeParts = line.split('-->');
        const startSec = parseTimestamp(timeParts[0].trim());
        const endSec = parseTimestamp(timeParts[1].trim());
        
        let textLine = '';
        if (i + 1 < lines.length) {
          textLine = lines[i + 1].trim();
        }

        if (textLine && startSec >= 0 && endSec > startSec) {
          subtitleTrack.items.push({
            id: `cue-${cueIndex++}`,
            name: `Caption: "${textLine}"`,
            startTime: startSec,
            endTime: endSec,
            properties: {
              text: textLine,
              captionText: textLine,
              fontSize: '24px',
              fontColor: '#ffffff',
              glowColor: '#8b5cf6'
            }
          });
        }
      }
    }
  }

  // 4. Inject visual transitions
  const transitions = input.transitions || [
    { type: 'Fade-In', duration: 1.5, timestamp: 0 },
    { type: 'Cross-Dissolve', duration: 1.0, timestamp: targetDuration - 1.0 }
  ];

  transitions.forEach((trans, index) => {
    transitionTrack.items.push({
      id: `effect-transition-${index}`,
      name: `${trans.type} Effect`,
      startTime: trans.timestamp,
      endTime: Math.min(targetDuration, trans.timestamp + trans.duration),
      properties: {
        transitionType: trans.type,
        curve: 'ease-in-out'
      }
    });
  });

  // 5. Formulate structured scene cuts
  const scenes: UnifiedTimeline['scenes'] = [];
  const sceneStep = 8; // average scene length in seconds
  const totalScenesCount = Math.ceil(targetDuration / sceneStep);

  for (let i = 0; i < totalScenesCount; i++) {
    const sStart = i * sceneStep;
    const sEnd = Math.min(targetDuration, (i + 1) * sceneStep);
    scenes.push({
      sceneId: `scene-cut-${i + 1}`,
      startTime: sStart,
      endTime: sEnd,
      backgroundStyle: i % 2 === 0 ? 'NEON_GRID_BLUE' : 'NEON_WAVE_PURPLE',
      visualElements: ['PRIMARY_TEXT_OVERLAY', 'PROGRESS_BAR', 'TECH_DECAL_DIAGNOSTIC']
    });
  }

  return {
    duration: targetDuration,
    tracks: [visualTrack, audioTrack, subtitleTrack, transitionTrack],
    scenes
  };
}

/**
 * Parses VTT/SRT timestamp strings (HH:MM:SS.mmm or MM:SS.mmm) into seconds.
 */
function parseTimestamp(timestamp: string): number {
  try {
    const parts = timestamp.replace(',', '.').split(':');
    if (parts.length === 3) {
      const hrs = parseFloat(parts[0]);
      const mins = parseFloat(parts[1]);
      const secs = parseFloat(parts[2]);
      return hrs * 3600 + mins * 60 + secs;
    } else if (parts.length === 2) {
      const mins = parseFloat(parts[0]);
      const secs = parseFloat(parts[1]);
      return mins * 60 + secs;
    }
    return parseFloat(timestamp) || 0;
  } catch {
    return 0;
  }
}
