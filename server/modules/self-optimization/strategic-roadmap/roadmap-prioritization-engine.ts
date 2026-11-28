import { StrategicInitiative, mapInitiativeDependencies } from './initiative-dependency-mapper.js';

export interface PrioritizedInitiative extends StrategicInitiative {
  valueScore: number;       // 1-100
  feasibilityScore: number; // 1-100
  dependencyWeight: number; // Number of downstream dependents
  compositePriorityScore: number;
  priorityRank: number;
}

export function computeRoadmapPrioritization(): PrioritizedInitiative[] {
  const initiatives = mapInitiativeDependencies();

  const dependencyCounts = new Map<string, number>();
  initiatives.forEach(init => {
    init.dependencies.forEach(depId => {
      dependencyCounts.set(depId, (dependencyCounts.get(depId) || 0) + 1);
    });
  });

  const scoreMap: Record<string, { value: number; feasibility: number }> = {
    'INIT-M1-DRYRUN': { value: 88, feasibility: 92 },
    'INIT-M2-CONSISTENCY': { value: 94, feasibility: 85 },
    'INIT-M3-GOVERNANCE': { value: 96, feasibility: 90 },
    'INIT-M4-ORCHESTRATION': { value: 92, feasibility: 78 },
    'INIT-M5-AUTONOMY': { value: 98, feasibility: 65 }
  };

  const prioritized: PrioritizedInitiative[] = initiatives.map(init => {
    const scores = scoreMap[init.id] || { value: 80, feasibility: 80 };
    const depWeight = dependencyCounts.get(init.id) || 0;

    const compositePriorityScore = Math.round(
      scores.value * 0.5 + scores.feasibility * 0.3 + depWeight * 10
    );

    return {
      ...init,
      valueScore: scores.value,
      feasibilityScore: scores.feasibility,
      dependencyWeight: depWeight,
      compositePriorityScore,
      priorityRank: 0
    };
  });

  prioritized.sort((a, b) => b.compositePriorityScore - a.compositePriorityScore);

  prioritized.forEach((p, index) => {
    p.priorityRank = index + 1;
  });

  return prioritized;
}
