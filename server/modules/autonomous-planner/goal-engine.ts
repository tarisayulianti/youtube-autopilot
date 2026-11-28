import { getPlannerDB, savePlannerDB } from "./planner-db";
import { PlannerGoal } from "./planner-types";

/**
 * Goal Engine
 * Manages creator objectives and evaluates strategic alignment scores for other planning tasks.
 */
export function getActiveGoals(): PlannerGoal[] {
  const db = getPlannerDB();
  return db.planner_goals.filter(g => g.status === 'active');
}

export function createGoal(goal: Omit<PlannerGoal, 'id' | 'status'>): PlannerGoal {
  const db = getPlannerDB();
  const newGoal: PlannerGoal = {
    ...goal,
    id: `goal-${Date.now()}`,
    status: 'active'
  };
  db.planner_goals.push(newGoal);
  
  db.planner_history.unshift({
    id: `hist-${Date.now()}`,
    timestamp: new Date().toISOString(),
    actionType: "Goal Created",
    meta: `Added objective to maximize ${goal.type} with target ${goal.targetValue}.`
  });
  
  savePlannerDB(db);
  return newGoal;
}

/**
 * Calculates strategic alignment of a task/candidate with currently active prioritized goals
 * Returns a score between 0 and 100
 */
export function calculateStrategicAlignment(niche: string, targetType: 'subscribers' | 'watch_time' | 'ctr' | 'revenue' | 'velocity'): number {
  const activeGoals = getActiveGoals();
  if (activeGoals.length === 0) return 50; // default baseline

  // If the candidate type aligns with high/critical priority goals, boost score
  let weightedScore = 0;
  let totalWeights = 0;

  activeGoals.forEach(g => {
    let weight = 1;
    if (g.priority === 'critical') weight = 4;
    else if (g.priority === 'high') weight = 3;
    else if (g.priority === 'medium') weight = 2;

    let alignmentValue = 50; // base alignment
    if (g.type === targetType) {
      alignmentValue = 95; // direct hit
    } else {
      // indirect hit or partial mapping
      if (targetType === 'ctr' && g.type === 'watch_time') alignmentValue = 80;
      if (targetType === 'velocity' && g.type === 'subscribers') alignmentValue = 75;
    }

    weightedScore += alignmentValue * weight;
    totalWeights += weight;
  });

  return Math.round(weightedScore / (totalWeights || 1));
}
