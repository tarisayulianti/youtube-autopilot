/**
 * @file evolution-strategy.ts
 * @description Outlines strategies and target config templates for mutative adaptation.
 */

import { EvolutionTarget, MutationType } from "./evolution-db";

export interface MutationTemplate {
  target: EvolutionTarget;
  mutationType: MutationType;
  title: string;
  description: string;
  originalConfig: Record<string, any>;
  mutatedConfig: Record<string, any>;
}

export class EvolutionStrategyService {
  private static templates: MutationTemplate[] = [
    {
      target: "Decision Models",
      mutationType: "Parameter Mutation",
      title: "Consensus Threshold Relaxation",
      description: "Lowers minimum consensus gate vote bounds to speed up decision cycle under high market fluidity.",
      originalConfig: { requiredVotes: 3, approvalThreshold: 0.8 },
      mutatedConfig: { requiredVotes: 2, approvalThreshold: 0.7 },
    },
    {
      target: "Planning Strategies",
      mutationType: "Strategy Mutation",
      title: "Multi-Pronged Goal Parallelism",
      description: "Mutates sequential planning models to execute multiple high-urgency goals concurrently.",
      originalConfig: { parallelLimit: 1, dynamicBackoffSeconds: 300 },
      mutatedConfig: { parallelLimit: 3, dynamicBackoffSeconds: 120 },
    },
    {
      target: "Execution Strategies",
      mutationType: "Execution Mutation",
      title: "Dynamic Asset Pre-Rendering",
      description: "Optimizes content publishing pipeline by pre-assembling video templates before active scheduled slots.",
      originalConfig: { lazyRender: true, concurrency: 2 },
      mutatedConfig: { lazyRender: false, concurrency: 5 },
    },
    {
      target: "Optimization Rules",
      mutationType: "Optimization Mutation",
      title: "Trigonometric Memory Compaction Decay",
      description: "Speeds up memory consolidation intervals during high-traffic monetization cycles.",
      originalConfig: { compactionThreshold: 100, decayRate: 0.02 },
      mutatedConfig: { compactionThreshold: 50, decayRate: 0.05 },
    },
  ];

  public static getTemplatesForTarget(target: EvolutionTarget): MutationTemplate[] {
    return this.templates.filter((t) => t.target === target);
  }

  public static getAllTemplates(): MutationTemplate[] {
    return this.templates;
  }
}
