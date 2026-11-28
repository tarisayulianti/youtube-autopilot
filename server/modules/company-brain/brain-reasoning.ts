/**
 * @file brain-reasoning.ts
 * @description Manages reasoning steps and logical thought flow logs in the single brain.
 */

import { brainDb, ReasoningChainNode } from "./brain-db";

export class BrainReasoningService {
  public static addThought(thought: string, confidence = 95): ReasoningChainNode {
    const node: ReasoningChainNode = {
      id: `thought-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      thought,
      confidence,
      timestamp: new Date().toISOString(),
    };
    brainDb.reasoningChain.unshift(node);
    return node;
  }

  public static getReasoningChain(): ReasoningChainNode[] {
    return brainDb.reasoningChain;
  }
}
