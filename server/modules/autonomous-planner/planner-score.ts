import { getPlannerDB, savePlannerDB } from "./planner-db";
import { PlannerScore } from "./planner-types";

/**
 * Planner Score Matrix
 * Consolidates the operational scores of the Autonomous Strategy Planner.
 */
export function calculatePlannerScores(): PlannerScore {
  const db = getPlannerDB();

  // Evaluate scores based on current active state:
  const roadmaps = db.planner_roadmaps || [];
  const strategies = db.planner_strategies || [];
  const opportunities = db.planner_opportunities || [];

  // Roadmap confidence is the average confidence of roadmap items
  // HONESTY (Worker 7): tanpa roadmap, confidence tidak terukur (null), bukan 94.2.
  let overallRoadmapConfidence: number | null = null;
  if (roadmaps.length > 0) {
    const sum = roadmaps.reduce((acc, val) => acc + val.confidenceScore, 0);
    overallRoadmapConfidence = Math.round(sum / roadmaps.length * 10) / 10;
  }

  // Strategy success rate is calculated based on historical completed vs downgraded items
  // HONESTY (Worker 7): tanpa roadmap selesai, success rate tidak terukur (null), bukan 93.5.
  let strategySuccessRate: number | null = null;
  const totalFinishedRoadmaps = roadmaps.filter(r => r.status === 'completed' || r.status === 'downgraded');
  if (totalFinishedRoadmaps.length > 0) {
    const completed = totalFinishedRoadmaps.filter(r => r.status === 'completed').length;
    strategySuccessRate = Math.round((completed / totalFinishedRoadmaps.length) * 100);
  }

  // HONESTY (Worker 7): density dari rumus 75 + 5/opportunity (floor 50)
  // adalah karangan — tidak ada metode ukur densitas deteksi yang nyata.
  const opportunityDetectionDensity: number | null = null;

  // Reliability of reactive loops
  // HONESTY (Worker 7): reliabilitas dari rumus 96.8 - 0.2/event (floor 90)
  // adalah karangan — tidak ada metode ukur reliabilitas replanning yang nyata.
  const replanningReliability: number | null = null;

  const latestScore: PlannerScore = {
    id: `score-${Date.now()}`,
    overallRoadmapConfidence,
    strategySuccessRate,
    replanningReliability,
    opportunityDetectionDensity,
    timestamp: new Date().toISOString()
  };

  // Prepend latest score and keep array short (max 10 records)
  db.planner_scores.unshift(latestScore);
  if (db.planner_scores.length > 10) {
    db.planner_scores = db.planner_scores.slice(0, 10);
  }

  savePlannerDB(db);

  return latestScore;
}
