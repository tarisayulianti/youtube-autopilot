import { getPlannerDB, savePlannerDB } from "./planner-db";
import { 
  PlannerOpportunity, 
  PlannerStrategy, 
  StrategicTheme, 
  ContentCluster, 
  VideoCandidate, 
  PublishingPlan,
  PlannerGoal
} from "./planner-types";
import { calculateStrategicAlignment } from "./goal-engine";
import { calculatePriorityScore } from "./priority-engine";

/**
 * Strategy Builder
 * Converts discovered opportunities and prioritized creator goals into self-contained
 * Strategic Themes, Content Clusters, Video Candidates, and Publishing Plans.
 */
export async function buildStrategicThemes(opportunities: PlannerOpportunity[], activeGoals: PlannerGoal[]): Promise<PlannerStrategy[]> {
  const db = getPlannerDB();
  const generatedStrategies: PlannerStrategy[] = [];

  // Match opportunities against active goals
  opportunities.forEach((opp, index) => {
    // 1. Identify primary related active goal
    const matchedGoal = activeGoals.find(g => {
      if (opp.type === 'ctr' && g.type === 'ctr') return true;
      if (opp.type === 'retention' && g.type === 'watch_time') return true;
      return false;
    }) || activeGoals[0] || { id: "goal-ctr-fallback", type: "ctr" };

    const strategyId = `strat-${Date.now()}-${index}`;
    const themeId = `theme-${Date.now()}-${index}`;
    const clusterId = `cluster-${Date.now()}-${index}`;
    const candidateId = `cand-${Date.now()}-${index}`;
    const planId = `plan-${Date.now()}-${index}`;

    // A. Formulate Strategic Theme
    const theme: StrategicTheme = {
      id: themeId,
      themeName: `Strategic Expansion: ${opp.title.split(":")[0]} Pillar`,
      pillarNiche: opp.niche,
      focusGoalId: matchedGoal.id,
      associatedOpportunityIds: [opp.id]
    };

    // B. Formulate Content Cluster
    const cluster: ContentCluster = {
      id: clusterId,
      themeId: themeId,
      clusterName: `${opp.niche} - ${opp.type.toUpperCase()} Optimization Loop`,
      estimatedVolume: opp.potentialImpact != null ? Math.round(opp.potentialImpact * 120) : 0,
      strategicWeight: opp.confidenceScore != null ? Math.round(opp.confidenceScore) : 0
    };

    // C. Formulate Video Candidate
    const alignmentVal = calculateStrategicAlignment(opp.niche, matchedGoal.type as any);
    // HONESTY (Worker 8): efisiensi sumber daya tidak terukur — dulu
    // diasumsikan 85 ("assume high average resource efficiency"), sehingga
    // priorityScore selalu keluar angka. Kini null = "Belum terukur".
    const calculatedPriority = calculatePriorityScore(
      opp.potentialImpact ?? 0,
      opp.confidenceScore ?? 0,
      alignmentVal,
      null
    );

    const videoTitle = opp.type === 'gap' 
      ? `The Zero-Cost Blueprint: ${opp.title.replace('Capitalize on: ', '')}`
      : opp.type === 'retention'
        ? `Double Your Retention: Fixing Cognitive Overhead in Video Hooks`
        : `Unlocking Extreme Browse: My Formatting Blueprint Revealed`;

    const candidate: VideoCandidate = {
      id: candidateId,
      clusterId: clusterId,
      suggestedTitle: videoTitle,
      plannedCategory: opp.niche,
      primaryValueProposition: `Addresses underserved browser demand for ${opp.audienceSegment} via ${opp.sourceIndicator}.`,
      priorityScore: calculatedPriority
    };

    // D. Formulate Publishing Plan
    const targetPublishDate = new Date();
    targetPublishDate.setDate(targetPublishDate.getDate() + (index + 1) * 3); // space them out every 3 days

    const plan: PublishingPlan = {
      id: planId,
      videoCandidateId: candidateId,
      scheduledPublishDate: targetPublishDate.toISOString(),
      suggestedTimeUtc: "13:00",
      targetCtrRange: opp.potentialImpact != null ? `${(opp.potentialImpact / 10).toFixed(1)}% - ${(opp.potentialImpact / 8).toFixed(1)}%` : "—",
      targetWatchTime: opp.potentialImpact != null ? `${Math.round(opp.potentialImpact * 650)} mins` : "—"
    };

    // Bundle Strategy
    generatedStrategies.push({
      id: strategyId,
      goalId: matchedGoal.id,
      themes: [theme],
      clusters: [cluster],
      candidates: [candidate],
      plans: [plan],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  });

  // Overwrite existing active strategies safely
  db.planner_strategies = generatedStrategies;
  savePlannerDB(db);

  return generatedStrategies;
}
