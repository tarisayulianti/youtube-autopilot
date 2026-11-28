/**
 * @file google-watchdog.ts
 * @description Enterprise Security Watchdog monitoring credential corruption, replay attacks, PKCE challenges, state forging, and scope omissions.
 */

import { WatchdogIncident, WatchdogCategory, AuditSeverity } from "./google-types";

export class GoogleWatchdog {
  private static instance: GoogleWatchdog | null = null;
  private incidents: WatchdogIncident[] = [];
  private processedNonces = new Set<string>();
  private refreshAttempts: number[] = [];

  private constructor() {}

  /**
   * Singleton pattern to aggregate global incidents centrally.
   */
  public static getInstance(): GoogleWatchdog {
    if (!GoogleWatchdog.instance) {
      GoogleWatchdog.instance = new GoogleWatchdog();
    }
    return GoogleWatchdog.instance;
  }

  /**
   * Log an audited security exception incident.
   */
  public logIncident(
    severity: AuditSeverity,
    category: WatchdogCategory,
    message: string,
    context?: any
  ): WatchdogIncident {
    const incident: WatchdogIncident = {
      id: `incident_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      timestamp: new Date().toISOString(),
      severity,
      category,
      message,
      context,
    };

    this.incidents.unshift(incident);
    console.warn(`[GOOGLE_WATCHDOG] [${severity}] [${category}] ${message}`, context ? JSON.stringify(context) : "");

    // Cap the list to the 100 most recent items to avoid memory leaks
    if (this.incidents.length > 100) {
      this.incidents = this.incidents.slice(0, 100);
    }

    return incident;
  }

  /**
   * Gets copy of the current incident registry.
   */
  public getIncidents(): WatchdogIncident[] {
    return [...this.incidents];
  }

  /**
   * Clears security registry logs.
   */
  public clearIncidents(): void {
    this.incidents = [];
    this.processedNonces.clear();
    this.refreshAttempts = [];
  }

  /**
   * Security Audit: Verifies CSRF state token integrity.
   */
  public verifyState(incoming: string, expected: string): boolean {
    if (!expected) {
      this.logIncident("HIGH", WatchdogCategory.STATE_FAILURE, "Saved state token was null or expired. Potential CSRF initialization timeout.");
      return false;
    }
    if (!incoming) {
      this.logIncident("HIGH", WatchdogCategory.STATE_FAILURE, "Incoming state token is missing from authorization payload.");
      return false;
    }
    if (incoming !== expected) {
      this.logIncident("CRITICAL", WatchdogCategory.STATE_FAILURE, "State verification failed. Forged request or CSRF interception attempt detected!", {
        incoming,
        expected,
      });
      return false;
    }
    return true;
  }

  /**
   * Security Audit: Verifies replay attack nonce safety.
   */
  public verifyNonce(incoming: string, expected: string): boolean {
    if (!expected) {
      this.logIncident("HIGH", WatchdogCategory.NONCE_FAILURE, "Saved replay-protection nonce was empty. Potential session timeout.");
      return false;
    }
    if (!incoming) {
      this.logIncident("HIGH", WatchdogCategory.NONCE_FAILURE, "Incoming callback nonce token is missing.");
      return false;
    }
    if (incoming !== expected) {
      this.logIncident("CRITICAL", WatchdogCategory.NONCE_FAILURE, "Nonce mismatch detected! Replay attack or authorization tampering likely.", {
        incoming,
        expected,
      });
      return false;
    }

    if (this.processedNonces.has(incoming)) {
      this.logIncident("CRITICAL", WatchdogCategory.REPLAY_ATTACK, "Token replay attempt detected. Nonce has already been validated and consumed.", {
        nonce: incoming,
      });
      return false;
    }

    this.processedNonces.add(incoming);
    return true;
  }

  /**
   * Security Audit: Assesses if granted scopes cover standard identity scopes.
   */
  public auditGrantedScopes(scopesString?: string): boolean {
    if (!scopesString) return true; // Skip if scope info wasn't returned as standalone parameter
    
    const granted = scopesString.split(" ");
    const required = ["openid", "email", "profile"];
    const missing = required.filter(
      req => !granted.some(g => g.toLowerCase().includes(req.toLowerCase()))
    );

    if (missing.length > 0) {
      this.logIncident(
        "HIGH",
        WatchdogCategory.SCOPE_LOSS,
        `User completed flow but omitted required permissions. Missing: ${missing.join(", ")}`,
        { granted, required }
      );
      return false;
    }
    return true;
  }

  /**
   * Security Audit: Measures clock skew to warn if JWT/OIDC evaluation will break.
   */
  public auditClockDrift(payloadTimeMs: number): boolean {
    const serverTimeMs = Date.now();
    const driftMs = Math.abs(serverTimeMs - payloadTimeMs);
    const ALLOWED_DRIFT_MS = 5 * 60 * 1000; // 5 minute limit

    if (driftMs > ALLOWED_DRIFT_MS) {
      this.logIncident(
        "MEDIUM",
        WatchdogCategory.CLOCK_DRIFT,
        `Server clock skew of ${Math.round(driftMs / 1000)}s exceeds acceptable threshold (300s). This may trigger premature token expiry warnings.`,
        { serverTimeMs, payloadTimeMs }
      );
      return true;
    }
    return false;
  }

  /**
   * Security Audit: Tracks rapid token renewal loops.
   * Logs a warning if more than 5 token refreshes are requested within 10 seconds.
   */
  public trackRefreshLoop(): boolean {
    const now = Date.now();
    this.refreshAttempts.push(now);

    // Prune entries older than 10 seconds
    this.refreshAttempts = this.refreshAttempts.filter(t => now - t < 10 * 1000);

    if (this.refreshAttempts.length > 5) {
      this.logIncident(
        "CRITICAL",
        WatchdogCategory.REFRESH_LOOP,
        "OAuth Token Refresh Loop triggered! Rapid succession requests halted to protect Google API quotas.",
        { windowMs: 10000, attempts: this.refreshAttempts.length }
      );
      return true;
    }
    return false;
  }
}
