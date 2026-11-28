import { StrategicDoctrine, DoctrineScore, DoctrineConflict } from './strategic-types';

export function calculateDoctrineScores(
  doctrines: StrategicDoctrine[],
  conflicts: DoctrineConflict[]
): DoctrineScore {
  // K4 — DULU: daftar kosong mengembalikan 95/95/100/100 karangan.
  // Sekarang: tidak ada doktrin = tidak ada yang terukur -> semua null.
  if (doctrines.length === 0) {
    return {
      id: `score-${Date.now()}`,
      overallDoctrineHealth: null,
      doctrineStability: null,
      constitutionIntegrity: null,
      conflictResolutionAccuracy: null,
      timestamp: Date.now()
    };
  }

  // Calculate Average Metrics for Active & Candidate nodes
  const activeAndCand = doctrines.filter(d => d.status === 'active' || d.status === 'candidate');
  
  let totalConfidence = 0;
  let totalReality = 0;
  let totalCausal = 0;
  let totalSurvival = 0;

  activeAndCand.forEach(d => {
    totalConfidence += d.confidence;
    totalReality += d.realitySupport;
    totalCausal += d.causalSupport;
    totalSurvival += d.survivalRate;
  });

  const count = activeAndCand.length || 1;
  const avgConfidence = totalConfidence / count;
  const avgReality = totalReality / count;
  const avgCausal = totalCausal / count;
  const avgSurvival = totalSurvival / count;

  // Formula: Global Doctrine Health Score
  const healthRaw = (avgConfidence * 0.3) + (avgReality * 0.3) + (avgCausal * 0.3) + (avgSurvival * 0.1);
  const overallDoctrineHealth = Math.round(healthRaw * 10) / 10;

  // Stability Index is penalized by active conflicts and non-active status ratios
  const totalCount = doctrines.length || 1;
  const nonActiveCount = doctrines.filter(d => d.status !== 'active').length;
  const conflictPenalty = conflicts.filter(c => !c.resolved).length * 15;
  const doctrineStability = Math.max(0, Math.min(100, Math.round((100 - (nonActiveCount / totalCount * 15) - conflictPenalty) * 10) / 10));

  // Constitution Integrity matches active doctrine weights
  const activeCount = doctrines.filter(d => d.status === 'active').length;
  const constitutionIntegrity = Math.max(50, Math.min(100, Math.round((100 - (nonActiveCount * 5)) * 10) / 10));

  // Conflict Resolution accuracy — null bila belum ada konflik yang bisa diukur
  const totalConflicts = conflicts.length;
  const resolvedConflicts = conflicts.filter(c => c.resolved).length;
  const conflictResolutionAccuracy: number | null = totalConflicts > 0 ? Math.round((resolvedConflicts / totalConflicts) * 100) : null;

  return {
    id: `score-${Date.now()}`,
    overallDoctrineHealth,
    doctrineStability,
    constitutionIntegrity,
    conflictResolutionAccuracy,
    timestamp: Date.now()
  };
}
