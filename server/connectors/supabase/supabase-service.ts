/**
 * @file supabase-service.ts
 * @description API service Layer for Supabase. Interacts with the Supabase API.
 * JUJUR: tanpa kredensial asli, fetchDbMetrics MENOLAK (ConnectorNotConfiguredError)
 * — tidak ada lagi metrik karangan Math.random. Dengan kredensial asli,
 * konektivitas + key divalidasi lewat GET {url}/rest/v1/; metrik database
 * (ukuran DB, jumlah baris, koneksi aktif, latensi) TIDAK disediakan PostgREST
 * — dulu dikembalikan sebagai konstanta karangan (1.2 GB / 4.5 jt / 12 / 14).
 * Metrik nyata memerlukan Supabase Management API yang belum diimplementasikan
 * — jadi kembalikan error jujur 501, bukan angka karangan.
 */

import { SupabaseCredentials, SupabaseRawData } from "./supabase-types";
import { LocalCache, CircuitBreaker, RateLimiter, fetchWithTimeout } from "../core/connector-helper";
import { ConnectorNotConfiguredError, ConnectorNotImplementedError } from "../core/connector-errors";

export class SupabaseService {
  private cache = new LocalCache<SupabaseRawData>();
  private circuitBreaker = new CircuitBreaker(3, 30000); // Fail threshold 3, retry after 30s
  private rateLimiter = new RateLimiter(5, 0.01); // 5 tokens max, refills at 10 tokens/sec

  public async fetchDbMetrics(creds: SupabaseCredentials): Promise<SupabaseRawData> {
    // Tanpa kredensial asli: tolak — jangan karang metrik.
    if (creds.isMock) {
      throw new ConnectorNotConfiguredError(
        "supabase-enterprise",
        creds.missingCredentials ?? ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY (atau SUPABASE_SERVICE_KEY)"],
      );
    }

    const cacheKey = `supabase_db_metrics_${creds.url}`;
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Rate Limiting check
    const hasToken = await this.rateLimiter.acquire();
    if (!hasToken) {
      throw new Error("Supabase API rate limit exceeded (Local Rate Limiter).");
    }

    // Execute within Circuit Breaker
    return this.circuitBreaker.execute(async () => {
      try {
        // Satu-satunya sumber kredensial: creds dari connector (jangan baca
        // env langsung di sini — dulu service memakai SUPABASE_SERVICE_KEY
        // sementara connector memakai SUPABASE_SERVICE_ROLE_KEY).
        const token = creds.serviceKey;
        if (!token) throw new Error("Missing Supabase Service Key");

        const headers = {
          "apikey": token,
          "Authorization": `Bearer ${token}`
        };

        // Validasi konektivitas + key lewat PostgREST (nyata).
        const res = await fetchWithTimeout(`${creds.url}/rest/v1/`, { headers });
        if (!res.ok) {
           throw new Error(`Supabase API error: ${res.status} ${res.statusText}`);
        }

        // PostgREST TIDAK mengembalikan metrik database. Metrik nyata butuh
        // Supabase Management API — belum diimplementasikan. Jujur: tolak,
        // jangan kembalikan konstanta karangan.
        throw new ConnectorNotImplementedError(
          "supabase-enterprise",
          "Metrik database Supabase (ukuran DB, jumlah baris, koneksi aktif, latensi) memerlukan Supabase Management API — integrasi nyata belum diimplementasikan. Konektivitas + service key sudah tervalidasi.",
        );
      } catch (err: any) {
        if (err instanceof ConnectorNotImplementedError) throw err;
        throw new Error(`Failed to query Supabase Data API: ${err.message}`);
      }
    });
  }
}
