/**
 * @file decision-simulator.ts
 * @description Compares, ranks, and logs active candidate strategy paths.
 */

import { goalDb, StrategyOption } from "./goal-db";
import { StrategySimulator } from "./strategy-simulator";

export class DecisionSimulator {
  public static compareAndRankStrategies(strategyNames: string[]): StrategyOption[] {
    const payloads = strategyNames.map((name) => {
      const payoff = StrategySimulator.simulateStrategy(name);
      return {
        name,
        payoff
      };
    });

    // Sort descending by calculated attractiveness: expectedRoi * (1 - riskScore/200)
    const sorted = payloads.sort((a, b) => {
      const attractivenessA = a.payoff.expectedRoi * (1 - a.payoff.riskScore / 200);
      const attractivenessB = b.payoff.expectedRoi * (1 - b.payoff.riskScore / 200);
      return attractivenessB - attractivenessA;
    });

    const results: StrategyOption[] = sorted.map((item, index) => {
      return {
        id: `strat-sim-${index}-${Date.now()}`,
        strategyName: item.name,
        expectedRoi: item.payoff.expectedRoi,
        expectedViews: item.payoff.expectedViews,
        rank: index + 1,
        description: `Ranked #${index + 1} with ${item.payoff.developmentComplexity} development complexity and risk score of ${item.payoff.riskScore}/100.`
      };
    });

    goalDb.strategies = results;
    return results;
  }
}
