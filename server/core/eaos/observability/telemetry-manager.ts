/**
 * @file telemetry-manager.ts
 * @description Telemetry Manager for EAOS v2.
 * Master coordinator for telemetry collection conforming to OpenTelemetry specifications.
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on OpenTelemetry pipeline coordination, provider lifecycle, and telemetry routing.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface TelemetryConfig {
  serviceName: string;
  environment: string;
  samplingRatio: number;
}

export class TelemetryManager {
  private static instance: TelemetryManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private config: TelemetryConfig = {
    serviceName: 'eaos-enterprise-kernel',
    environment: 'production',
    samplingRatio: 1.0
  };

  private constructor() {}

  public static getInstance(): TelemetryManager {
    if (!TelemetryManager.instance) {
      TelemetryManager.instance = new TelemetryManager();
    }
    return TelemetryManager.instance;
  }

  public getConfig(): TelemetryConfig {
    return this.config;
  }

  public async updateConfig(newConfig: Partial<TelemetryConfig>): Promise<TelemetryConfig> {
    this.config = { ...this.config, ...newConfig };
    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'observability.metrics.updated',
        source: 'telemetry-manager',
        payload: { serviceName: this.config.serviceName, samplingRatio: this.config.samplingRatio }
      })
    );
    return this.config;
  }
}
