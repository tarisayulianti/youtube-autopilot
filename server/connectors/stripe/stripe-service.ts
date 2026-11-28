/**
 * @file stripe-service.ts
 * @description API service Layer for Stripe. Interacts with the Stripe API.
 * JUJUR: tanpa kredensial asli, fetchRevenueMetrics MENOLAK
 * (ConnectorNotConfiguredError) — tidak ada lagi metrik karangan Math.random.
 * Dengan kredensial asli, key divalidasi lewat GET /v1/balance; metrik revenue
 * (MRR, gross volume, langganan aktif, churn) TIDAK BISA diturunkan dari
 * balance — dulu MRR diisi saldo balance, grossVolume = saldo x 10 (dikarang),
 * langganan 420 dan churn 1.2 hardcode. Agregasi nyata (/v1/subscriptions,
 * /v1/charges, /v1/prices) belum diimplementasikan — jadi kembalikan error
 * jujur 501, bukan angka karangan.
 */

import { StripeCredentials, StripeRawData } from "./stripe-types";
import { LocalCache, CircuitBreaker, RateLimiter, fetchWithTimeout } from "../core/connector-helper";
import { ConnectorNotConfiguredError, ConnectorNotImplementedError } from "../core/connector-errors";

export class StripeService {
  private cache = new LocalCache<StripeRawData>();
  private circuitBreaker = new CircuitBreaker(3, 30000); // Fail threshold 3, retry after 30s
  private rateLimiter = new RateLimiter(5, 0.01); // 5 tokens max, refills at 10 tokens/sec

  public async fetchRevenueMetrics(creds: StripeCredentials): Promise<StripeRawData> {
    // Tanpa kredensial asli: tolak — jangan karang metrik.
    if (creds.isMock) {
      throw new ConnectorNotConfiguredError(
        "stripe-enterprise",
        creds.missingCredentials ?? ["STRIPE_SECRET_KEY"],
      );
    }

    const cacheKey = "stripe_revenue_metrics";
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Rate Limiting check
    const hasToken = await this.rateLimiter.acquire();
    if (!hasToken) {
      throw new Error("Stripe API rate limit exceeded (Local Rate Limiter).");
    }

    // Execute within Circuit Breaker
    return this.circuitBreaker.execute(async () => {
      try {
        const secretKey = creds.apiKey || process.env.STRIPE_SECRET_KEY;
        if (!secretKey) throw new Error("Missing Stripe API key");

        const headers = {
          "Authorization": `Bearer ${secretKey}`,
          "Content-Type": "application/x-www-form-urlencoded"
        };

        // Validasi kredensial lewat /v1/balance (nyata).
        const balanceResponse = await fetchWithTimeout("https://api.stripe.com/v1/balance", { headers });
        if (!balanceResponse.ok) {
           throw new Error(`Stripe API error: ${balanceResponse.status} ${balanceResponse.statusText}`);
        }

        // Balance BUKAN MRR. Metrik revenue butuh agregasi /v1/subscriptions,
        // /v1/charges, /v1/prices — belum diimplementasikan. Jujur: tolak,
        // jangan isi MRR dari saldo atau mengarang angka lain.
        throw new ConnectorNotImplementedError(
          "stripe-enterprise",
          "Metrik revenue Stripe (MRR, gross volume, langganan aktif, churn) memerlukan agregasi /v1/subscriptions, /v1/charges, dan /v1/prices — integrasi nyata belum diimplementasikan. Secret key sudah tervalidasi lewat /v1/balance.",
        );
      } catch (err: any) {
        if (err instanceof ConnectorNotImplementedError) throw err;
        throw new Error(`Failed to query Stripe Data API: ${err.message}`);
      }
    });
  }
}
