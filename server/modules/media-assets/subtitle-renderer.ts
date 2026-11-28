export interface SubtitleRenderInput {
  subtitleDraft: string;
  language?: string;
  duration?: number; // total video duration in seconds
}

export interface SubtitleRenderOutput {
  assetId: string;
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  language: string;
  cueCount: number;
  duration: number; // in seconds
  srtContent: string;
  vttContent: string;
  storagePath: string; // Virtual path or reference identifier
  generationTime: number; // in ms
}

/**
 * Formats a duration in seconds into SRT timestamp format: HH:MM:SS,mmm
 */
function formatSrtTimestamp(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);

  const pad = (num: number, size: number) => num.toString().padStart(size, '0');
  return `${pad(hrs, 2)}:${pad(mins, 2)}:${pad(secs, 2)},${pad(ms, 3)}`;
}

/**
 * Formats a duration in seconds into VTT timestamp format: HH:MM:SS.mmm
 */
function formatVttTimestamp(seconds: number): string {
  return formatSrtTimestamp(seconds).replace(',', '.');
}

/**
 * Parses subtitle draft lines and designs perfectly synchronized SRT and VTT streams.
 */
export async function renderSubtitles(input: SubtitleRenderInput): Promise<SubtitleRenderOutput> {
  const startTime = Date.now();
  
  const language = input.language || 'en-US';
  const assetId = `msub-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  // Simulating compilation times
  await new Promise(resolve => setTimeout(resolve, 500));

  // Chunk text into professional 6-8 word sub-blocks (strip existing SRT/VTT cue numbers & timestamps)
  const rawDraftText = input.subtitleDraft || "Let's learn how to build complete scale-to-zero serverless database configurations.";
  const cleanedDraftLines = rawDraftText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => {
      if (!line) return false;
      if (/^WEBVTT$/i.test(line)) return false;
      if (/^\d+$/.test(line)) return false;
      if (/\d{1,2}:\d{2}:\d{2}[.,]\d{3}\s*-->\s*\d{1,2}:\d{2}:\d{2}[.,]\d{3}/.test(line)) return false;
      return true;
    });
  const words = cleanedDraftLines.join(' ').split(/\s+/).filter(Boolean);
  
  const chunks: string[] = [];
  const chunkSize = 7;
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize).join(" "));
  }

  // Fallback if no words parsed
  if (chunks.length === 0) {
    chunks.push("No subtitle data provided.");
  }

  // Calculate timing blocks
  const targetDuration = input.duration || Math.max(10, chunks.length * 3);
  const step = targetDuration / chunks.length;

  let srtLines: string[] = [];
  let vttLines: string[] = ["WEBVTT", ""];

  chunks.forEach((chunk, index) => {
    const cueNum = index + 1;
    const startSec = index * step;
    const endSec = Math.min(targetDuration, (index + 1) * step - 0.2);

    const srtStart = formatSrtTimestamp(startSec);
    const srtEnd = formatSrtTimestamp(endSec);

    const vttStart = formatVttTimestamp(startSec);
    const vttEnd = formatVttTimestamp(endSec);

    // SRT Format
    srtLines.push(`${cueNum}`);
    srtLines.push(`${srtStart} --> ${srtEnd}`);
    srtLines.push(`${chunk}`);
    srtLines.push("");

    // VTT Format
    vttLines.push(`${cueNum}`);
    vttLines.push(`${vttStart} --> ${vttEnd}`);
    vttLines.push(`${chunk}`);
    vttLines.push("");
  });

  const srtContent = srtLines.join("\n");
  const vttContent = vttLines.join("\n");
  const cueCount = chunks.length;
  
  const generationTime = Date.now() - startTime;

  return {
    assetId,
    status: 'SUCCESS',
    language,
    cueCount,
    duration: targetDuration,
    srtContent,
    vttContent,
    storagePath: `virtual://subtitles/${assetId}.srt`,
    generationTime
  };
}
