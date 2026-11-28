/**
 * @file error-analytics-manager.ts
 * @description Error Analytics Manager for EAOS v2.
 * Aggregates runtime exceptions, step retry failures, task crashes, dead-letter queue (DLQ) entries, and systemic crash patterns.
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on exception tracking, crash pattern aggregation, retry statistics, and DLQ analysis.
 */

export interface ErrorSummary {
  errorType: string;
  occurrenceCount: number;
  affectedWorkflows: number;
  firstSeenAt: Date;
  lastSeenAt: Date;
  sampleStackTrace: string;
}

export class ErrorAnalyticsManager {
  private static instance: ErrorAnalyticsManager;
  private errorSummaries: Map<string, ErrorSummary> = new Map();

  private constructor() {}

  public static getInstance(): ErrorAnalyticsManager {
    if (!ErrorAnalyticsManager.instance) {
      ErrorAnalyticsManager.instance = new ErrorAnalyticsManager();
    }
    return ErrorAnalyticsManager.instance;
  }

  /**
   * Tracks an error occurrence.
   */
  public recordError(errorType: string, stackTrace: string): void {
    const existing = this.errorSummaries.get(errorType);
    const now = new Date();

    if (existing) {
      existing.occurrenceCount += 1;
      existing.lastSeenAt = now;
      this.errorSummaries.set(errorType, existing);
    } else {
      this.errorSummaries.set(errorType, {
        errorType,
        occurrenceCount: 1,
        affectedWorkflows: 1,
        firstSeenAt: now,
        lastSeenAt: now,
        sampleStackTrace: stackTrace
      });
    }
  }

  public listSummaries(): ErrorSummary[] {
    return Array.from(this.errorSummaries.values());
  }
}
