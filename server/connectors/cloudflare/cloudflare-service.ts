/**
 * @file cloudflare-service.ts
 * @description API service Layer for Cloudflare. Interacts with the Cloudflare API.
 * JUJUR: tanpa kredensial asli, fetchZoneMetrics MENOLAK (ConnectorNotConfiguredError)
 * — tidak ada lagi metrik karangan Math.random. Dengan kredensial asli, token +
 * zoneId divalidasi lewat GET /zones/{zoneId}; metrik traffic (requests,
 * bandwidth, threats) memerlukan Cloudflare GraphQL Analytics API yang BELUM
 * diimplementasikan — jadi kembalikan error jujur 501, BUKAN konstanta karangan
 * (245000 / 82.4 / 15 GB / 1420) seperti dulu.
 */

import { CloudflareCredentials, CloudflareRawData } from "./cloudflare-types";
import { LocalCache, CircuitBreaker, RateLimiter, fetchWithTimeout } from "../core/connector-helper";
import { ConnectorNotConfiguredError, ConnectorNotImplementedError } from "../core/connector-errors";

export class CloudflareService {
  private cache = new LocalCache<CloudflareRawData>();
  private circuitBreaker = new CircuitBreaker(3, 30000); // Fail threshold 3, retry after 30s
  private rateLimiter = new RateLimiter(5, 0.01); // 5 tokens max, refills at 10 tokens/sec

  public async fetchZoneMetrics(creds: CloudflareCredentials): Promise<CloudflareRawData> {
    // Tanpa kredensial asli: tolak — jangan karang metrik.
    if (creds.isMock) {
      throw new ConnectorNotConfiguredError(
        "cloudflare-enterprise",
        creds.missingCredentials ?? ["CLOUDFLARE_ZONE_ID", "CLOUDFLARE_API_TOKEN"],
      );
    }

    const cacheKey = `cloudflare_metrics_${creds.zoneId}`;
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Rate Limiting check
    const hasToken = await this.rateLimiter.acquire();
    if (!hasToken) {
      throw new Error("Cloudflare API rate limit exceeded (Local Rate Limiter).");
    }

    // Execute within Circuit Breaker
    return this.circuitBreaker.execute(async () => {
      try {
        const token = creds.apiToken || process.env.CLOUDFLARE_API_TOKEN;
        if (!token) throw new Error("Missing Cloudflare API token");

        const headers = {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        };

        // Validasi kredensial + zoneId lewat endpoint zone (nyata).
        const res = await fetchWithTimeout(`https://api.cloudflare.com/client/v4/zones/${creds.zoneId}`, { headers });
        if (!res.ok) {
           throw new Error(`Cloudflare API error: ${res.status} ${res.statusText}`);
        }

        // Endpoint zone TIDAK mengembalikan metrik traffic. Metrik traffic
        // butuh Cloudflare GraphQL Analytics API — belum diimplementasikan.
        // Jujur: tolak, jangan kembalikan konstanta karangan.
        throw new ConnectorNotImplementedError(
          "cloudflare-enterprise",
          "Metrik zona Cloudflare (requests, bandwidth, threats) memerlukan Cloudflare GraphQL Analytics API — integrasi nyata belum diimplementasikan. Kredensial + zoneId sudah tervalidasi.",
        );
      } catch (err: any) {
        if (err instanceof ConnectorNotImplementedError) throw err;
        throw new Error(`Failed to query Cloudflare Data API: ${err.message}`);
      }
    });
  }
}
