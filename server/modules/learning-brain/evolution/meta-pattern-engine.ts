import { getPatterns, getMetaPatterns, saveMetaPatterns } from '../learning-db.js';
import { BrainMetaPattern, BrainPattern } from '../learning-types.js';

/**
 * MetaPatternEngine
 * Groups lower-level tactical patterns into strategic higher-order meta knowledge.
 * Example: Aggregates listicles/numbers inside titles and urgency keywords into 'Quantified Urgency' framework.
 */
export function runMetaPatternAggregation(): BrainMetaPattern[] {
  const patterns = getPatterns();
  const metaPatterns: BrainMetaPattern[] = [];
  const now = new Date().toISOString();

  // 1. Group CTR and SEO title/heading adjustments -> "Cognitive Framing & Quantification"
  const titlePatterns = patterns.filter(p => p.patternType === 'CTR Pattern' || p.patternType === 'SEO Pattern');
  if (titlePatterns.length >= 1) {
    const totalImpact = titlePatterns.reduce((acc, p) => {
      // Find numbers like +18% or 12.4%
      const match = p.correlationMetric.match(/([+-]?\d+(?:\.\d+)?)/);
      return acc + (match ? Math.abs(parseFloat(match[1])) : 10);
    }, 0);
    const avgImpact = parseFloat((totalImpact / titlePatterns.length).toFixed(1));

    metaPatterns.push({
      metaPatternId: 'meta-framing-quantification',
      title: 'Cognitive Framing & Logical Quantification',
      description: 'Combines direct listicle numbering with strict value framing. Higher order indexing proves viewers select structured value-claims (e.g. counting units, concise limits) over flowery language.',
      supportCount: titlePatterns.length,
      confidenceScore: parseFloat((0.75 + Math.min(0.2, titlePatterns.length * 0.05)).toFixed(2)),
      impactScore: avgImpact,
      createdAt: now
    });
  }

  // 2. Group Retention & Thumbnail -> "Attention Capture Velocity (ACV)"
  const visualPatterns = patterns.filter(p => p.patternType === 'Retention Pattern' || p.patternType === 'Thumbnail Pattern');
  if (visualPatterns.length >= 1) {
    const totalImpact = visualPatterns.reduce((acc, p) => {
      const match = p.correlationMetric.match(/([+-]?\d+(?:\.\d+)?)/);
      return acc + (match ? Math.abs(parseFloat(match[1])) : 12);
    }, 0);
    const avgImpact = parseFloat((totalImpact / visualPatterns.length).toFixed(1));

    metaPatterns.push({
      metaPatternId: 'meta-attention-velocity',
      title: 'Attention Capture Velocity (ACV)',
      description: 'Merges first 12-second visual scripting rules with high-contrast, saturated thumbnails. Synthesizes immediate viewer recognition with quick cognitive retention locks.',
      supportCount: visualPatterns.length,
      confidenceScore: parseFloat((0.80 + Math.min(0.15, visualPatterns.length * 0.04)).toFixed(2)),
      impactScore: avgImpact,
      createdAt: now
    });
  }

  // 3. Group Publishing & Audience -> "Peak Resonance Synchronization"
  const audiencePatterns = patterns.filter(p => p.patternType === 'Publishing Pattern' || p.patternType === 'Audience Pattern');
  if (audiencePatterns.length >= 1) {
    const totalImpact = audiencePatterns.reduce((acc, p) => {
      const match = p.correlationMetric.match(/([+-]?\d+(?:\.\d+)?)/);
      return acc + (match ? Math.abs(parseFloat(match[1])) : 15);
    }, 0);
    const avgImpact = parseFloat((totalImpact / audiencePatterns.length).toFixed(1));

    metaPatterns.push({
      metaPatternId: 'meta-peak-resonance',
      title: 'Peak Resonance Synchronization',
      description: 'Links peak audience activity windows (18:00 - 21:00) with visual developers segments. Aligning content drops with physical audience availability minimizes algorithmic decay.',
      supportCount: audiencePatterns.length,
      confidenceScore: parseFloat((0.78 + Math.min(0.2, audiencePatterns.length * 0.05)).toFixed(2)),
      impactScore: avgImpact,
      createdAt: now
    });
  }

  // Fallback defaults if no patterns found
  if (metaPatterns.length === 0) {
    metaPatterns.push({
      metaPatternId: 'meta-fallback-system',
      title: 'Multivariable Performance Calibration',
      description: 'Synthesizing combined feedback across several low-level channels to target early recommendation index algorithms.',
      supportCount: 2,
      confidenceScore: 0.70,
      impactScore: 12.5,
      createdAt: now
    });
  }

  saveMetaPatterns(metaPatterns);
  return metaPatterns;
}
