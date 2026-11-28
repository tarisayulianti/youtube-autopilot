import { EnterpriseStateStore } from "../state/enterprise-state-store.js";

export interface MorningBriefing {
  date: string;
  headline: string;
  keyMetrics: { name: string; value: string; trend: 'UP' | 'DOWN' | 'FLAT' }[];
  priorities: string[];
}

export class MorningBriefingEngine {
  public static generateBriefing(): MorningBriefing {
    const state = EnterpriseStateStore.getInstance().getCurrentState();
    
    return {
      date: new Date().toISOString(),
      headline: "Good morning. All systems are operational.",
      keyMetrics: [
        { name: "Projected Revenue", value: "$4,200", trend: "UP" },
        { name: "Active Users", value: "1,250", trend: "UP" }
      ],
      priorities: [
        "Review new subscription pricing strategy",
        "Approve engineering capacity plan"
      ]
    };
  }
}
