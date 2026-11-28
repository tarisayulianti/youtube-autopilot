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
  // Null-safety: strategi tanpa kandidat/rencana tidak boleh crash —
  // kembalikan roadmap yang sudah ada (bisa kosong = "Belum ada data").
  const strat7 = strategies[0];
  const cand7 = strat7.candidates?.[0];
  const plan7 = strat7.plans?.[0];
  if (!cand7 || !plan7) {
    return db.planner_roadmaps;
  }
  
  const eval7 = evaluateProposalAgainstPolicies(cand7.suggestedTitle, cand7.primaryValueProposition);
  
  roadmaps.push({
    id: `rm-7d-${Date.now()}`,
    timeframe: "7_days",
    title: cand7.suggestedTitle,
    description: `Deploy high-priority tactical video content. Primary objective: ${cand7.primaryValueProposition}`,
    priorityScore: cand7.priorityScore,
    expectedImpact: `Target CTR range: ${plan7.targetCtrRange}. Projected WatchTime: ${plan7.targetWatchTime}.`,
    confidenceScore: null,
    strategicAlignment: null,
    resourceEfficiency: null,
    status: "planned",
    policyCompliance: eval7.alignmentScore,
    policyRisk: eval7.riskLevel === "CRITICAL" ? 90 : eval7.riskLevel === "HIGH" ? 70 : eval7.riskLevel === "MEDIUM" ? 40 : 15
  });

  // 2. Generate 30-day horizon (Campaign Expansion)
  // Take second candidate video plan or build campaign
  // Null-safety: bila strategi ke-2 tidak punya kandidat/rencana, lewati horizon ini.
  const strat30 = strategies[1] || strategies[0];
  const cand30 = strat30.candidates?.[0];
  const plan30 = strat30.plans?.[0];

  if (cand30 && plan30) {

  const title30 = strategies[1] ? cand30.suggestedTitle : `Establish structural cluster: ${cand30.plannedCategory} Supremacy`;
  const desc30 = `Broaden brand presence to capture underserved developer segments of ${cand30.plannedCategory}.`;
  const eval30 = evaluateProposalAgainstPolicies(title30, desc30);

  roadmaps.push({
    id: `rm-30d-${Date.now()}`,
    timeframe: "30_days",
    title: title30,
    description: desc30,
    priorityScore: cand30.priorityScore === null ? null : Math.max(50, Math.round(cand30.priorityScore - 4)),
    expectedImpact: "Belum ada data dampak yang terukur.",
    confidenceScore: null,
    strategicAlignment: null,
    resourceEfficiency: null,
    status: "planned",
    policyCompliance: eval30.alignmentScore,
    policyRisk: eval30.riskLevel === "CRITICAL" ? 90 : eval30.riskLevel === "HIGH" ? 70 : eval30.riskLevel === "MEDIUM" ? 40 : 15
  });
  } // end if (cand30 && plan30)

  // 3. Generate 90-day horizon — DULU hardcode fiktif ("Omnichannel Learning
  // Engine Optimization", skor 88.5/90.5/95/85, "Projected 100k subscribers").
  // Horizon ini tidak punya kandidat/rencana sumber, jadi tidak dibuat:
  // roadmap hanya dari kandidat nyata (7/30 hari di atas).

  db.planner_roadmaps = roadmaps;
  savePlannerDB(db);

  return roadmaps;
}
