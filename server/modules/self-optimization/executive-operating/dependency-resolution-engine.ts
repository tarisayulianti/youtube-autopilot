export interface DependencyNode {
  initiativeId: string;
  name: string;
  module: string;
  dependencies: string[]; // List of prerequisite initiativeIds
  status: 'ACTIVE' | 'BLOCKED' | 'PENDING_APPROVAL' | 'RESOLVED';
  missingPrerequisites: string[];
  bottlenecks: string[];
}

const dependencyMap: DependencyNode[] = [
  {
    initiativeId: 'INIT-REV-25',
    name: 'Multi-Objective Pricing Boundary loops',
    module: 'M.25 Multi-Objective Optimization',
    dependencies: ['INIT-SEC-19'],
    status: 'ACTIVE',
    missingPrerequisites: [],
    bottlenecks: []
  },
  {
    initiativeId: 'INIT-REV-26',
    name: 'LTV Decision Intelligence Predictor',
    module: 'M.26 Decision Intelligence',
    dependencies: ['INIT-REV-25'],
    status: 'ACTIVE',
    missingPrerequisites: [],
    bottlenecks: ['Core Systems Engineering saturation']
  },
  {
    initiativeId: 'INIT-SEC-19',
    name: 'Staging Sandbox Coupon Abuse Gate',
    module: 'M.19 Sandbox Security',
    dependencies: [],
    status: 'RESOLVED',
    missingPrerequisites: [],
    bottlenecks: []
  },
  {
    initiativeId: 'INIT-LAT-15',
    name: 'Edge Static Payload Compression',
    module: 'M.15 Edge Compression',
    dependencies: ['INIT-SYS-18'],
    status: 'BLOCKED',
    missingPrerequisites: ['INIT-SYS-18 (System Integration Audit Approval)'],
    bottlenecks: ['Lead SRE Operational Overload']
  },
  {
    initiativeId: 'INIT-SYS-18',
    name: 'Unified Core Database Schema Audit',
    module: 'M.18 System Integration',
    dependencies: [],
    status: 'PENDING_APPROVAL',
    missingPrerequisites: [],
    bottlenecks: ['Executive Governance approval required']
  }
];

export function getDependencyTree(): DependencyNode[] {
  return dependencyMap;
}

export interface DependencyAnalysis {
  blockedCount: number;
  unmetPrerequisitesCount: number;
  unresolvedBottlenecks: string[];
}

export function analyzeDependencies(): DependencyAnalysis {
  let blockedCount = 0;
  let unmetPrerequisitesCount = 0;
  const bottlenecksSet = new Set<string>();

  dependencyMap.forEach(node => {
    if (node.status === 'BLOCKED') {
      blockedCount++;
    }
    unmetPrerequisitesCount += node.missingPrerequisites.length;
    node.bottlenecks.forEach(b => bottlenecksSet.add(b));
  });

  return {
    blockedCount,
    unmetPrerequisitesCount,
    unresolvedBottlenecks: Array.from(bottlenecksSet)
  };
}
