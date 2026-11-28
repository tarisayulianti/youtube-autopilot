import { getPlannerDB, savePlannerDB } from "./planner-db";
import { PlannerOpportunity } from "./planner-types";
import { getCausalDB } from "../causal-intelligence/causal-db";
import { getRealityDB } from "../reality-validation/reality-db";
import { getChannelTwinDB } from "../channel-twin/twin-db";
import { getDB } from "../../db";

/**
 * Opportunity Scanner
 * Continuously analyzes vector trends, causal linkages, channel twin metrics, and reality validation
 * to detect emerging topics, underserved niches, and high-impact CTR/retention opportunities.
 */
export async function runOpportunityScanner(): Promise<PlannerOpportunity[]> {
  const plannerDb = getPlannerDB();
  const causalDb = getCausalDB();
  const realityDb = getRealityDB();
  const twinDb = getChannelTwinDB();
  const rootDb = getDB();

  const generatedOpps: PlannerOpportunity[] = [];

  // 1. Detect Underserved Niches / Content Gaps
  // E.g., we look at current active hypotheses in Causal DB and any trends in Root DB.
  const validatedHyp = causalDb.causal_hypotheses.filter(h => h.status === 'validated');
  
  if (validatedHyp.length > 0) {
    // Generate a gap opportunity from the highest confidence validated cause
    const bestHyp = validatedHyp[0];
    const oppId = `opp-gap-${Date.now()}-1`;
    generatedOpps.push({
      id: oppId,
      title: `Capitalize on: ${bestHyp.causeFactor.replace(/Specific |Extreme |Complex /g, '')} Integration`,
      type: 'gap',
      niche: rootDb.channel?.niche || "Education & Technology",
      audienceSegment: "Core Developers & Builders",
      sourceIndicator: `Causal Hypothesis (${bestHyp.id}) with ${bestHyp.confidence}% confidence`,
      confidenceScore: Math.round(bestHyp.confidence),
      potentialImpact: Math.min(100, Math.round(bestHyp.confidence - 5 + (bestHyp.supportEvidenceCount * 1.5))),
      detectedAt: new Date().toISOString()
    });
  }

  // 2. Scan Reality Validation for Retention Opportunities
  // If there are recorded drift events, it means standard tactics are decaying. We create a style optimization opportunity!
  const driftEvents = realityDb.drift_events || [];
  if (driftEvents.length > 0) {
    const latestDrift = driftEvents[0];
    const oppId = `opp-ret-${Date.now()}-2`;
    generatedOpps.push({
      id: oppId,
      title: `Audience Retention Recovery Plan: Combat ${latestDrift.driftType || 'Engagement'} Decay`,
      type: 'retention',
      niche: "Technical Education",
      audienceSegment: "Power Users & Speed Learners",
      sourceIndicator: `Reality Validation Drift Event (${latestDrift.eventId})`,
      // HONESTY (Worker 7): skor drift ini dulu hardcode 92.4/87.0 tanpa
      // pengukuran — tidak terukur dari event drift itu sendiri.
      confidenceScore: null,
      potentialImpact: null,
      detectedAt: new Date().toISOString()
    });
  }
  // HONESTY (Worker 7): cabang else lama membuat satu opportunity
  // "baseline" karangan (skor 88.0/84.0, rel-002) setiap kali TIDAK ada
  // drift — fabrikasi dari ketiadaan sinyal. Tanpa drift, tidak ada
  // opportunity retensi yang dihasilkan.

  // 3. Scan CTR / Title opportunities based on twin predictions & past videos
  // Evaluate if any past video had high CTR but lower views, indicating a niche opportunity
  const pastBestCtrVideo = rootDb.videos.reduce((prev, current) => (prev.ctr > current.ctr) ? prev : current);
  if (pastBestCtrVideo) {
    generatedOpps.push({
      id: `opp-ctr-${Date.now()}-3`,
      title: `Emulate formatting pattern from highest CTR video: "${pastBestCtrVideo.titleBlueprint || 'Browse Booster'}"`,
      type: "ctr",
      niche: pastBestCtrVideo.category || "Tech",
      audienceSegment: "Organic Browse Viewers",
      sourceIndicator: `Past video historic CTR peaks (${pastBestCtrVideo.id})`,
      // HONESTY (Worker 7): confidence 94.0 dulu hardcode; tidak ada
      // ukuran confidence untuk pola CTR video ini. potentialImpact tetap
      // dihitung dari CTR nyata video tersebut.
      confidenceScore: null,
      potentialImpact: Math.round(pastBestCtrVideo.ctr * 10),
      detectedAt: new Date().toISOString()
    });
  }

  // 4. Emerging Topic Niche Discovery
  // Evaluate trending keywords
  const trendsAndKeywords = rootDb.trends || [];
  trendsAndKeywords.slice(0, 2).forEach((trend, idx) => {
    generatedOpps.push({
      id: `opp-topic-${Date.now()}-${idx}`,
      title: `Emerging Trend Hijack: Blueprinted tutorial on "${trend.keyword}"`,
      type: "topic",
      niche: rootDb.channel?.niche || "Software Engineering",
      audienceSegment: "Early Adopters",
      sourceIndicator: `Market Intelligence Trends Index (${trend.keyword})`,
      confidenceScore: Math.round(75 + (trend.trendScore * 0.15)),
      potentialImpact: Math.round(80 + (trend.trendScore * 0.05)),
      detectedAt: new Date().toISOString()
    });
  });

  // Save scan results to Planner DB
  plannerDb.planner_opportunities = generatedOpps;
  savePlannerDB(plannerDb);

  return generatedOpps;
}
