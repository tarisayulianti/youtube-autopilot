/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Fleet Orchestration Monitor
 *
 * HONESTY: tidak ada sumber telemetri per-node yang nyata di aplikasi ini
 * (node-node di bawah ini bukan host yang bisa di-probe — tidak ada agen
 * monitoring, tidak ada endpoint metrik per-node). DULU: cpuUsage/memoryUsage
 * diisi angka karangan (42/38/55/...) lalu digoyang tiap panggil dengan
 * Math.random (random-walk). Sekarang: null = belum terukur. Nilai host
 * yang BENAR-BENAR nyata (CPU dari os.loadavg, memori dari os.totalmem /
 * os.freemem) sudah tersedia lewat server/core/observability/metrics-engine
 * (systemResources) — tapi itu metrik host proses ini, bukan metrik
 * node-node fleet fiktif di bawah, jadi TIDAK ditempel ke node mana pun.
 */

export interface FleetNode {
  id: string;
  type: 'API' | 'WORKER' | 'MODEL_PROX' | 'DATABASE_REPLICA';
  region: string;
  // null = tidak ada pengukuran nyata untuk node ini.
  cpuUsage: number | null;
  memoryUsage: number | null;
  status: 'ONLINE' | 'DRAINING' | 'OFFLINE' | 'UNKNOWN';
  version: string;
}

export class FleetMonitor {
  private nodes: FleetNode[] = [
    { id: 'node-api-us-01', type: 'API', region: 'us-central1', cpuUsage: null, memoryUsage: null, status: 'UNKNOWN', version: 'v1.9.9' },
    { id: 'node-api-us-02', type: 'API', region: 'us-central1', cpuUsage: null, memoryUsage: null, status: 'UNKNOWN', version: 'v1.9.9' },
    { id: 'node-api-eu-01', type: 'API', region: 'europe-west1', cpuUsage: null, memoryUsage: null, status: 'UNKNOWN', version: 'v1.9.9' },
    { id: 'node-work-01', type: 'WORKER', region: 'us-central1', cpuUsage: null, memoryUsage: null, status: 'UNKNOWN', version: 'v1.9.9' },
    { id: 'node-db-01', type: 'DATABASE_REPLICA', region: 'us-central1', cpuUsage: null, memoryUsage: null, status: 'UNKNOWN', version: 'v1.9.8' }
  ];

  public getFleetNodes(): FleetNode[] {
    // TIDAK ada variasi "live" — tidak ada sumber pengukuran, jadi
    // kembalikan apa adanya (null = belum terukur), jangan karang angka.
    return this.nodes.map(n => ({ ...n }));
  }
}

export const fleetMonitor = new FleetMonitor();
