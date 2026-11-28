import { CreatorStyle } from './channel-twin-types.js';
import { getDB } from '../../db.js';

export function inferCreatorStyle(): CreatorStyle {
  const db = getDB();
  const videos = db.videos || [];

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

  // Base estimations if video count is empty
  const avgTitleLength = sampleSize > 0 ? Math.round(totalTitleLength / sampleSize) : 55;
  const numericTitleUsageRatio = sampleSize > 0 ? parseFloat((numericTitleCount / sampleSize).toFixed(2)) : 0.60;
  const emotionalWordFrequency = sampleSize > 0 ? parseFloat((emotionalWordCount / sampleSize).toFixed(2)) : 0.45;
  const curiosityGapFrequency = sampleSize > 0 ? parseFloat((curiosityGapCount / sampleSize).toFixed(2)) : 0.70;
  
  // High contrast indicator profiles tend to indicate low to moderate text overlay density
  const thumbnailTextDensity = 0.35; // stable, non-cluttered
  const uploadCadence = 'Weekly';

  return {
    avgTitleLength,
    numericTitleUsageRatio,
    emotionalWordFrequency,
    curiosityGapFrequency,
    thumbnailTextDensity,
    uploadCadence
  };
}
