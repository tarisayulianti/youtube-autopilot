/**
 * SPRINT C9.2 — Enterprise Billing & Subscription Platform
 * Plan Engine - Plan Catalog & Tier Management
 */

import { billingDb, Plan, PlanTier, BillingCycle, PlanLimits } from "./billing-db";

export class PlanEngine {
  public static getAllPlans(): Plan[] {
    return billingDb.getPlans();
  }

  public static getPlanById(id: string): Plan | undefined {
    return billingDb.getPlan(id);
  }

  public static createCustomPlan(params: {
    name: string;
    tier: PlanTier;
    cycle: BillingCycle;
    priceUSD: number;
    limits: Partial<PlanLimits>;
    features: string[];
  }): Plan {
    const defaultLimits: PlanLimits = {
      maxSeats: 10,
      maxWorkspaces: 2,
      maxStorageGb: 50,
      maxAiTokens: 10000000,
      maxVoiceMinutes: 300,
      maxImageGen: 500,
      maxVideoRender: 100,
      maxVideoUploads: 50,
      maxKnowledgeGraphNodes: 20000,
      maxApiCallsPerDay: 100000,
      maxWorkerHours: 200,
      maxBandwidthGb: 200,
      maxGpuMinutes: 1000,
      maxCpuCoreHours: 500,
      maxMemoryGbHours: 1000
    };

    const newPlan: Plan = {
      id: `plan-custom-${Date.now()}`,
      name: params.name,
      tier: params.tier,
      cycle: params.cycle,
      priceUSD: params.priceUSD,
      limits: { ...defaultLimits, ...params.limits },
      features: params.features,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    billingDb.savePlan(newPlan);
    billingDb.addLedger(newPlan.id, 'PLAN_CREATED', { name: newPlan.name, tier: newPlan.tier });
    return newPlan;
  }
}
