import { getMemoryDB, saveMemoryDB } from './memory-db.js';
import { MemoryWatchdogEvent } from './memory-types.js';

export function runMemoryWatchdogAudit(): MemoryWatchdogEvent[] {
  const db = getMemoryDB();
  const alerts: MemoryWatchdogEvent[] = [];

  // 1. Detect Weak Evidence
  for (const mem of db.executive_memories) {
    if (mem.evidenceStrengthScore < 70) {
      alerts.push({
        id: `wde-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: new Date().toISOString(),
        eventType: 'WEAK_EVIDENCE',
        message: `Memory '${mem.title}' relies on thin verification data (Strength: ${mem.evidenceStrengthScore}%).`,
        severity: 'medium',
        resolved: false
      });
    }
  }

  // 2. Detect Deprecated Lessons serving active knowledge
  for (const les of db.lessons_learned) {
    if (les.lifecycle === 'Deprecated') {
      const links = db.memory_relationships.filter(r => r.sourceType === 'Lesson' && r.sourceId === les.id && r.targetType === 'Knowledge');
      if (links.length > 0) {
        alerts.push({
          id: `wde-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          timestamp: new Date().toISOString(),
          eventType: 'DEPRECATED_LESSON',
          message: `Active knowledge base contains deprecated lessons source references (Lesson ID: ${les.id}).`,
          severity: 'high',
          resolved: false
        });
      }
    }
  }

  // 3. Detect Broken Relationships
  for (const rel of db.memory_relationships) {
    let sourceExists = false;
    let targetExists = false;

    if (rel.sourceType === 'Decision') sourceExists = db.decision_history.some(d => d.id === rel.sourceId);
    if (rel.sourceType === 'Outcome') sourceExists = db.decision_outcomes.some(o => o.id === rel.sourceId);
    if (rel.sourceType === 'Lesson') sourceExists = db.lessons_learned.some(l => l.id === rel.sourceId);
    if (rel.sourceType === 'Knowledge') sourceExists = db.institutional_knowledge.some(k => k.id === rel.sourceId);

    if (rel.targetType === 'Decision') targetExists = db.decision_history.some(d => d.id === rel.targetId);
    if (rel.targetType === 'Outcome') targetExists = db.decision_outcomes.some(o => o.id === rel.targetId);
    if (rel.targetType === 'Lesson') targetExists = db.lessons_learned.some(l => l.id === rel.targetId);
    if (rel.targetType === 'Knowledge') targetExists = db.institutional_knowledge.some(k => k.id === rel.targetId);

    if (!sourceExists || !targetExists) {
      alerts.push({
        id: `wde-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: new Date().toISOString(),
        eventType: 'BROKEN_RELATIONSHIP',
        message: `Graph relationship connection (ID: ${rel.id}, Label: ${rel.relationshipLabel}) contains a broken or missing node link.`,
        severity: 'medium',
        resolved: false
      });
    }
  }

  // Append any new alert that doesn't already have an identical message
  for (const alert of alerts) {
    const duplicate = db.memory_watchdog_events.some(x => x.message === alert.message && !x.resolved);
    if (!duplicate) {
      db.memory_watchdog_events.unshift(alert);
    }
  }

  db.lastWatchdogRun = new Date().toISOString();
  saveMemoryDB(db);
  return db.memory_watchdog_events;
}

export function resolveWatchdogAlert(alertId: string): void {
  const db = getMemoryDB();
  const index = db.memory_watchdog_events.findIndex(x => x.id === alertId);
  if (index !== -1) {
    db.memory_watchdog_events[index].resolved = true;
    saveMemoryDB(db);
  }
}
