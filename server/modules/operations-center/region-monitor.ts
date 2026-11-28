/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Regional Infrastructure Availability Monitor
 *
 * HONESTY: tidak ada probe nyata ke region-region GCP (tidak ada ping /
 * health-check lintas region). DULU: latencyMs/availability diisi angka
 * karangan (14ms, 99.999%, ...) lalu digoyang tiap panggil dengan
 * Math.random. Sekarang: null = belum terukur, status UNKNOWN = belum
 * terkonfirmasi. Label region/lokasi dipertahankan sebagai daftar
 * region yang dikonfigurasi, bukan sebagai klaim kesehatan.
 */

export interface RegionHealthStatus {
  regionCode: string;
  locationName: string;
  // null = tidak ada pengukuran nyata untuk region ini.
  latencyMs: number | null;
  availability: number | null; // e.g. 99.999
  status: 'OPERATIONAL' | 'DEGRADED' | 'OUTAGE' | 'UNKNOWN';
}

export class RegionMonitor {
  private regions: RegionHealthStatus[] = [
    { regionCode: 'us-central1', locationName: 'Iowa, USA (Google Cloud)', latencyMs: null, availability: null, status: 'UNKNOWN' },
    { regionCode: 'europe-west3', locationName: 'Frankfurt, Germany (Google Cloud)', latencyMs: null, availability: null, status: 'UNKNOWN' },
    { regionCode: 'asia-southeast1', locationName: 'Singapore (Google Cloud)', latencyMs: null, availability: null, status: 'UNKNOWN' },
    { regionCode: 'us-east1', locationName: 'South Carolina, USA', latencyMs: null, availability: null, status: 'UNKNOWN' }
  ];

  public getRegionalHealth(): RegionHealthStatus[] {
    // TIDAK ada variasi "live" — tidak ada sumber pengukuran, jadi
    // kembalikan apa adanya (null = belum terukur), jangan karang angka.
    return this.regions.map(r => ({ ...r }));
  }
}

export const regionMonitor = new RegionMonitor();
