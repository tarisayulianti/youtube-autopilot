import { MorningBriefingEngine } from "./morning-briefing-engine.js";
import { EveningReportEngine } from "./evening-report-engine.js";
import { RealtimeAlertEngine } from "./realtime-alert-engine.js";
import { ExecutiveInbox } from "./executive-inbox.js";
import { DecisionApprovalEngine } from "./decision-approval-engine.js";
import { RecommendationLearningEngine } from "./recommendation-learning-engine.js";
import { ExecutiveTimeline } from "./executive-timeline.js";
import { TrustEvolutionEngine } from "./trust-evolution-engine.js";
import { ExecutiveGoalsEngine } from "./executive-goals-engine.js";
import { CompanyHealthEngine } from "./company-health-engine.js";
import { ExecutiveLearningEngine } from "../executive-memory/executive-learning-engine.js";

export class AutonomousCeoOrchestrator {
  private static initialized = false;

  public static initialize() {
    if (this.initialized) return;
    this.initialized = true;
    ExecutiveTimeline.logEvent("System Initialization", "Autonomous CEO engine started.");
    DecisionApprovalEngine.submitDecision(
      "Optimize Cloud Spend", 
      "AI detects 15% waste in idle resources.", 
      "Saves $1,200/mo",
      "strat_cost_optimization",
      { cloudProvider: "GCP", wasteDetected: 0.15 }
    );
  }

  public static getDashboardState() {
    this.initialize();
    return {
      morningBriefing: MorningBriefingEngine.generateBriefing(),
      eveningReport: EveningReportEngine.generateReport(),
      alerts: RealtimeAlertEngine.getActiveAlerts(),
      inbox: ExecutiveInbox.getMessages(),
      decisions: DecisionApprovalEngine.getPendingDecisions(),
      timeline: ExecutiveTimeline.getTimeline(),
      trustScore: TrustEvolutionEngine.getTrustScore(),
      goals: ExecutiveGoalsEngine.getGoals(),
      health: CompanyHealthEngine.getHealthMetrics(),
      overallHealth: CompanyHealthEngine.getOverallHealth()
    };
  }

  public static approveDecision(id: string) {
    const decision = DecisionApprovalEngine.getDecision(id);
    if (!decision) return;

    DecisionApprovalEngine.approve(id);
    RecommendationLearningEngine.recordOutcome(id, "APPROVED");
    
    // Feed to Executive Memory
    ExecutiveLearningEngine.processOutcome({
      id: `ceo_outcome_${Date.now()}`,
      timestamp: new Date().toISOString(),
      problemContext: decision.problemContext,
      recommendationId: decision.id,
      strategyId: decision.strategyId,
      humanApproved: true,
      finalOutcome: `Decision "${decision.title}" was approved by CEO. Impact: ${decision.impact}`,
      effectivenessScore: 1.0 // Initial high score for human approval
    });

    TrustEvolutionEngine.evolveTrust(5);
    ExecutiveTimeline.logEvent("Decision Approved", `Decision ${decision.title} approved by CEO.`);
  }

  public static rejectDecision(id: string) {
    const decision = DecisionApprovalEngine.getDecision(id);
    if (!decision) return;

    DecisionApprovalEngine.reject(id);
    RecommendationLearningEngine.recordOutcome(id, "REJECTED");

    // Feed to Executive Memory
    ExecutiveLearningEngine.processOutcome({
      id: `ceo_outcome_${Date.now()}`,
      timestamp: new Date().toISOString(),
      problemContext: decision.problemContext,
      recommendationId: decision.id,
      strategyId: decision.strategyId,
      humanApproved: false,
      finalOutcome: `Decision "${decision.title}" was rejected by CEO.`,
      effectivenessScore: 0.0 // Zero effectiveness for rejected strategy
    });

    TrustEvolutionEngine.evolveTrust(-2);
    ExecutiveTimeline.logEvent("Decision Rejected", `Decision ${decision.title} rejected by CEO.`);
  }
}
