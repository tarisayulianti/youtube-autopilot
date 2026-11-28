/**
 * @file connector-helper.ts
 * @description Centralized, reusable resilient utilities for rate-limiting, retries, 
 * circuit breakers, and in-memory caches to fulfill core connector requirements non-duplicatively.
 */

/**
 * fetch dengan batas waktu: panggilan provider yang menggantung tidak boleh
 * menggantungkan sync dashboard selamanya (terbukti: analyticsdata.googleapis.com
 * menggantung dari lingkungan ini — tanpa timeout, sync GA4 tidak pernah kembali).
 * Timeout default 10 detik; AbortSignal.timeout melempar DOMException "TimeoutError".
 */
export async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 10000): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
}

export class RateLimiter {
  private tokens: number;
  private lastRefill: number;

  constructor(
    private readonly maxTokens: number,
    private readonly refillRatePerMs: number
  ) {
    this.tokens = maxTokens;
    this.lastRefill = Date.now();
  }

  private refill(): void {
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    const refilled = elapsed * this.refillRatePerMs;
    this.tokens = Math.min(this.maxTokens, this.tokens + refilled);
    this.lastRefill = now;
  }

  public async acquire(): Promise<boolean> {
    this.refill();
    if (this.tokens >= 1) {
      this.tokens -= 1;
      return true;
    }
    return false;
  }
}

export class RetryPolicy {
  public static async execute<T>(
    fn: () => Promise<T>,
    retries = 3,
    baseDelayMs = 500
  ): Promise<T> {
    let attempt = 0;
    while (attempt < retries) {
      try {
        return await fn();
      } catch (err) {
        attempt++;
        if (attempt >= retries) {
          throw err;
        }
        const delay = baseDelayMs * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    throw new Error("Retry policy failed to execute.");
  }
}

export enum CircuitState {
  CLOSED = "CLOSED",
  OPEN = "OPEN",
  HALF_OPEN = "HALF_OPEN",
}

export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount = 0;
  private lastFailureTime = 0;

  constructor(
    private readonly threshold = 3,
    private readonly resetTimeoutMs = 15000
  ) {}

  public execute<T>(fn: () => Promise<T>): Promise<T> {
    const now = Date.now();
    
    if (this.state === CircuitState.OPEN) {
      if (now - this.lastFailureTime > this.resetTimeoutMs) {
        this.state = CircuitState.HALF_OPEN;
      } else {
        throw new Error("Circuit breaker is currently OPEN. Request aborted.");
      }
    }

    return fn()
      .then(result => {
        if (this.state === CircuitState.HALF_OPEN) {
          this.state = CircuitState.CLOSED;
          this.failureCount = 0;
        }
        return result;
      })
      .catch(error => {
        this.failureCount++;
        this.lastFailureTime = Date.now();
        if (this.failureCount >= this.threshold) {
          this.state = CircuitState.OPEN;
        }
        throw error;
      });
  }

  public getState(): CircuitState {
    const now = Date.now();
    if (this.state === CircuitState.OPEN && now - this.lastFailureTime > this.resetTimeoutMs) {
      return CircuitState.HALF_OPEN;
    }
    return this.state;
  }
}

export class LocalCache<T = any> {
  private cache = new Map<string, { value: T; expiresAt: number }>();

  public get(key: string): T | null {
    const cached = this.cache.get(key);
    if (!cached) return null;
    if (Date.now() > cached.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return cached.value;
  }

  public set(key: string, value: T, ttlMs = 60000): void {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }

  public clear(): void {
    this.cache.clear();
  }
}
