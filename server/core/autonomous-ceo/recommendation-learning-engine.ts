export class RecommendationLearningEngine {
  private static learningOutcomes: any[] = [];

  public static recordOutcome(decisionId: string, action: "APPROVED" | "REJECTED" | "IGNORED") {
    this.learningOutcomes.push({
      decisionId,
      action,
      timestamp: new Date().toISOString()
    });
  }

  public static getOutcomes() {
    return [...this.learningOutcomes];
  }
}
