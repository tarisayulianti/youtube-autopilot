/**
 * @file reflection-engine.ts
 * @description Compares expected task criteria against actual outcomes, extracting key learning parameters.
 */

import { planningDb, ReflectionReport } from "./planning-db";

export class ReflectionEngine {
  /**
   * Generates a structural self-reflection review card for a finished task execution.
   */
  public static reflectOnExecution(
    taskId: string,
    expected: string,
    actual: string,
    difference: string,
    lessons: string[],
    improvements: string[]
  ): ReflectionReport {
    const reportId = `rep-f-${Math.random().toString(36).substr(2, 9)}`;

    const report: ReflectionReport = {
      reportId,
      taskId,
      expected,
      actual,
      difference,
      lessons,
      improvements,
      timestamp: new Date().toISOString()
    };

    planningDb.reflections.set(reportId, report);

    // Simulated integration trace: update self-learning indexes in the main stats
    planningDb.metrics.overallScore = Math.min(100, Math.max(90, planningDb.metrics.overallScore + (difference.toLowerCase().includes("fail") ? -1 : 0.5)));

    return report;
  }

  public static listReflections(): ReflectionReport[] {
    return Array.from(planningDb.reflections.values());
  }
}
export default ReflectionEngine;
