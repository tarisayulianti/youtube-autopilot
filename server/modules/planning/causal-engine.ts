/**
 * @file causal-engine.ts
 * @description Cause-and-effect relationship mapping and analysis engine.
 */

import { planningDb, CausalGraph, CausalLink } from "./planning-db";

export class CausalEngine {
  /**
   * Retrieves the current registered causal network.
   */
  public static getCausalGraph(): CausalGraph {
    return planningDb.causalGraph;
  }

  /**
   * Registers a new causal link in the graph.
   */
  public static addCausalLink(cause: string, effect: string, probability: number, description: string): CausalLink {
    const graph = planningDb.causalGraph;

    if (!graph.nodes.includes(cause)) {
      graph.nodes.push(cause);
    }
    if (!graph.nodes.includes(effect)) {
      graph.nodes.push(effect);
    }

    const newLink: CausalLink = { cause, effect, probability, description };
    graph.links.push(newLink);

    return newLink;
  }

  /**
   * Traces a causal chain from a root effect symptom to isolate probable root causes.
   */
  public static traceRootCause(symptom: string): CausalLink[] {
    const graph = planningDb.causalGraph;
    const chain: CausalLink[] = [];
    
    let currentSymptom = symptom;
    let found = true;

    // Traverse backward (effect -> cause) or forward. Here we find items that lead to currentSymptom.
    while (found) {
      const incoming = graph.links.find(link => link.effect === currentSymptom);
      if (incoming) {
        chain.unshift(incoming);
        currentSymptom = incoming.cause;
      } else {
        found = false;
      }
    }

    return chain;
  }

  /**
   * Automatically synthesizes a new cause-effect chain from CTR drops or performance alerts.
   */
  public static generateAutomaticChain(symptom: string, rootCause: string): CausalLink[] {
    const intermediate = "Sub-optimal Visual Contrast";
    
    const link1 = this.addCausalLink(rootCause, intermediate, 0.85, "Dim background renders fail to isolate foreground focal objects.");
    const link2 = this.addCausalLink(intermediate, symptom, 0.90, "Lower visual prominence leads directly to low click click-through performance.");

    return [link1, link2];
  }
}
export default CausalEngine;
