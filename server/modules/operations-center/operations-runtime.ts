/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Operations Center Non-Blocking Daemon Loop
 */

import { operationsEngine } from './operations-engine';
import { operationsDb } from './operations-db';

export class OperationsRuntime {
  private static timer: NodeJS.Timeout | null = null;

  public static start(): void {
    if (this.timer) return;
    console.log('[OPERATIONS RUNTIME] Production Operations Center Daemon Started.');

    this.timer = setInterval(() => {
      this.tick();
    }, 45000); // Ticks every 45 seconds to refresh telemetry variations
  }

  public static stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
      console.log('[OPERATIONS RUNTIME] Production Operations Center Daemon Stopped.');
    }
  }

  private static tick(): void {
    try {
      // Simulate operations telemetry tick
      operationsEngine.triggerServiceMetricsRefresh();

      // Check capacity levels to alert if close to exhaust — only when
      // usage & forecast are actually measured (both null-safe; null
      // means "belum terukur", so no warning is emitted from no data).
      const metrics = operationsDb.getCapacityMetrics();
      metrics.forEach(m => {
        if (m.currentUsage != null && m.forecastedExhaustionDays != null && m.currentUsage >= m.capacityLimit * 0.95 && m.forecastedExhaustionDays > 0) {
          operationsDb.logOpsAudit('CAPACITY_ENGINE', 'RESOURCE_EXHAUSTION_WARNING', `Resource '${m.resource}' is exceeding 95% threshold.`);
        }
      });
    } catch (err) {
      console.error('[OPERATIONS RUNTIME] Error in telemetry tick:', err);
    }
  }
}
