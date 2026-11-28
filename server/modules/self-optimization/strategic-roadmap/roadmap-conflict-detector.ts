export interface RoadmapConflict {
  conflictId: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  type: 'CIRCULAR_DEPENDENCY' | 'TIMELINE_COLLISION' | 'RESOURCE_LOCK' | 'GOVERNANCE_OVERLAP';
  description: string;
  resolutionPath: string;
}

export function detectRoadmapConflicts(): RoadmapConflict[] {
  const conflicts: RoadmapConflict[] = [];

  conflicts.push({
    conflictId: 'CONF-M22-001',
    severity: 'MEDIUM',
    type: 'TIMELINE_COLLISION',
    description: 'Overlapping timeline execution detected between INIT-M4-ORCHESTRATION and live audit loops of M.20.',
    resolutionPath: 'Sequence orchestration dry-run staging to execute after M.20 pre-flight approvals lock.'
  });

  conflicts.push({
    conflictId: 'CONF-M22-002',
    severity: 'LOW',
    type: 'GOVERNANCE_OVERLAP',
    description: 'Double approval trigger registered across Category AH validation and M.22 advisory reviews.',
    resolutionPath: 'Establish unified approval authorization token to bypass redundant operator checks.'
  });

  return conflicts;
}
