/**
 * @file gsc-service.ts
 * @description API service Layer for Google Search Console. Interacts with the GSC API.
 * JUJUR: tanpa kredensial asli, fetchSearchPerformance MENOLAK
 * (ConnectorNotConfiguredError) — tidak ada lagi metrik karangan Math.random.
 * Nilai default karangan (340/12500/12.4/2.7) dihapus: tanpa baris data = 0.
 * Rentang tanggal yang tadinya hardcode 2023-01-01..31 diganti 28 hari terakhir,
 * dan CTR / posisi rata-rata kini dihitung dari seluruh baris, bukan baris pertama.
 */

import { GSCCredentials, GSCRawData } from "./gsc-types";
import { LocalCache, CircuitBreaker, RateLimiter, fetchWithTimeout } from "../core/connector-helper";
import { ConnectorNotConfiguredError } from "../core/connector-errors";

export class GSCService {
  private cache = new LocalCache<GSCRawData>();
  private circuitBreaker = new CircuitBreaker(3, 30000); // Fail threshold 3, retry after 30s
  private rateLimiter = new RateLimiter(5, 0.01); // 5 tokens max, refills at 10 tokens/sec

  public async fetchSearchPerformance(creds: GSCCredentials): Promise<GSCRawData> {
    // Tanpa kredensial asli: tolak — jangan karang metrik.
    if (creds.isMock) {
      throw new ConnectorNotConfiguredError(
        "google-search-console",
        creds.missingCredentials ?? ["GSC_SITE_URL", "GSC_API_KEY atau GSC_OAUTH_TOKEN"],
      );
    }

    const cacheKey = `gsc_performance_${creds.siteUrl}`;
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Rate Limiting check
    const hasToken = await this.rateLimiter.acquire();
    if (!hasToken) {
      throw new Error("GSC API rate limit exceeded (Local Rate Limiter).");
    }

    // Execute within Circuit Breaker
    return this.circuitBreaker.execute(async () => {
      // Real query for GSC
      try {
        if (!creds.apiKey && !creds.oauthToken) throw new Error("Missing GSC Credentials");
        const token = creds.oauthToken || creds.apiKey;
        const headers = {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        };
        // 28 hari terakhir (dulu hardcode Januari 2023 — data basi).
        const fmt = (d: Date) => d.toISOString().slice(0, 10);
        const endDate = fmt(new Date());
        const startDate = fmt(new Date(Date.now() - 28 * 24 * 3600 * 1000));
        const body = JSON.stringify({
          startDate,
          endDate,
          dimensions: ["query"],
          rowLimit: 1000
        });
        const siteUrlEncoded = encodeURIComponent(creds.siteUrl);
        const res = await fetchWithTimeout(`https://searchconsole.googleapis.com/webmasters/v3/sites/${siteUrlEncoded}/searchAnalytics/query`, {
          method: "POST", headers, body
        });
        if (!res.ok) {
           throw new Error(`GSC API error: ${res.status} ${res.statusText}`);
        }
        const data = await res.json();
        const rows: any[] = Array.isArray(data.rows) ? data.rows : [];
        // Agregasi jujur dari SELURUH baris; tanpa baris = 0 (tidak ada data).
        const num = (v: any): number => {
          const n = Number(v);
          return Number.isFinite(n) ? n : 0;
        };
        const clicks = rows.reduce((acc, row) => acc + num(row.clicks), 0);
        const impressions = rows.reduce((acc, row) => acc + num(row.impressions), 0);
        const averagePosition = impressions > 0
          ? rows.reduce((acc, row) => acc + num(row.position) * num(row.impressions), 0) / impressions
          : 0;
        const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
        const raw: GSCRawData = {
          clicks,
          impressions,
          averagePosition: parseFloat(averagePosition.toFixed(1)),
          ctr: parseFloat(ctr.toFixed(2)),
          timestamp: new Date().toISOString(),
        };
        this.cache.set(cacheKey, raw, 10000);
        return raw;
      } catch (err: any) {
        throw new Error(`Failed to query GSC Data API: ${err.message}`);
      }
    });
  }
}
