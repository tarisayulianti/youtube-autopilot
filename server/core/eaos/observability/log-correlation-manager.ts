/**
 * @file log-correlation-manager.ts
 * @description Log Correlation Manager for EAOS v2.
 * Correlates application logs with trace IDs, execution IDs, workflow IDs, tenant IDs, and incoming API request IDs.
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on multi-dimensional log tagging, structured log enrichment, and log correlation index creation.
 */

export interface CorrelatedLogEntry {
  logId: string;
  traceId?: string;
  executionId?: string;
  workflowId?: string;
  tenantId?: string;
  requestId?: string;
  level: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';
  message: string;
  timestamp: Date;
}

export class LogCorrelationManager {
  private static instance: LogCorrelationManager;
  private logs: CorrelatedLogEntry[] = [];

  private constructor() {}

  public static getInstance(): LogCorrelationManager {
    if (!LogCorrelationManager.instance) {
      LogCorrelationManager.instance = new LogCorrelationManager();
    }
    return LogCorrelationManager.instance;
  }

  /**
   * Logs a correlated message tagged with trace and execution IDs.
   */
  public log(
    level: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR',
    message: string,
    context: { traceId?: string; executionId?: string; workflowId?: string; tenantId?: string; requestId?: string } = {}
  ): CorrelatedLogEntry {
    const entry: CorrelatedLogEntry = {
      logId: `log-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`,
      ...context,
      level,
      message,
      timestamp: new Date()
    };

    this.logs.push(entry);
    return entry;
  }

  public queryLogs(filter: { traceId?: string; executionId?: string; tenantId?: string }): CorrelatedLogEntry[] {
    return this.logs.filter(l => {
      if (filter.traceId && l.traceId !== filter.traceId) return false;
      if (filter.executionId && l.executionId !== filter.executionId) return false;
      if (filter.tenantId && l.tenantId !== filter.tenantId) return false;
      return true;
    });
  }
}
