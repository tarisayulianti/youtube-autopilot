/**
 * @file risk-engine.ts
 * @description Scans EnterpriseState node trees to detect stability, security, financial, and operational risk metrics.
 */

import { EnterpriseStateManager } from "../core/state/enterprise-state-manager";

export interface RiskFactor {
  id: string;
  category: "FINANCIAL" | "STABILITY" | "SECURITY" | "OPERATIONAL" | "RETENTION";
  title: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  description: string;
  score: number; // 0-100 hazard value
  measurableMetric: string;
}

export class RiskEngine {
  /**
   * Assesses risks inside EnterpriseState.
   */
  public static assessRisks(): RiskFactor[] {
    const state = EnterpriseStateManager.getCurrentState();
    const risks: RiskFactor[] = [];

    // Risk 1: Financial Runway Constraint & Burn Rate Hazards
    // NULLABLE: runway null = belum terukur, BUKAN 12 bulan (fallback
    // lama `|| 12` menyembunyikan ketiadaan data). Risiko hanya dinilai
    // bila runway terukur.
    const runway = state.finance?.profitability?.runwayMonths ?? null;
    const burn = state.finance?.profitability?.burnRateMonthlyUSD ?? 0;
    if (runway != null && runway < 12 && burn > 0) {
      risks.push({
        id: "risk-fin-01",
        category: "FINANCIAL",
        title: "Limited Operational Runway Runway",
        severity: runway < 6 ? "CRITICAL" : "HIGH",
        description: `Financial cash runway is currently restricted to ${runway.toFixed(1)} months with a monthly burn rate of $${burn.toLocaleString()}. Urgent resource prioritization required to avoid cashflow exhaustion.`,
        score: Math.min(100, Math.round((12 - runway) * 8.3) + 20),
        measurableMetric: `cashRunwayMonths: ${runway}`
      });
    }

    // Risk 2: High Severity Security Vulnerabilities
    const criticalVuln = state.engineering?.health?.securityVulnerabilitiesCount?.critical || 0;
    const highVuln = state.engineering?.health?.securityVulnerabilitiesCount?.high || 0;
    if (criticalVuln > 0 || highVuln > 2) {
      risks.push({
        id: "risk-sec-02",
        category: "SECURITY",
        title: "Unresolved Software Vulnerabilities",
        severity: criticalVuln > 0 ? "CRITICAL" : "HIGH",
        description: `There are ${criticalVuln} critical and ${highVuln} high security vulnerabilities open in the primary repository. Failure to patch these could risk severe service disruption or compliance issues.`,
        score: criticalVuln > 0 ? 95 : 75,
        measurableMetric: `criticalVulns: ${criticalVuln}, highVulns: ${highVuln}`
      });
    }

    // Risk 3: Low System Availability / SLA breaching
    // NULLABLE: uptime null = belum terukur, BUKAN 100% (fallback lama
    // `|| 100` mengklaim SLA sempurna tanpa data). Risiko hanya dinilai
    // bila uptime terukur.
    const uptime = state.infrastructure?.availability?.overallSystemUptimePercent ?? null;
    if (uptime != null && uptime < 99.9) {
      risks.push({
        id: "risk-sta-03",
        category: "STABILITY",
        title: "Service Availability Degradation",
        severity: uptime < 99.0 ? "CRITICAL" : "MEDIUM",
        description: `Current system uptime matches ${uptime.toFixed(3)}%, breaching standard corporate enterprise SLAs of 99.9%. High frequency latency or service outages are impacting client accounts.`,
        score: Math.min(100, Math.round((100 - uptime) * 35) + 30),
        measurableMetric: `systemUptime: ${uptime}%`
      });
    }

    // Risk 4: Long MTTR or Operational Bottlenecks
    const mttr = state.engineering?.delivery?.meanTimeToRestoreMTTRMinutes || 0;
    if (mttr > 30) {
      risks.push({
        id: "risk-ops-04",
        category: "OPERATIONAL",
        title: "Extended Restoration Timelines (MTTR)",
        severity: mttr > 60 ? "HIGH" : "MEDIUM",
        description: `Engineering's Mean Time to Restore (MTTR) stands at ${mttr} minutes. This reflects severe diagnostic or deployment friction, elongating customer outage windows during live failures.`,
        score: Math.min(100, Math.round(mttr * 0.8) + 15),
        measurableMetric: `MTTRMinutes: ${mttr}`
      });
    }

    // Risk 5: Audience & Churn Hazards
    const churn = state.customers?.retention?.customerChurnRateMonthlyPercent || 0;
    if (churn > 3) {
      risks.push({
        id: "risk-ret-05",
        category: "RETENTION",
        title: "Elevated Monthly Account Churn Rate",
        severity: churn > 5 ? "HIGH" : "MEDIUM",
        description: `The monthly subscriber churn has risen to ${churn.toFixed(2)}%. Higher attrition threatens ARR retention and erodes the lifetime value margins.`,
        score: Math.min(100, Math.round(churn * 12)),
        measurableMetric: `churnRatePercent: ${churn}%`
      });
    }

    // Risk 6: Deployment Failures
    const failRate = state.engineering?.delivery?.changeFailureRatePercent || 0;
    if (failRate > 15) {
      risks.push({
        id: "risk-ops-06",
        category: "OPERATIONAL",
        title: "High Software Deployment Change Failure Rate",
        severity: "HIGH",
        description: `A change failure rate of ${failRate}% indicates code quality or integration environment instability. Hotfixes are continuously overriding standard delivery pipelines.`,
        score: Math.round(failRate * 2.2),
        measurableMetric: `changeFailureRate: ${failRate}%`
      });
    }

    // Default low risk placeholder
    // NULLABLE: klaim "Zero Critical Risk Anomalies" hanya sah bila
    // minimal satu masukan risiko di atas TERUKUR. Tanpa data sama
    // sekali, tidak ada risiko yang bisa dinilai — kembalikan [] (bukan
    // klaim "aman" karangan).
    const anyRiskInputMeasured =
      runway != null ||
      state.engineering?.health?.securityVulnerabilitiesCount?.critical != null ||
      state.engineering?.health?.securityVulnerabilitiesCount?.high != null ||
      uptime != null ||
      state.engineering?.delivery?.meanTimeToRestoreMTTRMinutes != null ||
      state.customers?.retention?.customerChurnRateMonthlyPercent != null ||
      state.engineering?.delivery?.changeFailureRatePercent != null;
    if (risks.length === 0 && anyRiskInputMeasured) {
      risks.push({
        id: "risk-def-01",
        category: "FINANCIAL",
        title: "Zero Critical Risk Anomalies Detected",
        severity: "LOW",
        description: "Standard parameters checked. Capital pools, uptime averages, and code quality benchmarks reside inside baseline parameters.",
        score: 5,
        measurableMetric: "none"
      });
    }

    return risks;
  }
}
