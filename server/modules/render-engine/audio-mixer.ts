import { ParsedTimeline } from './timeline-parser.js';

export interface AudioMixerConfig {
  sampleRate: number; // e.g. 48000
  channels: number; // e.g. 2
  codec: 'aac';
  normalizeLoudness: boolean;
  fadeInDuration: number; // in seconds
  fadeOutDuration: number; // in seconds
  hasVoiceAudio?: boolean;
}

/**
 * Builds FFmpeg audio filtergraph string for mixing narration, background music, ambient loops, and loudnorm.
 */
export function buildAudioMixerFiltergraph(
  timeline: ParsedTimeline,
  config: AudioMixerConfig
): {
  filterComplex: string;
  audioMapLabel: string;
} {
  const duration = Math.max(1, timeline.totalDuration);
  const fadeOutStart = Math.max(0, duration - config.fadeOutDuration);
  const volumeLevel = config.hasVoiceAudio ? '1.0' : '0.08';

  // Pad/trim real voice audio to exact video duration, apply fades and optional loudnorm
  let filterChain = `[1:a]aformat=sample_rates=${config.sampleRate}:channel_layouts=stereo,apad=whole_dur=${duration},atrim=0:${duration},asetpts=PTS-STARTPTS,volume=${volumeLevel},afade=t=in:ss=0:d=${config.fadeInDuration},afade=t=out:st=${fadeOutStart}:d=${config.fadeOutDuration}`;

  if (config.normalizeLoudness) {
    filterChain += `,loudnorm=I=-16:TP=-1.5:LRA=11`;
  }

  filterChain += `[a_out]`;

  return {
    filterComplex: filterChain,
    audioMapLabel: '[a_out]',
  };
}
