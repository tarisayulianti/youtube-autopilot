/**
 * @file google-health-engine.ts
 * @description Health evaluation engine assessing token age, API latencies, quota usage warnings, and dynamic risk scoring.
 */

import { GoogleSessionState, GoogleHealthReport, WatchdogIncident, AuditSeverity } from "./google-types";

export class GoogleHealthEngine {
  /**
   * Computes a comprehensive health state diagnostics report.
   */
  public static evaluate(
    session: GoogleSessionState,
    incidents: WatchdogIncident[],
    latencyMs?: number
  ): GoogleHealthReport {
    const isConnected = !!(session.isConnected && session.encryptedTokens);

    if (!isConnected) {
      return {
        status: "DISCONNECTED",
        isConnected: false,
        tokenAgeMinutes: 0,
        refreshHealth: "FAILED",
        quotaHealth: "EXCELLENT",
        riskScore: 0,
        errors: ["Google Identity integration is currently inactive."],
        warnings: [],
      };
    }

    const errors: string[] = [];
    const warnings: string[] = [];

    // 1. Token Lifespan and Age
    let tokenAgeMinutes = 0;
    const tokens = session.encryptedTokens;
    if (tokens) {
      const standardLifespanMs = 60 * 60 * 1000; // 1 hour
      const expiresAt = tokens.expiresAt;
      const createdAt = expiresAt - standardLifespanMs;
      const elapsedMs = Date.now() - createdAt;
      tokenAgeMinutes = Math.max(0, Math.floor(elapsedMs / (60 * 1000)));

      if (Date.now() >= expiresAt) {
        errors.push("Active OAuth Access Token is expired.");
      } else if (Date.now() + 10 * 60 * 1000 >= expiresAt) {
        warnings.push("Active OAuth Access Token expires soon (less than 10 minutes).");
      }
    }

    // 2. Incident Audits & Risk Assessment
    let riskScore = 0;
    let refreshFailedCount = 0;
    let quotaWarningCount = 0;

    for (const incident of incidents) {
      // Limit evaluation to recent incidents (e.g., within 24 hours)
      const isRecent = Date.now() - new Date(incident.timestamp).getTime() < 24 * 60 * 60 * 1000;
      if (!isRecent) continue;

      // Map severity weights to risk score
      switch (incident.severity) {
        case "CRITICAL":
          riskScore += 45;
          break;
        case "HIGH":
          riskScore += 25;
          break;
        case "MEDIUM":
          riskScore += 10;
          break;
        case "LOW":
          riskScore += 3;
          break;
      }

      // Identify categories
      if (incident.category === "REFRESH_LOOP" || incident.category === "CREDENTIAL_CORRUPTION" || incident.category === "ENCRYPTION_FAILURE") {
        refreshFailedCount++;
      }
      if (incident.category === "SCOPE_LOSS") {
        warnings.push("Identity scope loss detected. User has restricted permissions.");
      }
    }

    riskScore = Math.min(100, Math.max(0, riskScore));

    // 3. Refresh Health evaluation
    let refreshHealth: "EXCELLENT" | "WARNING" | "FAILED" = "EXCELLENT";
    if (session.lastRefreshStatus === "FAILED" || refreshFailedCount > 2) {
      refreshHealth = "FAILED";
      errors.push("OAuth Credential Refresh pipeline is broken.");
    } else if (session.lastRefreshStatus === "PENDING" || refreshFailedCount > 0) {
      refreshHealth = "WARNING";
      warnings.push("Token refresh experiencing latency or transient errors.");
    }

    // 4. Quota and Rate Limits (Simulated for this Identity phase)
    let quotaHealth: "EXCELLENT" | "LIMIT_WARNING" | "EXHAUSTED" = "EXCELLENT";
    if (quotaWarningCount > 5) {
      quotaHealth = "EXHAUSTED";
      errors.push("Google API Quota limit has been completely exhausted.");
    } else if (quotaWarningCount > 0) {
      quotaHealth = "LIMIT_WARNING";
      warnings.push("Approaching Google API daily transaction limits.");
    }

    // 5. Derive Status
    let status: "HEALTHY" | "DEGRADED" | "DISCONNECTED" = "HEALTHY";
    if (errors.length > 0 || riskScore >= 50) {
      status = "DEGRADED";
    }

    return {
      status,
      isConnected: true,
      tokenAgeMinutes,
      refreshHealth,
      quotaHealth,
      lastSyncAt: session.lastSyncedAt || session.connectedAt,
      // K4 — latensi hanya bila benar-benar diukur oleh pemanggil; dulu:
      // Math.random()*80+40 (40–120 ms karangan) bila tidak ada pengukuran.
      latencyMs,
      riskScore,
      errors,
      warnings,
    };
  }
}
