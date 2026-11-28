/**
 * @file executive-strategy-library.ts
 * @description Stores reusable strategies and tracks historical success rates.
 */

export interface ExecutiveStrategy {
  id: string;
  name: string;
  domain: "Marketing" | "Engineering" | "Sales" | "Operations";
  description: string;
  successRate: number; // 0.0 to 1.0
  applicationCount: number;
}

export class ExecutiveStrategyLibrary {
  private static strategies: ExecutiveStrategy[] = [
    {
      id: "strat_marketing_boost",
      name: "Aggressive Ad Scaling",
      domain: "Marketing",
      description: "Increase top-of-funnel ad spend by 20% to counteract organic traffic drops.",
      successRate: 0.78,
      applicationCount: 15
    },
    {
      id: "strat_scale_infra",
      name: "Proactive Infrastructure Scaling",
      domain: "Engineering",
      description: "Increase edge caching and database read replicas in response to latency.",
      successRate: 0.94,
      applicationCount: 42
    },
    {
      id: "strat_pricing_promo",
      name: "Targeted Flash Sale",
      domain: "Sales",
      description: "Trigger a 48-hour 15% discount for high-intent churn-risk users.",
      successRate: 0.65,
      applicationCount: 8
    }
  ];

  public static getStrategies(): ExecutiveStrategy[] {
    return [...this.strategies];
  }

  public static getStrategy(id: string): ExecutiveStrategy | undefined {
    return this.strategies.find(s => s.id === id);
  }

  public static recordOutcome(id: string, outcomeScore: number) {
    const strategy = this.getStrategy(id);
    if (strategy) {
      // Exponential moving average for success rate
      strategy.successRate = (strategy.successRate * strategy.applicationCount + outcomeScore) / (strategy.applicationCount + 1);
      strategy.applicationCount++;
    }
  }
}
