/**
 * @file observability-history-manager.ts
 * @description Observability History Manager for EAOS v2.
 * Stores immutable time-series historical logs of metrics, trace timelines, alerts, and system health records.
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on immutable time-series data archiving, history queries, and historical snapshot retrieval.
 */

export interface ObservabilityHistoryRecord {
  historyId: string;
  category: 'METRIC' | 'TRACE' | 'ALERT' | 'HEALTH';
  dataPayload: Record<string, any>;
  archivedAt: Date;
}

export class ObservabilityHistoryManager {
  private static instance: ObservabilityHistoryManager;
  private history: ObservabilityHistoryRecord[] = [];

  private constructor() {
    this.seedDefaultHistory();
  }

  public static getInstance(): ObservabilityHistoryManager {
    if (!ObservabilityHistoryManager.instance) {
      ObservabilityHistoryManager.instance = new ObservabilityHistoryManager();
    }
    return ObservabilityHistoryManager.instance;
  }

  private seedDefaultHistory(): void {
    this.history.push({
      historyId: 'hist-obs-001',
      category: 'HEALTH',
      dataPayload: { overallPlatformHealth: 98, evaluatedAt: new Date(Date.now() - 3600000) },
      archivedAt: new Date(Date.now() - 3600000)
    });
  }

  /**
   * Archives an observability data entry into history logs.
   */
  public archiveRecord(category: 'METRIC' | 'TRACE' | 'ALERT' | 'HEALTH', dataPayload: Record<string, any>): ObservabilityHistoryRecord {
    const record: ObservabilityHistoryRecord = {
      historyId: `hist-obs-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`,
      category,
      dataPayload,
      archivedAt: new Date()
    };

    this.history.push(record);
    return record;
  }

  public queryHistory(category?: 'METRIC' | 'TRACE' | 'ALERT' | 'HEALTH', limit = 100): ObservabilityHistoryRecord[] {
    let filtered = this.history;
    if (category) {
      filtered = filtered.filter(h => h.category === category);
    }
    return filtered.slice(-limit);
  }
}
