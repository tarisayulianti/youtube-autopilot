import { getMemoryDB } from '../memory-db.js';

export interface DriftAnomaly {
  id: string;
  timestamp: string;
  sourceId: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
}

export interface MemoryDriftMetrics {
  driftIndex: number; // 0 to 100 representing divergence/contradictions
  varianceFactor: number;
  anomaliesDetected: DriftAnomaly[];
  activeContradictionsCount: number;
}

export function detectMemoryDrifts(): MemoryDriftMetrics {
  const db = getMemoryDB();
  const anomalies: DriftAnomaly[] = [];
  let activeContradictionsCount = 0;

  // 1. Check for registered contradictions in watchdog
  const contradictionEvents = db.memory_watchdog_events.filter(
    e => e.eventType === 'CONTRADICTION' && !e.resolved
  );
  activeContradictionsCount = contradictionEvents.length;

  for (const event of contradictionEvents) {
    anomalies.push({
      id: `drf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: event.timestamp,
      sourceId: event.id,
      description: `Watchdog contradiction alert: ${event.message}`,
      severity: 'high'
    });
  }

  // 2. Identify significant shifts (such as a decision with high confidence yielding a catastrophic Failure outcome)
  for (const dec of db.decision_history) {
    if (dec.outcomeId) {
      const outcome = db.decision_outcomes.find(o => o.id === dec.outcomeId);
      if (outcome && outcome.outcomeType === 'Failure' && dec.confidence >= 95) {
        anomalies.push({
          id: `drf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          timestamp: outcome.timestamp,
          sourceId: dec.id,
          description: `Confidence-Reality Drift: Decision '${dec.decisionName}' registered 95%+ confidence but resulted in Failure.`,
          severity: 'medium'
        });
      }
    }
  }

  // 3. Check for multiple lessons pointing to opposite instructions for identical categories if custom definitions existed.
  // For standard checks, compute safe drift indexes
  const totalDecisions = db.decision_history.length;
  const failureCount = db.decision_outcomes.filter(o => o.outcomeType === 'Failure').length;
  const failureRatio = totalDecisions > 0 ? (failureCount / totalDecisions) : 0;

  const driftIndex = Math.min(100, Math.round(activeContradictionsCount * 15 + anomalies.length * 5 + failureRatio * 20));
  const varianceFactor = parseFloat((0.2 * anomalies.length + failureRatio * 2).toFixed(2));

  return {
    driftIndex,
    varianceFactor,
    anomaliesDetected: anomalies,
    activeContradictionsCount
  };
}
