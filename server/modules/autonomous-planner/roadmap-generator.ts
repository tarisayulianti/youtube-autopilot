import { getPlannerDB, savePlannerDB } from "./planner-db";
import { RoadmapItem, PlannerStrategy } from "./planner-types";
import { calculatePriorityScore } from "./priority-engine";
import { calculateStrategicAlignment } from "./goal-engine";
import { evaluateProposalAgainstPolicies } from "../executive-council/strategic-policy/policy-engine";

/**
 * Roadmap Generator
 * Structures tactical publishing plans into multi-horizon roadmaps:
 * - 7-day Tactical Deployment
 * - 30-day Mid-term Campaign
 * - 90-day Long-term Strategic Positioning
 */
export function generateRoadmaps(strategies: PlannerStrategy[]): RoadmapItem[] {
  const db = getPlannerDB();
  const roadmaps: RoadmapItem[] = [];

  if (strategies.length === 0) {
    // Return existing or defaults if no strategies
    return db.planner_roadmaps;
  }

  // 1. Generate 7-day horizon (Immediate Action)
  // Take first candidate video plan
  const strat7 = strategies[0];
  const cand7 = strat7.candidates[0];
  const plan7 = strat7.plans[0];
  
  const eval7 = evaluateProposalAgainstPolicies(cand7.suggestedTitle, cand7.primaryValueProposition);
  
  roadmaps.push({
    id: `rm-7d-${Date.now()}`,
    timeframe: "7_days",
    title: cand7.suggestedTitle,
    description: `Deploy high-priority tactical video content. Primary objective: ${cand7.primaryValueProposition}`,
    priorityScore: cand7.priorityScore,
    expectedImpact: `Target CTR range: ${plan7.targetCtrRange}. Projected WatchTime: ${plan7.targetWatchTime}.`,
    confidenceScore: 95.5,
    strategicAlignment: 94,
    resourceEfficiency: 92,
    status: "planned",
    policyCompliance: eval7.alignmentScore,
    policyRisk: eval7.riskLevel === "CRITICAL" ? 90 : eval7.riskLevel === "HIGH" ? 70 : eval7.riskLevel === "MEDIUM" ? 40 : 15
  });

  // 2. Generate 30-day horizon (Campaign Expansion)
  // Take second candidate video plan or build campaign
  const strat30 = strategies[1] || strategies[0];
  const cand30 = strat30.candidates[0];
  const plan30 = strat30.plans[0];

  const title30 = strategies[1] ? cand30.suggestedTitle : `Establish structural cluster: ${cand30.plannedCategory} Supremacy`;
  const desc30 = `Broaden brand presence to capture underserved developer segments of ${cand30.plannedCategory}.`;
  const eval30 = evaluateProposalAgainstPolicies(title30, desc30);

  roadmaps.push({
    id: `rm-30d-${Date.now()}`,
    timeframe: "30_days",
    title: title30,
    description: desc30,
    priorityScore: Math.max(50, Math.round(cand30.priorityScore - 4)),
    expectedImpact: "Establishes consistent organic recommendation traffic. +15% views retention boost on sibling videos.",
    confidenceScore: 92.0,
    strategicAlignment: 89,
    resourceEfficiency: 88,
    status: "planned",
    policyCompliance: eval30.alignmentScore,
    policyRisk: eval30.riskLevel === "CRITICAL" ? 90 : eval30.riskLevel === "HIGH" ? 70 : eval30.riskLevel === "MEDIUM" ? 40 : 15
  });

  // 3. Generate 90-day horizon (Platform Domination)
  const title90 = "Omnichannel Learning Engine Optimization";
  const desc90 = "Deploy systemic, cross-cluster publishing streams. Automate CTR asset pipelines to maximize global CTR average.";
  const eval90 = evaluateProposalAgainstPolicies(title90, desc90);

  roadmaps.push({
    id: `rm-90d-${Date.now()}`,
    timeframe: "90_days",
    title: title90,
    description: desc90,
    priorityScore: 88.5,
    expectedImpact: "Projected 100k subscribers milestone achievement. Systemic watch time expansion.",
    confidenceScore: 90.5,
    strategicAlignment: 95,
    resourceEfficiency: 85,
    status: "planned",
    policyCompliance: eval90.alignmentScore,
    policyRisk: eval90.riskLevel === "CRITICAL" ? 90 : eval90.riskLevel === "HIGH" ? 70 : eval90.riskLevel === "MEDIUM" ? 40 : 15
  });

  db.planner_roadmaps = roadmaps;
  savePlannerDB(db);

  return roadmaps;
}
