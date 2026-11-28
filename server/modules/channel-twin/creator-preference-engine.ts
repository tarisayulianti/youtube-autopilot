import { CreatorPreferences } from './channel-twin-types.js';
import { getDB } from '../../db.js';
import { getCreatorBehaviorPatterns } from '../learning-brain/learning-db.js';

export function inferCreatorPreferences(): CreatorPreferences {
  const db = getDB();
  const videos = db.videos || [];
  const behaviors = getCreatorBehaviorPatterns();

  // Aggregate category / tag frequency
  const topicCounts: { [key: string]: number } = {};
  for (const v of videos) {
    if (v.category) {
      topicCounts[v.category] = (topicCounts[v.category] || 0) + 2;
    }
    const tags = v.tags || [];
    for (const tag of tags) {
      const mainTag = tag.toUpperCase();
      if (['GEMINI', 'AI', 'DEVELOPMENT', 'FULL STACK', 'DATABASES', 'SERVERS'].includes(mainTag)) {
        topicCounts[mainTag] = (topicCounts[mainTag] || 0) + 1;
      }
    }
  }

  // Convert to affinity array
  let topicPreferences = Object.entries(topicCounts).map(([topic, count]) => ({
    topic,
    affinity: Math.min(1.0, 0.4 + (count * 0.15))
  }));

  // Ensure default fallback topics if list is thin
  if (topicPreferences.length === 0) {
    topicPreferences = [
      { topic: 'AI Development', affinity: 0.95 },
      { topic: 'TypeScript Frameworks', affinity: 0.88 },
      { topic: 'SaaS Databases', affinity: 0.72 }
    ];
  } else {
    // Sort and limit
    topicPreferences = topicPreferences.sort((a,b) => b.affinity - a.affinity).slice(0, 5);
  }

  // Deduce Thumbnail Styles Affinity
  let highlightGlowAffinity = 0.50;
  const saturationHabit = behaviors.find(b => b.title.toLowerCase().includes('saturated') || b.behaviorId.includes('clickbait'));
  if (saturationHabit) {
    highlightGlowAffinity = parseFloat((saturationHabit.confidenceScore / 100).toFixed(2));
  }

  const thumbnailStyles = [
    { style: 'Neon Outlines / Cyber Glow', affinity: highlightGlowAffinity },
    { style: 'Clean Editorial Sans', affinity: 0.82 },
    { style: 'Technical Graph Overlays', affinity: 0.75 },
    { style: 'Minimalist Photographic', affinity: 0.40 }
  ];

  // Deduce Publishing Window hour affinities
  // Night upload preference (18:00 - 22:00 UTC) gets high score if nocturnal scheduling habit exists
  const nightUpload = behaviors.find(b => b.behaviorId === 'beh-night-upload');
  const baseNightWeight = nightUpload ? nightUpload.confidenceScore / 100 : 0.85;

  const publishTimeAffinityList = Array.from({ length: 24 }, (_, hour) => {
    let affinity = 0.15; // default day affinity
    if (hour >= 18 && hour <= 22) {
      affinity = baseNightWeight;
    } else if (hour >= 11 && hour <= 14) {
      affinity = 0.65; // mid-day spot
    }
    return { hour, affinity: parseFloat(affinity.toFixed(2)) };
  });

  return {
    topicPreferences,
    thumbnailStyles,
    publishTimeAffinityList
  };
}
