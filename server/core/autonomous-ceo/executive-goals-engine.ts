export interface ExecutiveGoal {
  id: string;
  title: string;
  progress: number; // 0-100
  status: "ON_TRACK" | "AT_RISK" | "BEHIND";
}

export class ExecutiveGoalsEngine {
  private static goals: ExecutiveGoal[] = [
    { id: "g1", title: "Achieve Q3 Revenue Target", progress: 65, status: "ON_TRACK" },
    { id: "g2", title: "Launch Autonomous Planner", progress: 80, status: "ON_TRACK" }
  ];

  public static getGoals(): ExecutiveGoal[] {
    return [...this.goals];
  }
}
