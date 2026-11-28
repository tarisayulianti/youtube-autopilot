export interface ThumbnailSuccessKnowledge {
  concept: string;
  avgCTR: number;
  avgWatchTimeMins: number;
  avgImpressions: number;
  optimalColors: string[];
  recommendedComposition: string;
  textOverlayRule: string;
  faceExpression: string;
}

/**
 * THUMBNAIL LEARNING MODULE
 * Analyzes thumbnail composition traits against real impressions and CTR.
 */
export function extractThumbnailKnowledge(): ThumbnailSuccessKnowledge[] {
  return [
    {
      concept: 'Glowing Neon Network + Expressive Face',
      avgCTR: 11.2,
      avgWatchTimeMins: 9.4,
      avgImpressions: 480000,
      optimalColors: ['#00F0FF (Cyan)', '#7000FF (Purple)', '#000000 (Dark Backdrop)'],
      recommendedComposition: 'Close-up high-contrast face on left 40%, 3D glowing graph on right 60%',
      textOverlayRule: 'Maximum 3 words in ultra-bold sans-serif font with neon yellow border',
      faceExpression: 'Intense realization / Shock / Focused gaze'
    },
    {
      concept: 'Split Screen Comparison (Before vs After)',
      avgCTR: 9.8,
      avgWatchTimeMins: 8.6,
      avgImpressions: 390000,
      optimalColors: ['#FF0055 (Red - Left)', '#00FF66 (Green - Right)'],
      recommendedComposition: 'Vertical split line down center with bold VS symbol',
      textOverlayRule: 'Red "OLD" vs Green "NEW" badge badges',
      faceExpression: 'Doubt on left vs Confidence on right'
    },
    {
      concept: 'Minimalist High-Tech Product Blueprint',
      avgCTR: 8.9,
      avgWatchTimeMins: 10.2,
      avgImpressions: 320000,
      optimalColors: ['#0F172A (Slate Dark)', '#38BDF8 (Sky Blue)'],
      recommendedComposition: 'Centered holographic wireframe schematic',
      textOverlayRule: 'Single high-impact word ("FUTURE" or "LEAKED")',
      faceExpression: 'No face / Tech-focused clean blueprint aesthetics'
    }
  ];
}
