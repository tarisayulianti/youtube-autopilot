/**
 * @file ga4-service.ts
 * @description API service Layer for GA4. Interacts with the GA4 Data API.
 * JUJUR: tanpa kredensial asli, fetchAnalytics MENOLAK (ConnectorNotConfiguredError)
 * — tidak ada lagi metrik karangan Math.random. Nilai default karangan
 * (950/41.2/1400/4500/82) dihapus: metrik yang tidak dikembalikan API = 0
 * (tidak ada data pada periode itu).
 */

import { GA4Credentials, GA4RawData } from "./ga4-types";
import { LocalCache, CircuitBreaker, RateLimiter, fetchWithTimeout } from "../core/connector-helper";
import { ConnectorNotConfiguredError } from "../core/connector-errors";

export class GA4Service {
  private cache = new LocalCache<GA4RawData>();
  private circuitBreaker = new CircuitBreaker(3, 30000); // Fail threshold 3, retry after 30s
  private rateLimiter = new RateLimiter(5, 0.01); // 5 tokens max, refills at 10 tokens/sec

  public async fetchAnalytics(creds: GA4Credentials): Promise<GA4RawData> {
    // Tanpa kredensial asli: tolak — jangan karang metrik.
    if (creds.isMock) {
      throw new ConnectorNotConfiguredError(
        "google-analytics-4",
        creds.missingCredentials ?? ["GA4_PROPERTY_ID", "GA4_API_KEY atau GA4_OAUTH_TOKEN"],
      );
    }

    const cacheKey = `ga4_analytics_${creds.propertyId}`;
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Rate Limiting check
    const hasToken = await this.rateLimiter.acquire();
    if (!hasToken) {
      throw new Error("GA4 API rate limit exceeded (Local Rate Limiter).");
    }

    // Execute within Circuit Breaker
    return this.circuitBreaker.execute(async () => {
      // Real query for GA4
      try {
        if (!creds.apiKey && !creds.oauthToken) throw new Error("Missing GA4 Credentials");
        const token = creds.oauthToken || creds.apiKey;
        const headers = {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        };
        const body = JSON.stringify({
          dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
          metrics: [
            { name: "activeUsers" },
            { name: "bounceRate" },
            { name: "sessions" },
            { name: "screenPageViews" },
            { name: "conversions" }
          ]
        });
        const res = await fetchWithTimeout(`https://analyticsdata.googleapis.com/v1beta/properties/${creds.propertyId}:runReport`, {
          method: "POST", headers, body
        });
        if (!res.ok) {
           throw new Error(`GA4 API error: ${res.status} ${res.statusText}`);
        }
        const data = await res.json();
        const row = data.rows?.[0]?.metricValues || [];

        // Metrik yang tidak dikembalikan API = 0 (tidak ada data), bukan angka karangan.
        const num = (v: string | undefined): number => {
          const n = Number(v);
          return Number.isFinite(n) ? n : 0;
        };
        const raw: GA4RawData = {
          activeUsers: num(row[0]?.value),
          bounceRate: num(row[1]?.value) * 100,
          sessions: num(row[2]?.value),
          pageViews: num(row[3]?.value),
          conversions: num(row[4]?.value),
          timestamp: new Date().toISOString(),
        };
        this.cache.set(cacheKey, raw, 10000);
        return raw;
      } catch (err: any) {
        throw new Error(`Failed to query GA4 Data API: ${err.message}`);
      }
    });
  }
}
