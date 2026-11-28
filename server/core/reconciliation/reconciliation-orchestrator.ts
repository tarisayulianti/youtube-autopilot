/**
 * @file reconciliation-orchestrator.ts
 * @description Orchestrates the full reconciliation pipeline.
 */

import { ConnectorRegistry } from "../../connectors/core/connector-registry";
import { ReconciliationEngine, ReconciliationFinding } from "./reconciliation-engine";
import { RuleEngine } from "./reconciliation-rules";
import { ReconciliationScore } from "./reconciliation-score";
import { ReconciliationWatchdog } from "./reconciliation-watchdog";

export class ReconciliationOrchestrator {
  public static async executeCycle() {
    const registry = ConnectorRegistry.getInstance();
    const connectors = registry.getAll();
    
    // Build simulated data store based on registered connectors
    const dataStore = new Map<string, any>();
    for (const connector of connectors) {
      // In a real system, we'd fetch the latest normalized data from EnterpriseState
      // Here we simulate presence for the registered connectors
      dataStore.set(connector.config.connectorId, { active: true });
    }
    
    // Provide dummy target connectors that might not be registered yet for simulation completeness
    dataStore.set("google-analytics-4", { active: true });
    dataStore.set("youtube", { active: true });
    dataStore.set("google-search-console", { active: true });
    dataStore.set("github-enterprise", { active: true });
    dataStore.set("cloudflare-enterprise", { active: true });
    dataStore.set("stripe-enterprise", { active: true });
    dataStore.set("enterprise-finance", { active: true });
    dataStore.set("supabase-enterprise", { active: true });
    dataStore.set("api-latency", { active: true });
    dataStore.set("platform", { active: true });
    dataStore.set("google-calendar", { active: true });
    dataStore.set("productivity-metrics", { active: true });

    const rules = RuleEngine.getStandardRules();
    const findings = ReconciliationEngine.evaluate(rules, dataStore);
    
    const score = ReconciliationScore.calculate(rules, findings);
    ReconciliationWatchdog.audit(findings);
    
    return {
      score,
      findings,
      rulesCount: rules.length
    };
  }
}
