/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Tenant Telemetry Monitor
 *
 * HONESTY: tidak ada sumber telemetri tenant yang nyata (tidak ada
 * penghitung throughput/query per-tenant, tidak ada event aktivitas
 * tenant). DULU: throughputRps/dbQueryCount diisi angka karangan
 * (18.5 RPS, 4120 query, ...) lalu digoyang tiap panggil dengan
 * Math.random, dan lastActiveAt selalu "baru saja" (new Date()).
 * Sekarang: semua metrik null = belum terukur, status UNKNOWN.
 * Daftar tenant dipertahankan sebagai daftar seed/demo — BUKAN klaim
 * bahwa tenant-tenant ini aktif atau ada trafiknya.
 */

export interface TenantHealthStatus {
  tenantId: string;
  name: string;
  status: 'ACTIVE' | 'WARNING' | 'SUSPENDED' | 'UNKNOWN';
  // null = tidak ada pengukuran nyata untuk tenant ini.
  throughputRps: number | null;
  dbQueryCount: number | null;
  lastActiveAt: string | null;
}

export class TenantMonitor {
  private tenants: TenantHealthStatus[] = [
    { tenantId: 'tenant-acme', name: 'Acme Global Conglomerate', status: 'UNKNOWN', throughputRps: null, dbQueryCount: null, lastActiveAt: null },
    { tenantId: 'tenant-apex', name: 'Apex Capital Ventures', status: 'UNKNOWN', throughputRps: null, dbQueryCount: null, lastActiveAt: null },
    { tenantId: 'tenant-cyberdyne', name: 'Cyberdyne Systems Research', status: 'UNKNOWN', throughputRps: null, dbQueryCount: null, lastActiveAt: null }
  ];

  public getTenantHealth(): TenantHealthStatus[] {
    // TIDAK ada variasi "live" — tidak ada sumber pengukuran, jadi
    // kembalikan apa adanya (null = belum terukur), jangan karang angka.
    return this.tenants.map(t => ({ ...t }));
  }
}

export const tenantMonitor = new TenantMonitor();
