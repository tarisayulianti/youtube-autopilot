/**
 * @file scenario-engine.ts
 * @description Simulates core business metrics under Best, Expected, Worst, Aggressive, and Conservative scenarios.
 */

import { goalDb, ScenarioNode } from "./goal-db";

export class ScenarioEngine {
  public static generateScenarios(): ScenarioNode[] {
    const baselineRevenue = 12000;
    const baselineViews = 110000;
    const baselineSubs = 2200;
    const baseCost = 1400;

    const cases: Array<ScenarioNode["name"]> = [
      "Expected Case",
      "Best Case",
      "Worst Case",
      "Aggressive Growth",
      "Conservative Growth"
    ];

    const results: ScenarioNode[] = cases.map((c, index) => {
      let revenueMultiplier = 1.0;
      let viewsMultiplier = 1.0;
      let subsMultiplier = 1.0;
      let costMultiplier = 1.0;

      switch (c) {
        case "Best Case":
          revenueMultiplier = 2.4;
          viewsMultiplier = 2.5;
          subsMultiplier = 2.8;
          costMultiplier = 1.3;
          break;
        case "Worst Case":
          revenueMultiplier = 0.35;
          viewsMultiplier = 0.32;
          subsMultiplier = 0.25;
          costMultiplier = 0.85;
          break;
        case "Aggressive Growth":
          revenueMultiplier = 1.8;
          viewsMultiplier = 2.0;
          subsMultiplier = 2.2;
          costMultiplier = 1.6;
          break;
        case "Conservative Growth":
          revenueMultiplier = 1.15;
          viewsMultiplier = 1.1;
          subsMultiplier = 1.15;
          costMultiplier = 0.9;
          break;
        case "Expected Case":
        default:
          revenueMultiplier = 1.0;
          viewsMultiplier = 1.0;
          subsMultiplier = 1.0;
          costMultiplier = 1.0;
          break;
      }

      const projectedRevenueUsd = Math.round(baselineRevenue * revenueMultiplier);
      const projectedViews = Math.round(baselineViews * viewsMultiplier);
      const projectedSubscribers = Math.round(baselineSubs * subsMultiplier);
      const projectedCostUsd = Math.round(baseCost * costMultiplier);
      const projectedRoi = Number((projectedRevenueUsd / Math.max(projectedCostUsd, 1)).toFixed(1));

      const node: ScenarioNode = {
        id: `sc-gen-${index}-${Date.now()}`,
        name: c,
        projectedRevenueUsd,
        projectedViews,
        projectedSubscribers,
        projectedCostUsd,
        projectedRoi,
        timestamp: new Date().toISOString()
      };

      goalDb.scenarios.set(node.id, node);
      return node;
    });

    return results;
  }
}
