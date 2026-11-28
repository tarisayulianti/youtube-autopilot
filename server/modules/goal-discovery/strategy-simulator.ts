/**
 * @file strategy-simulator.ts
 * @description Simulates specific high-level content and operational strategies.
 */

export interface StrategyPayoff {
  strategyName: string;
  expectedRoi: number;
  expectedViews: number;
  expectedSubs: number;
  riskScore: number; // 0 to 100
  developmentComplexity: "EASY" | "MEDIUM" | "HARD";
}

export class StrategySimulator {
  public static simulateStrategy(strategyName: string): StrategyPayoff {
    let expectedRoi = 4.5;
    let expectedViews = 50000;
    let expectedSubs = 1000;
    let riskScore = 30;
    let developmentComplexity: "EASY" | "MEDIUM" | "HARD" = "MEDIUM";

    if (strategyName.toLowerCase().includes("shorts")) {
      expectedRoi = 12.5;
      expectedViews = 450000;
      expectedSubs = 8000;
      riskScore = 20;
      developmentComplexity = "EASY";
    } else if (strategyName.toLowerCase().includes("long-form") || strategyName.toLowerCase().includes("tutorial")) {
      expectedRoi = 9.2;
      expectedViews = 110000;
      expectedSubs = 3200;
      riskScore = 15;
      developmentComplexity = "HARD";
    } else if (strategyName.toLowerCase().includes("language") || strategyName.toLowerCase().includes("translation")) {
      expectedRoi = 7.8;
      expectedViews = 90000;
      expectedSubs = 1500;
      riskScore = 10;
      developmentComplexity = "MEDIUM";
    } else if (strategyName.toLowerCase().includes("new channel")) {
      expectedRoi = 15.0;
      expectedViews = 200000;
      expectedSubs = 4500;
      riskScore = 65;
      developmentComplexity = "HARD";
    }

    return {
      strategyName,
      expectedRoi,
      expectedViews,
      expectedSubs,
      riskScore,
      developmentComplexity
    };
  }
}
