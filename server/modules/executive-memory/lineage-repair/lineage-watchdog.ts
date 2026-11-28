import { getMemoryDB, saveMemoryDB } from '../memory-db.js';
import { detectOrphanMemories } from './orphan-memory-detector.js';
import { MemoryWatchdogEvent } from '../memory-types.js';

export interface LineageRecommendation {
  targetId: string;
  sourceType: string;
  recommendation: string;
  severity: 'low' | 'medium' | 'high';
}

export function runLineageWatchdogAudit(): {
  raisedAlerts: number;
  unresolvedCount: number;
  recommendations: LineageRecommendation[];
} {
  const db = getMemoryDB();
  const orphans = detectOrphanMemories();
  const recommendations: LineageRecommendation[] = [];
  let raisedAlerts = 0;

  // 1. Audit Orphans and raise Watchdog Alert events in memory_watchdog_events
  const checkAndRaiseAlert = (id: string, message: string, severity: 'low' | 'medium' | 'high') => {
    const exists = db.memory_watchdog_events.some(
      e => e.eventType === 'BROKEN_RELATIONSHIP' && e.message.includes(id) && !e.resolved
    );

    if (!exists) {
      const alertEvent: MemoryWatchdogEvent = {
        id: `wde-lineage-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: new Date().toISOString(),
        eventType: 'BROKEN_RELATIONSHIP',
        message: `Lineage Corruption Threat in ID ${id}: ${message}`,
        severity,
        resolved: false
      };
      db.memory_watchdog_events.push(alertEvent);
      raisedAlerts++;
    }
  };

  // Run scans and populate recommendations
  for (const dec of orphans.orphanDecisions) {
    checkAndRaiseAlert(dec.id, `Decision '${dec.name}' is detached from any outcome.`, 'medium');
    recommendations.push({
      targetId: dec.id,
      sourceType: 'Decision',
      recommendation: `Establish decision outcome. Map an outcome node using recordOutcome().`,
      severity: 'medium'
    });
  }

  for (const out of orphans.orphanOutcomes) {
    checkAndRaiseAlert(out.id, `Outcome has invalid or missing decision parent link ID: ${out.decisionId}`, 'high');
    recommendations.push({
      targetId: out.id,
      sourceType: 'Outcome',
      recommendation: `Align with a matching decision. Use repair-engine relink heuristic or map decisionId explicitly.`,
      severity: 'high'
    });
  }

  for (const les of orphans.orphanLessons) {
    checkAndRaiseAlert(les.id, `Retrospective Lesson is missing its parent outcome target.`, 'high');
    recommendations.push({
      targetId: les.id,
      sourceType: 'Lesson',
      recommendation: `Reconnect is needed. Map associatedOutcomeId to a valid Outcome ID.`,
      severity: 'high'
    });
  }

  for (const knw of orphans.orphanKnowledgeNodes) {
    checkAndRaiseAlert(knw.id, `Institutional Knowledge '${knw.title}' is completely disconnected.`, 'low');
    recommendations.push({
      targetId: knw.id,
      sourceType: 'Knowledge',
      recommendation: `Form a synthetic linkage from matching lesson nodes to establish context-rich evidence paths.`,
      severity: 'low'
    });
  }

  // Save if any new alert was created
  if (raisedAlerts > 0) {
    db.lastWatchdogRun = new Date().toISOString();
    saveMemoryDB(db);
  }

  const unresolvedCount = db.memory_watchdog_events.filter(e => !e.resolved).length;

  return {
    raisedAlerts,
    unresolvedCount,
    recommendations
  };
}
