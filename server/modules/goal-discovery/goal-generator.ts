/**
 * @file goal-generator.ts
 * @description Generates and saves highly structured, actionable Candidate Goals.
 */

import { goalDb, CandidateGoal } from "./goal-db";
import { OpportunityEngine } from "./opportunity-engine";
import { ThreatEngine } from "./threat-engine";

export class GoalGenerator {
  public static generateAutonomousGoals(): CandidateGoal[] {
    const opps = OpportunityEngine.scanOpportunities();
    const threats = ThreatEngine.scanThreats();
    const generated: CandidateGoal[] = [];

    // 1. Process top opportunities into goals
    opps.forEach((opp, i) => {
      const id = `cand-g-opp-${i}-${Date.now()}`;
      const goal: CandidateGoal = {
        id,
        name: `Acquire ${opp.title.replace("Target Trend: ", "")}`,
        description: `Autonomously synthesized from opportunity scan: ${opp.description}`,
        ownerAgentId: "agent-strategy-coordinator",
        deadline: new Date(Date.now() + 86400000 * 30).toISOString(), // 30 days
        estimatedRoi: Number((5.0 + (opp.score / 20)).toFixed(1)),
        confidence: opp.confidence,
        priority: opp.urgency === "HIGH" ? "HIGH" : "MEDIUM",
        status: "CANDIDATE",
        createdAt: new Date().toISOString()
      };
      goalDb.candidates.set(id, goal);
      generated.push(goal);
    });

    // 2. Process top threats into mitigation goals
    threats.forEach((threat, i) => {
      const id = `cand-g-thr-${i}-${Date.now()}`;
      const goal: CandidateGoal = {
        id,
        name: `Mitigate: ${threat.title}`,
        description: `Autonomously synthesized from risk scanner: ${threat.description}`,
        ownerAgentId: "agent-risk-mitigator",
        deadline: new Date(Date.now() + 86400000 * 7).toISOString(), // 7 days (tight)
        estimatedRoi: Number((3.0 + (threat.score / 30)).toFixed(1)),
        confidence: threat.confidence,
        priority: "HIGH",
        status: "CANDIDATE",
        createdAt: new Date().toISOString()
      };
      goalDb.candidates.set(id, goal);
      generated.push(goal);
    });

    return generated;
  }
}
