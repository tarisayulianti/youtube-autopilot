/**
 * @file research-ranking.ts
 * @description Computes multi-criteria rankings for knowledge nodes (Research Score, Impact Score, Business Score, Urgency Score, Novelty Score, Knowledge Score).
 */

export class ResearchRankingService {
  /**
   * Generates prioritization matrices based on semantic density and category importance
   */
  public static rank(item: {
    category: string;
    title: string;
    snippet: string;
    trustScore: number;
  }): {
    researchScore: number;
    impactScore: number;
    businessScore: number;
    urgencyScore: number;
    noveltyScore: number;
    knowledgeScore: number;
  } {
    const text = (item.title + " " + item.snippet).toLowerCase();
    
    // 1. Novelty calculation
    let noveltyScore = 60;
    if (text.includes("new") || text.includes("introducing") || text.includes("released") || text.includes("beta")) {
      noveltyScore = 95;
    } else if (text.includes("stable") || text.includes("guide")) {
      noveltyScore = 70;
    }

    // 2. Urgency calculation
    let urgencyScore = 50;
    if (text.includes("critical") || text.includes("breaking") || text.includes("exploit") || text.includes("immediate") || text.includes("policy change")) {
      urgencyScore = 98;
    } else if (text.includes("upcoming") || text.includes("roadmap")) {
      urgencyScore = 75;
    }

    // 3. Business Score based on Category weights
    let businessScore = 70;
    switch (item.category) {
      case "Monetization changes":
      case "Platform policy changes":
        businessScore = 95;
        break;
      case "Competitors":
      case "Creator trends":
        businessScore = 88;
        break;
      case "New AI models":
      case "SEO updates":
        businessScore = 82;
        break;
      default:
        businessScore = 65;
    }

    // 4. Impact Score
    let impactScore = Math.round((noveltyScore + urgencyScore + businessScore) / 3);

    // 5. Research Score is the foundational index
    const researchScore = Math.round(
      item.trustScore * 0.4 + impactScore * 0.3 + noveltyScore * 0.2 + urgencyScore * 0.1
    );

    // 6. Knowledge Score represents structural asset value
    const knowledgeScore = Math.round((item.trustScore + businessScore) / 2);

    return {
      researchScore,
      impactScore,
      businessScore,
      urgencyScore,
      noveltyScore,
      knowledgeScore,
    };
  }
}
