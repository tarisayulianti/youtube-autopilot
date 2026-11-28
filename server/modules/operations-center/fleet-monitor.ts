/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Fleet Orchestration Monitor
 */

export interface FleetNode {
  id: string;
  type: 'API' | 'WORKER' | 'MODEL_PROX' | 'DATABASE_REPLICA';
  region: string;
  cpuUsage: number;
  memoryUsage: number;
  status: 'ONLINE' | 'DRAINING' | 'OFFLINE';
  version: string;
}

export class FleetMonitor {
  private nodes: FleetNode[] = [
    { id: 'node-api-us-01', type: 'API', region: 'us-central1', cpuUsage: 42, memoryUsage: 58, status: 'ONLINE', version: 'v1.9.9' },
    { id: 'node-api-us-02', type: 'API', region: 'us-central1', cpuUsage: 38, memoryUsage: 61, status: 'ONLINE', version: 'v1.9.9' },
    { id: 'node-api-eu-01', type: 'API', region: 'europe-west1', cpuUsage: 55, memoryUsage: 72, status: 'ONLINE', version: 'v1.9.9' },
    { id: 'node-work-01', type: 'WORKER', region: 'us-central1', cpuUsage: 89, memoryUsage: 84, status: 'ONLINE', version: 'v1.9.9' },
    { id: 'node-db-01', type: 'DATABASE_REPLICA', region: 'us-central1', cpuUsage: 18, memoryUsage: 35, status: 'ONLINE', version: 'v1.9.8' }
  ];

  public getFleetNodes(): FleetNode[] {
    // Return with slight live variations
    return this.nodes.map(n => {
      if (n.status === 'ONLINE') {
        const deltaCpu = Math.floor((Math.random() - 0.5) * 6);
        const deltaMem = Math.floor((Math.random() - 0.5) * 4);
        return {
          ...n,
          cpuUsage: Math.min(99, Math.max(5, n.cpuUsage + deltaCpu)),
          memoryUsage: Math.min(99, Math.max(5, n.memoryUsage + deltaMem))
        };
      }
      return n;
    });
  }
}

export const fleetMonitor = new FleetMonitor();
