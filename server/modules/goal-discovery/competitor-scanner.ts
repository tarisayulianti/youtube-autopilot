/**
 * @file competitor-scanner.ts
 * @description Scans competitor status to identify market gaps or sudden catalog shifts.
 */

export interface CompetitorIncident {
  competitorId: string;
  name: string;
  actionDetected: string;
  nicheTopic: string;
  marketGapScore: number; // 0 to 100
  isAbandoned: boolean;
}

export class CompetitorScanner {
  public static scanCompetitors(): CompetitorIncident[] {
    return [
      {
        competitorId: "comp-lambda",
        name: "Lambda Insights",
        actionDetected: "Stopped publishing on generative video synthesis series",
        nicheTopic: "AI Video Synthesis Models",
        marketGapScore: 89,
        isAbandoned: true
      },
      {
        competitorId: "comp-sigma",
        name: "Sigma Devs",
        actionDetected: "Shifted all resources to low-effort shorts",
        nicheTopic: "In-depth Coding Orchestrations",
        marketGapScore: 78,
        isAbandoned: true
      },
      {
        competitorId: "comp-omega",
        name: "Omega Code",
        actionDetected: "Increased upload frequency for enterprise patterns",
        nicheTopic: "High-level Enterprise Systems",
        marketGapScore: 30,
        isAbandoned: false
      }
    ];
  }
}
