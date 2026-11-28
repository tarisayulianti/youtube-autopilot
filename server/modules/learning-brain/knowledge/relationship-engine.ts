import { BrainRelationship } from '../learning-types.js';
import { getPatterns } from '../learning-db.js';

/**
 * RelationshipEngine
 * Dynamically computes and resolves link weights and directional strength between cognitive nodes.
 */
export function buildRelationships(): BrainRelationship[] {
  const patterns = getPatterns();
  const relationships: BrainRelationship[] = [];

  // Find pattern confidence scores to scale relationship strength dynamically
  const findConfidence = (id: string, def: number): number => {
    const p = patterns.find((x) => x.patternId === id);
    return p ? p.confidenceScore : def;
  };

  const ctrConf = findConfidence('pat-ctr-numbers', 0.85);
  const retConf = findConfidence('pat-ret-hook', 0.88);
  const pubConf = findConfidence('pat-pub-hours', 0.90);
  const thumbConf = findConfidence('pat-thumb-contrast', 0.78);

  // 1. Title/Thumbnail Contrast -> CTR Pattern
  relationships.push({
    sourceNode: 'node-title-pattern',
    targetNode: 'node-ctr-pattern',
    strength: parseFloat(((ctrConf + thumbConf) / 2).toFixed(2)),
    direction: 'amplifies'
  });

  relationships.push({
    sourceNode: 'node-thumb-pattern',
    targetNode: 'node-ctr-pattern',
    strength: parseFloat((thumbConf * 1.1).toFixed(2)),
    direction: 'triggers'
  });

  // 2. CTR Pattern -> Retention Pattern
  relationships.push({
    sourceNode: 'node-ctr-pattern',
    targetNode: 'node-retention-pattern',
    strength: parseFloat(((ctrConf + retConf) / 2).toFixed(2)),
    direction: 'primes'
  });

  // 3. Retention Pattern -> Audience Pattern
  relationships.push({
    sourceNode: 'node-retention-pattern',
    targetNode: 'node-audience-pattern',
    strength: parseFloat(((retConf + pubConf) / 2).toFixed(2)),
    direction: 'sustains'
  });

  // 4. Publishing Window -> Audience Pattern (direct impact)
  relationships.push({
    sourceNode: 'node-pub-hours',
    targetNode: 'node-audience-pattern',
    strength: pubConf,
    direction: 'synchronizes'
  });

  return relationships;
}
