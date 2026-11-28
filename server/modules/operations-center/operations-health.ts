/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Platform Health Aggregation Subsystem
 */

import { operationsDb } from './operations-db';

export interface ComprehensivePlatformHealth {
  overallStatus: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  score: number;
  subsystems: Record<string, 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY'>;
  checkedAt: string;
}

export class OperationsHealthEngine {
  public static getComprehensiveReport(): ComprehensivePlatformHealth {
    const services = operationsDb.getServices();
    
    // Check for open P1 or P2 incidents
    const openIncidents = operationsDb.getIncidents().filter(i => i.status !== 'RESOLVED');
    const hasP1 = openIncidents.some(i => i.severity === 'P1');
    const hasP2 = openIncidents.some(i => i.severity === 'P2');

    let overallStatus: ComprehensivePlatformHealth['overallStatus'] = 'HEALTHY';
    let score = 100;

    if (hasP1) {
      overallStatus = 'UNHEALTHY';
      score = 45;
    } else if (hasP2) {
      overallStatus = 'DEGRADED';
      score = 78;
    }

    // Map systems health
    const subsystems: Record<string, 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY'> = {};
    services.forEach(s => {
      subsystems[s.name] = s.status;
    });

    return {
      overallStatus,
      score,
      subsystems,
      checkedAt: new Date().toISOString()
    };
  }
}
