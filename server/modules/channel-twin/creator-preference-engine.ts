import { CreatorPreferences } from './channel-twin-types.js';
import { getDB } from '../../db.js';
import { getCreatorBehaviorPatterns } from '../learning-brain/learning-db.js';

export function inferCreatorPreferences(): CreatorPreferences | null {
  const db = getDB();
  const videos = db.videos || [];
  const behaviors = getCreatorBehaviorPatterns();

  // Tidak ada video dan tidak ada pola perilaku → tidak ada preferensi (bukan topik karangan).
  if (videos.length === 0 && behaviors.length === 0) {
    return null;
  }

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

  // Convert to affinity array — hanya dari frekuensi nyata; kosong bila tidak ada data.
  let topicPreferences = Object.entries(topicCounts).map(([topic, count]) => ({
    topic,
    affinity: Math.min(1.0, 0.4 + (count * 0.15))
  }));
  topicPreferences = topicPreferences.sort((a,b) => b.affinity - a.affinity).slice(0, 5);

  // Deduce Thumbnail Styles Affinity — hanya gaya yang punya sumber perilaku
  // yang mendapat affinity; sisanya null (bukan 0.82/0.75/0.40 karangan).
  let highlightGlowAffinity: number | null = null;
  const saturationHabit = behaviors.find(b => b.title.toLowerCase().includes('saturated') || b.behaviorId.includes('clickbait'));
  if (saturationHabit) {
    highlightGlowAffinity = parseFloat((saturationHabit.confidenceScore / 100).toFixed(2));
  }

  const thumbnailStyles = [
    { style: 'Neon Outlines / Cyber Glow', affinity: highlightGlowAffinity },
    { style: 'Clean Editorial Sans', affinity: null as number | null },
    { style: 'Technical Graph Overlays', affinity: null as number | null },
    { style: 'Minimalist Photographic', affinity: null as number | null }
  ];

  // Publishing Window hour affinities — dari distribusi jam publikasi video nyata.
  // Jam tanpa video = 0; bila tidak ada video sama sekali, seluruh daftar 0.
  const publishTimeAffinityList = buildPublishTimeAffinity(videos);

  return {
    topicPreferences,
    thumbnailStyles,
    publishTimeAffinityList
  };
}

/** Afinitas jam = proporsi video yang dipublikasikan pada jam itu (UTC); 0 bila tak ada video. */
function buildPublishTimeAffinity(videos: Array<{ publishedAt?: string }>): { hour: number; affinity: number }[] {
  const hourCounts = new Array<number>(24).fill(0);
  let total = 0;
  for (const v of videos) {
    if (!v.publishedAt) continue;
    const t = new Date(v.publishedAt).getTime();
    if (!Number.isFinite(t)) continue;
    hourCounts[new Date(t).getUTCHours()]++;
    total++;
  }
  return Array.from({ length: 24 }, (_, hour) => ({
    hour,
    affinity: total > 0 ? parseFloat((hourCounts[hour] / total).toFixed(2)) : 0
  }));
}
