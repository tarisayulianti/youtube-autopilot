import { runMemoryRelinkRepair, RepairLog } from './knowledge-relink-engine.js';
import { detectOrphanMemories, OrphanReport } from './orphan-memory-detector.js';
import { computeLineageHealth, LineageHealthMetrics } from './lineage-health-score.js';
import { runLineageWatchdogAudit, LineageRecommendation, LineageRecommendation as Rec } from './lineage-watchdog.js';

export interface LineageRepairResult {
  timestamp: string;
  beforeOrphansCount: number;
  afterOrphans: OrphanReport;
  repairLogs: RepairLog[];
  metrics: LineageHealthMetrics;
  watchdogResult: {
    raisedAlerts: number;
    unresolvedCount: number;
    recommendations: Rec[];
  };
}

export function runLineageRepairSystem(): LineageRepairResult {
  // 1. Snapshot prior state
  const beforeOrphans = detectOrphanMemories();
  const beforeCount = 
    beforeOrphans.orphanDecisions.length + 
    beforeOrphans.orphanOutcomes.length + 
    beforeOrphans.orphanLessons.length + 
    beforeOrphans.orphanKnowledgeNodes.length;

  // 2. Perform automated heals
  const repairLogs = runMemoryRelinkRepair();

  // 3. Diagnose after-repair states
  const afterOrphans = detectOrphanMemories();
  const metrics = computeLineageHealth();
  const watchdogResult = runLineageWatchdogAudit();

  return {
    timestamp: new Date().toISOString(),
    beforeOrphansCount: beforeCount,
    afterOrphans,
    repairLogs,
    metrics,
    watchdogResult
  };
}
