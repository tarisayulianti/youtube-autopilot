/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Microservice Telemetry Hub
 */

import { operationsDb, SystemService } from './operations-db';

export class ServiceMonitor {
  public getMicroservicesState(): SystemService[] {
    return operationsDb.getServices();
  }
}

export const serviceMonitor = new ServiceMonitor();
