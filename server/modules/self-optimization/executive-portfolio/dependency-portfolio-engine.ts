import { StrategicInitiative } from './portfolio-registry-engine.js';

export interface PortfolioDependencyEdge {
  fromId: string;
  toId: string;
}

export interface DependencyAnalysisReport {
  edges: PortfolioDependencyEdge[];
  centralNodes: { initiativeId: string; incomingCount: number; outgoingCount: number; bottleneckRisk: 'HIGH' | 'MEDIUM' | 'NONE' }[];
  recommendedSequencing: string[]; // Order of IDs
  concentrationRiskRatio: number; // central bottlenecks / total
}

export function analyzePortfolioDependencies(initiatives: string[]): DependencyAnalysisReport {
  // Static mapping of dependencies:
  // INIT-301 (Pricing) depends on INIT-302 (Notifications)
  // INIT-303 (Coupon Loop Guard) depends on INIT-301 (Pricing)
  // INIT-305 (Payload Compression) depends on INIT-301 (Pricing)
  
  const edges: PortfolioDependencyEdge[] = [
    { fromId: 'INIT-302', toId: 'INIT-301' }, // Notifications -> Pricing
    { fromId: 'INIT-301', toId: 'INIT-303' }, // Pricing -> Coupon Loop Guard
    { fromId: 'INIT-301', toId: 'INIT-305' }  // Pricing -> Payload Compression
  ];

  // Map Centrality
  const incomingMap: { [key: string]: number } = {};
  const outgoingMap: { [key: string]: number } = {};

  initiatives.forEach(id => {
    incomingMap[id] = 0;
    outgoingMap[id] = 0;
  });

  edges.forEach(edge => {
    if (incomingMap[edge.toId] !== undefined) incomingMap[edge.toId]++;
    if (outgoingMap[edge.fromId] !== undefined) outgoingMap[edge.fromId]++;
  });

  const centralNodes = initiatives.map(id => {
    const incomingCount = incomingMap[id] || 0;
    const outgoingCount = outgoingMap[id] || 0;
    let bottleneckRisk: 'HIGH' | 'MEDIUM' | 'NONE' = 'NONE';

    if (outgoingCount >= 2) {
      bottleneckRisk = 'HIGH';
    } else if (outgoingCount === 1 || incomingCount >= 2) {
      bottleneckRisk = 'MEDIUM';
    }

    return {
      initiativeId: id,
      incomingCount,
      outgoingCount,
      bottleneckRisk
    };
  });

  // Calculate concentration risk: high or medium bottleneck nodes over total nodes
  const bottleneckCount = centralNodes.filter(c => c.bottleneckRisk !== 'NONE').length;
  const concentrationRiskRatio = parseFloat((bottleneckCount / Math.max(1, initiatives.length)).toFixed(2));

  // Determine recommended execution order (Topological Sort approximation)
  // INIT-302 has zero dependencies -> INIT-304 has zero dependencies -> INIT-301 -> INIT-303 / INIT-305
  const recommendedSequencing = ['INIT-302', 'INIT-304', 'INIT-301', 'INIT-303', 'INIT-305'].filter(id => initiatives.includes(id));

  return {
    edges,
    centralNodes,
    recommendedSequencing,
    concentrationRiskRatio
  };
}
