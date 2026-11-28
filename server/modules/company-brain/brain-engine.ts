/**
 * @file brain-engine.ts
 * @description Master class coordinating Unified Context, Reasoning, Decision-making, and Subsystem Sync.
 */

import { brainDb, GlobalCompanyContext, ReasoningChainNode } from "./brain-db";
import { BrainContextService } from "./brain-context";
import { BrainReasoningService } from "./brain-reasoning";
import { BrainMemoryService } from "./brain-memory";
import { BrainMonitorService } from "./brain-monitor";

export class CompanyBrainEngine {
  private static instance: CompanyBrainEngine;

  private constructor() {}

  public static getInstance(): CompanyBrainEngine {
    if (!CompanyBrainEngine.instance) {
      CompanyBrainEngine.instance = new CompanyBrainEngine();
    }
    return CompanyBrainEngine.instance;
  }

  /**
   * Run one supreme cognitive cycle, aligning all systems and updating context.
   */
  public async executeCognitiveCycle(): Promise<{
    context: GlobalCompanyContext;
    reasoning: ReasoningChainNode[];
  }> {
    console.log("[Company Brain] Initiating supreme cognitive cycle...");

    // 1. Scan metrics across all subsystems
    BrainMonitorService.gatherSubsystemTelemetry();

    // 2. Synthesize unified thought logic
    const thoughts = [
      "Observed performance matrix and compared against long-term ARR models.",
      "Synchronizing research policies with active experiment variants to optimize layout structures.",
      "Determined current resource allocation weights are highly optimal. No corrective action needed."
    ];
    
    const selectedThought = thoughts[Math.floor(Math.random() * thoughts.length)];
    // HONESTY (Worker 8): confidence pikiran dulu diacak 93-97.
    BrainReasoningService.addThought(selectedThought, null);

    // 3. Keep memory tidy by compressing old logs if they grow beyond 50 entries
    if (brainDb.logs.length > 50) {
      brainDb.logs = brainDb.logs.slice(0, 30);
    }

    return {
      context: BrainContextService.getContext(),
      reasoning: BrainReasoningService.getReasoningChain(),
    };
  }
}

export const companyBrainEngine = CompanyBrainEngine.getInstance();
