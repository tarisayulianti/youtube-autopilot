/**
 * SPRINT C9.5 — Enterprise Public API Platform & SDK
 * Multi-Tiered Rate Limiter Engine
 */

export interface RateLimitStatus {
  allowed: boolean;
  limitRpm: number;
  remainingRpm: number;
  resetSeconds: number;
  burstExceeded: boolean;
  tier: 'key' | 'org' | 'global';
}

interface CounterWindow {
  minuteCount: number;
  minuteTimestamp: number;
  hourCount: number;
  hourTimestamp: number;
  dayCount: number;
  dayTimestamp: number;
}

export class ApiRateLimiter {
  private static counters: Map<string, CounterWindow> = new Map();
  private static globalCount: number = 0;
  private static globalTimestamp: number = Date.now();

  private static GLOBAL_RPM_LIMIT = 50000;
  private static BURST_WINDOW_MS = 1000;
  private static BURST_MAX = 50;
  private static recentTimestamps: Map<string, number[]> = new Map();

  public static checkLimit(keyId: string, orgId: string, customRpm?: number): RateLimitStatus {
    const now = Date.now();
    const limitRpm = customRpm || 1000;

    // Check Global Limit
    if (now - this.globalTimestamp > 60000) {
      this.globalCount = 0;
      this.globalTimestamp = now;
    }
    this.globalCount++;
    if (this.globalCount > this.GLOBAL_RPM_LIMIT) {
      return {
        allowed: false,
        limitRpm: this.GLOBAL_RPM_LIMIT,
        remainingRpm: 0,
        resetSeconds: Math.ceil((60000 - (now - this.globalTimestamp)) / 1000),
        burstExceeded: false,
        tier: 'global'
      };
    }

    // Burst check
    const bursts = this.recentTimestamps.get(keyId) || [];
    const windowStart = now - this.BURST_WINDOW_MS;
    const activeBursts = bursts.filter(t => t > windowStart);
    activeBursts.push(now);
    this.recentTimestamps.set(keyId, activeBursts);

    if (activeBursts.length > this.BURST_MAX) {
      return {
        allowed: false,
        limitRpm,
        remainingRpm: 0,
        resetSeconds: 1,
        burstExceeded: true,
        tier: 'key'
      };
    }

    // Key Counter Window
    let counter = this.counters.get(keyId);
    if (!counter) {
      counter = {
        minuteCount: 0,
        minuteTimestamp: now,
        hourCount: 0,
        hourTimestamp: now,
        dayCount: 0,
        dayTimestamp: now
      };
      this.counters.set(keyId, counter);
    }

    // Minute reset
    if (now - counter.minuteTimestamp > 60000) {
      counter.minuteCount = 0;
      counter.minuteTimestamp = now;
    }

    counter.minuteCount++;
    counter.hourCount++;
    counter.dayCount++;

    const remaining = Math.max(0, limitRpm - counter.minuteCount);
    const resetSec = Math.ceil((60000 - (now - counter.minuteTimestamp)) / 1000);

    if (counter.minuteCount > limitRpm) {
      return {
        allowed: false,
        limitRpm,
        remainingRpm: 0,
        resetSeconds: resetSec,
        burstExceeded: false,
        tier: 'key'
      };
    }

    return {
      allowed: true,
      limitRpm,
      remainingRpm: remaining,
      resetSeconds: resetSec,
      burstExceeded: false,
      tier: 'key'
    };
  }

  public static getRateLimitHeaders(status: RateLimitStatus): Record<string, string> {
    return {
      'X-RateLimit-Limit': status.limitRpm.toString(),
      'X-RateLimit-Remaining': status.remainingRpm.toString(),
      'X-RateLimit-Reset': status.resetSeconds.toString(),
      'X-RateLimit-Tier': status.tier
    };
  }
}
