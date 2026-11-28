import { getPatterns, saveBrainNodes, saveBrainRelationships } from '../learning-db.js';
import { BrainNode, BrainRelationship } from '../learning-types.js';
import { buildRelationships } from './relationship-engine.js';

/**
 * KnowledgeGraphEngine
 * Converts disconnected structural patterns and outcome telemetry into a semantically mapped knowledge graph of nodes and edges.
 */
export function buildKnowledgeGraph(): { nodes: BrainNode[]; relationships: BrainRelationship[] } {
  const patterns = getPatterns();
  const nodes: BrainNode[] = [];

  // Find pattern scores to scale weights dynamically
  const getPatternMetric = (id: string, defaultConf: number, defaultWeight: number) => {
    const p = patterns.find((x) => x.patternId === id);
    if (p) {
      return {
        confidence: p.confidenceScore,
        weight: parseFloat((p.sampleSize / 100).toFixed(2)) // weight relative to sample volume
      };
    }
    return { confidence: defaultConf, weight: defaultWeight };
  };

  const ctrData = getPatternMetric('pat-ctr-numbers', 0.85, 0.75);
  const retData = getPatternMetric('pat-ret-hook', 0.88, 0.80);
  const pubData = getPatternMetric('pat-pub-hours', 0.90, 0.85);
  const thumbData = getPatternMetric('pat-thumb-contrast', 0.78, 0.65);

  // 1. Structural Pattern Nodes
  nodes.push({
    nodeId: 'node-title-pattern',
    label: 'Quantified Titles Patterns',
    nodeType: 'pattern',
    nodeWeight: ctrData.weight,
    confidenceScore: ctrData.confidence
  });

  nodes.push({
    nodeId: 'node-thumb-pattern',
    label: 'Contrast Color Outlines',
    nodeType: 'pattern',
    nodeWeight: thumbData.weight,
    confidenceScore: thumbData.confidence
  });

  nodes.push({
    nodeId: 'node-pub-hours',
    label: 'Peak Upload Windows Rule',
    nodeType: 'pattern',
    nodeWeight: pubData.weight,
    confidenceScore: pubData.confidence
  });

  // 2. Performance Metric Nodes
  nodes.push({
    nodeId: 'node-ctr-pattern',
    label: 'Click Through Index (CTR)',
    nodeType: 'metric',
    nodeWeight: 0.90,
    confidenceScore: 0.95
  });

  nodes.push({
    nodeId: 'node-retention-pattern',
    label: 'First 12s Retention Lock',
    nodeType: 'metric',
    nodeWeight: 0.85,
    confidenceScore: 0.92
  });

  // 3. Strategic Outcomes
  nodes.push({
    nodeId: 'node-audience-pattern',
    label: 'Core Audience Sustenance',
    nodeType: 'outcome',
    nodeWeight: 0.95,
    confidenceScore: 0.88
  });

  // Compile and store relationships
  const relationships = buildRelationships();

  saveBrainNodes(nodes);
  saveBrainRelationships(relationships);

  return { nodes, relationships };
}
