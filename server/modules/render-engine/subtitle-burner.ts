import fs from 'fs';
import path from 'path';
import { ParsedTimeline } from './timeline-parser.js';

export interface SubtitleConfig {
  mode: 'HARD_BURN' | 'SOFT_SUBTITLE' | 'NONE';
  format: 'SRT' | 'WEBVTT';
  fontSize: number;
  primaryColor: string; // e.g. '0xffffff' or 'white'
  outlineColor: string;
  positionY?: number;
}

/**
 * Creates temporary SRT / WebVTT subtitle files from parsed WebVTT captions or raw timeline subtitle clips.
 */
export function generateSubtitleFile(
  timeline: ParsedTimeline,
  tmpDir: string,
  format: 'SRT' | 'WEBVTT' = 'SRT'
): string | null {
  if (!timeline.subtitles || timeline.subtitles.length === 0) {
    return null;
  }

  const filePath = path.join(tmpDir, `subtitles_${Date.now()}.${format.toLowerCase()}`);
  let content = '';

  if (format === 'WEBVTT') {
    content += 'WEBVTT\n\n';
    timeline.subtitles.forEach((sub, idx) => {
      const start = formatWebVttTime(sub.startTime);
      const end = formatWebVttTime(sub.endTime);
      const text = sub.renderParams?.text || sub.source || `Caption ${idx + 1}`;
      content += `${idx + 1}\n${start} --> ${end}\n${text}\n\n`;
    });
  } else {
    // SRT
    timeline.subtitles.forEach((sub, idx) => {
      const start = formatSrtTime(sub.startTime);
      const end = formatSrtTime(sub.endTime);
      const text = sub.renderParams?.text || sub.source || `Caption ${idx + 1}`;
      content += `${idx + 1}\n${start} --> ${end}\n${text}\n\n`;
    });
  }

  fs.writeFileSync(filePath, content, 'utf-8');
  return filePath;
}

/**
 * Builds FFmpeg filter graph snippet for burning subtitles directly onto video frames.
 */
export function buildSubtitleFilterSnippet(
  subtitleFilePath: string,
  config: SubtitleConfig
): string {
  if (!subtitleFilePath || config.mode !== 'HARD_BURN') {
    return '';
  }

  // Escape colon and backslashes for FFmpeg filter syntax
  const escapedPath = subtitleFilePath.replace(/\\/g, '/').replace(/:/g, '\\:');
  const style = `FontSize=${config.fontSize || 22},PrimaryColour=&H00FFFFFF,BackColour=&H80000000,BorderStyle=4`;

  return `subtitles='${escapedPath}':force_style='${style}'`;
}

function formatSrtTime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const ms = Math.floor((sec % 1) * 1000);

  const pad = (n: number, z = 2) => String(n).padStart(z, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
}

function formatWebVttTime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const ms = Math.floor((sec % 1) * 1000);

  const pad = (n: number, z = 2) => String(n).padStart(z, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms, 3)}`;
}
