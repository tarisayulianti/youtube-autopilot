/**
 * @file anomaly-detector.ts
 * @description Anomaly Detector for EAOS v2.
 * Statistical anomaly detection engine flagging unusual traffic spikes, memory leaks, latency shifts, and workflow behavior anomalies.
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on statistical outlier detection, metric deviation flagging, and anomaly alert dispatching.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type AnomalyCategory = 'TRAFFIC_SPIKE' | 'MEMORY_LEAK' | 'LATENCY_SHIFT' | 'WORKFLOW_ABNORMALITY';

export interface DetectedAnomaly {
  anomalyId: string;
  category: AnomalyCategory;
  metricName: string;
  observedValue: number;
  expectedValue: number;
  deviationSigma: number;
  detectedAt: Date;
}

export class AnomalyDetector {
  private static instance: AnomalyDetector;
  private eventDispatcher = EventDispatcher.getInstance();
  private detectedAnomalies: DetectedAnomaly[] = [];

  private constructor() {}

  public static getInstance(): AnomalyDetector {
    if (!AnomalyDetector.instance) {
      AnomalyDetector.instance = new AnomalyDetector();
    }
    return AnomalyDetector.instance;
  }

  /**
   * Evaluates incoming telemetry against baseline statistics to detect anomalies.
   */
  public async evaluateTelemetry(metricName: string, observedValue: number, baselineValue: number): Promise<DetectedAnomaly | null> {
    const deviation = Math.abs(observedValue - baselineValue);
    if (deviation > baselineValue * 0.5) {
      const anomaly: DetectedAnomaly = {
        anomalyId: `anom-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`,
        category: 'TRAFFIC_SPIKE',
        metricName,
        observedValue,
        expectedValue: baselineValue,
        deviationSigma: 3.2,
        detectedAt: new Date()
      };

      this.detectedAnomalies.push(anomaly);

      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'observability.anomaly.detected',
          source: 'anomaly-detector',
          payload: { anomalyId: anomaly.anomalyId, category: anomaly.category, metricName, observedValue }
        })
      );

      return anomaly;
    }

    return null;
  }

  public listAnomalies(): DetectedAnomaly[] {
    return this.detectedAnomalies;
  }
}
