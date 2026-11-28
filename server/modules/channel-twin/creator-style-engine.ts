import { CreatorStyle } from './channel-twin-types.js';
import { getDB } from '../../db.js';

export function inferCreatorStyle(): CreatorStyle | null {
  const db = getDB();
  const videos = db.videos || [];

  // Tidak ada video → tidak ada gaya yang bisa disimpulkan (bukan fallback 55 / 0.60 / ...).
  if (videos.length === 0) {
    return null;
  }

  let totalTitleLength = 0;
  let numericTitleCount = 0;
  let emotionalWordCount = 0;
  let curiosityGapCount = 0;
  let sampleSize = videos.length;

  const emotionalWords = ['truth', 'losing', 'burnout', 'cold', 'secret', 'amazing', 'hype', 'fast', 'shocking', 'unbelievable'];
  const curiosityTriggers = ['why', 'how to', 'reason', 'what if', 'explained', '?'];

  for (const v of videos) {
    const title = v.title || '';
    totalTitleLength += title.length;

    // Check for numbers (e.g. 10, 2026, +18%, 10X)
    if (/\d+/.test(title)) {
      numericTitleCount++;
    }

    // Check for emotional themes
    const lowerTitle = title.toLowerCase();
    const hasEmotional = emotionalWords.some(w => lowerTitle.includes(w));
    if (hasEmotional) {
      emotionalWordCount++;
    }

    // Check curiosity indicators
    const hasCuriosity = curiosityTriggers.some(trigger => lowerTitle.includes(trigger));
    if (hasCuriosity) {
      curiosityGapCount++;
    }
  }

  // Dihitung dari judul video nyata.
  const avgTitleLength = Math.round(totalTitleLength / sampleSize);
  const numericTitleUsageRatio = parseFloat((numericTitleCount / sampleSize).toFixed(2));
  const emotionalWordFrequency = parseFloat((emotionalWordCount / sampleSize).toFixed(2));
  const curiosityGapFrequency = parseFloat((curiosityGapCount / sampleSize).toFixed(2));

  // Densitas teks thumbnail: tidak ada sumber datanya → null (bukan 0.35 karangan).
  const thumbnailTextDensity: number | null = null;

  // Kadensi upload dari selisih tanggal publikasi nyata (median gap hari).
  const uploadCadence = inferUploadCadence(videos);

  return {
    avgTitleLength,
    numericTitleUsageRatio,
    emotionalWordFrequency,
    curiosityGapFrequency,
    thumbnailTextDensity,
    uploadCadence
  };
}

/** Kadensi dari median jeda antar tanggal publikasi; null bila < 2 tanggal valid. */
function inferUploadCadence(videos: Array<{ publishedAt?: string }>): string | null {
  const times = videos
    .map((v) => (v.publishedAt ? new Date(v.publishedAt).getTime() : NaN))
    .filter((t) => Number.isFinite(t))
    .sort((a, b) => a - b);
  if (times.length < 2) return null;
  const gaps: number[] = [];
  for (let i = 1; i < times.length; i++) {
    gaps.push((times[i] - times[i - 1]) / (1000 * 60 * 60 * 24));
  }
  gaps.sort((a, b) => a - b);
  const medianGap = gaps[Math.floor(gaps.length / 2)];
  if (medianGap <= 1.5) return 'Daily';
  if (medianGap <= 10) return 'Weekly';
  if (medianGap <= 40) return 'Monthly';
  return 'Irregular';
}
