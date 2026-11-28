/**
 * @file hypothesis-evaluator.ts
 * @description Formulates and mathematically evaluates strategic corporate hypotheses.
 */

import { FeatureStore } from "../feature-engineering/feature-store";
import { CausalHypothesis } from "./reasoning-types";

export class HypothesisEvaluator {
  /**
   * Formulates and evaluates core corporate operational hypotheses.
   */
  public static evaluateHypotheses(): CausalHypothesis[] {
    const featureReport = FeatureStore.getInstance().generateReport();
    const features = featureReport.snapshot.features;
    const hypotheses: CausalHypothesis[] = [];

    const featureMap = new Map<string, number>();
    for (const f of features) {
      featureMap.set(f.key, f.value);
    }

    // Hypothesis 1: System Availability SLA Risk
    const uptime = featureMap.get("inf_uptime") ?? 99.9;
    hypotheses.push({
      id: "hyp-01",
      name: "SLA Availability Breach Hypothesis",
      description: "Evaluating if system uptime has dropped below enterprise SLA threshold (99.5%).",
      conditionMetric: "System Uptime (%)",
      conditionOperator: "<",
      threshold: 99.5,
      observedValue: uptime,
      likelihoodScore: uptime < 99.5 ? 95 : 10,
      status: uptime < 99.5 ? "VALIDATED" : "REFUTED",
      evidenceText: uptime < 99.5
        ? `System uptime (${uptime}%) is below SLA threshold of 99.5%.`
        : `System uptime (${uptime}%) satisfies enterprise SLA requirements.`
    });

    // Hypothesis 2: Financial Runway Risk
    const runway = featureMap.get("fin_runway") ?? 12;
    hypotheses.push({
      id: "hyp-02",
      name: "Capital Runway Constraint Hypothesis",
      description: "Evaluating if remaining capital runway is constrained below 12 months.",
      conditionMetric: "Runway (Months)",
      conditionOperator: "<",
      threshold: 12,
      observedValue: runway,
      likelihoodScore: runway < 12 ? 90 : 15,
      status: runway < 12 ? "VALIDATED" : "REFUTED",
      evidenceText: runway < 12
        ? `Remaining runway (${runway} months) is under the 12-month capital safety threshold.`
        : `Capital runway (${runway} months) provides adequate operational runway.`
    });

    // Hypothesis 3: Security Vulnerability Exposure
    const vulns = featureMap.get("sec_vulnerabilities") ?? 0;
    hypotheses.push({
      id: "hyp-03",
      name: "Security CVE Vulnerability Exposure Hypothesis",
      description: "Evaluating if active unresolved security vulnerabilities exist in dependencies.",
      conditionMetric: "Unresolved Vulnerabilities",
      conditionOperator: ">",
      threshold: 0,
      observedValue: vulns,
      likelihoodScore: vulns > 0 ? 100 : 0,
      status: vulns > 0 ? "VALIDATED" : "REFUTED",
      evidenceText: vulns > 0
        ? `Detected ${vulns} active unresolved security vulnerability items requiring immediate patch.`
        : `Zero unresolved security vulnerabilities detected in dependencies.`
    });

    return hypotheses;
  }
}
